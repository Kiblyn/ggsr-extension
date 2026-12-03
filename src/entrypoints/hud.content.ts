import { mount, unmount } from 'svelte';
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

        const ensureMounted = (arr: Array<{anchor: string, ui: globalThis.IntegratedContentScriptUi<any>}>) => {return () => {
            const currentUrl = window.location.href;
            if (!urlPatterns.some(p => p.includes(currentUrl)) || !currentUrl.includes('ggsr-duels')) return;
            for (const {anchor, ui} of arr) {
                const el = document.querySelector<HTMLElement>(anchor);
                if (el && !document.contains(ui.wrapper)) {
                    ui.remove();
                    ui.mount();
                }
            }
        };}

        const main = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-HUD`,
            position: 'inline',
            anchor: 'main[class^="_layout_"]',
            append: "first",
            onMount: (container) => {
                document.querySelector<HTMLElement>('div[class^="_status_"]')?.remove();
                return mount(DuelsMain, { target: container, props: { seedToken, gameId } })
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

        const observer = new MutationObserver(ensureMounted([
            { anchor: 'main[class^="_layout_"]', ui: main },
            { anchor: '[class^="_overlayContents_"]', ui: end }
        ]));
        observer.observe(document.body, { childList: true, subtree: true });
        ctx.addEventListener(window, 'wxt:locationchange', (e) => {
            const newUrl = e.newUrl.href;
            if (!urlPatterns.some(p => p.includes(newUrl)) || !newUrl.includes('ggsr-duels')) {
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