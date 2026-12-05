import { mount, unmount } from 'svelte';
import { ensureUI } from '@/lib/ensureUI';
import DuelsMain from '@/components/DuelsMain.svelte';
import EndScreen from '@/components/EndScreen.svelte';

import { MatchPattern } from '@webext-core/match-patterns'

const urls = ['*://*.geoguessr.com/*/challenge/*', '*://*.geoguessr.com/challenge/*']
const urlPatterns = urls.map(url => new MatchPattern(url));

export default defineContentScript({
    matches: urls,
    runAt: "document_idle",

    async main(ctx) {
        const url = new URL(window.location.href);
        const searchParams = url.searchParams;
        const seedToken = url.pathname.split('/').pop();
        const gameId = searchParams.get('gameId');
        if (!seedToken || !searchParams.has('ggsr-duels') || !gameId) return;

        const main = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-HUD`,
            position: 'inline',
            anchor: 'main[class^="_layout_"]',
            append: "first",
            onMount: (container) => {
                return mount(DuelsMain, { target: container, props: { gameId } })
            },
            onRemove: (app) => app && unmount(app),
        });

        const end = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-END`,
            position: 'inline',
            anchor: '[class^="_overlayContents_"]',
            append: (anchor, ui) => { anchor.replaceChildren(ui) },
            onMount: (container) => {
                document.querySelector<HTMLElement>('div[class^="_bottomNew_"]')?.remove();
                document.querySelector<HTMLElement>('div[class^="_topNew_"]')?.setAttribute('style', 'max-height: none; height:100%;');
                return mount(EndScreen, { target: container, props: { seedToken, gameId } })
            },
            onRemove: (app) => app && unmount(app),
        });
        end.autoMount();

        const observer = new MutationObserver(ensureUI({
            toMount: [
                { anchor: 'main[class^="_layout_"]', ui: main },
                { anchor: '[class^="_overlayContents_"]', ui: end },
            ],
            toHide: ['div[class^="_status_"]', 'div[data-qa="round-result-panels"]'],
            toWatch: ['div[class^="_gameViewWrapper_"]'],
            isGGSR: () => new URL(location.href).searchParams.has('ggsr-duels'),
        }));
        observer.observe(document.body, { childList: true, subtree: false });
        ctx.addEventListener(window, 'wxt:locationchange', (e) => {
            const newUrl = e.newUrl.href;
            if (!urlPatterns.some(p => p.includes(newUrl)) || !newUrl.includes('ggsr-duels')) {
                observer.disconnect();
                main.remove();
                end.remove();
            }
        });
        ctx.onInvalidated(() => {
            observer.disconnect();
            main.remove();
            end.remove();
        });
    }
});