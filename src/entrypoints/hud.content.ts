import { mount, unmount } from 'svelte';
import MatchHUD from '@/components/MatchHUD.svelte';
import EndScreen from '@/components/EndScreen.svelte';
import StartScreen from '@/components/StartScreen.svelte';

import { MatchPattern } from '@webext-core/match-patterns'

const urls = ['*://*.geoguessr.com/*/challenge/*', '*://*.geoguessr.com/challenge/*']
const urlPatterns = urls.map(url => new MatchPattern(url));

export default defineContentScript({
    matches: urls,
    runAt: "document_idle",

    async main(ctx) {
        const [seedToken, params] = window.location.href.split('/').pop()?.split('?') ?? [];
        if (!seedToken || !params?.includes('ggsr-duels')) return;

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

        const hud = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-HUD`,
            position: 'inline',
            anchor: 'main[class^="_layout_"]',
            append: "first",
            onMount: (container) => {
                document.querySelector<HTMLElement>('div[class^="_status_"]')?.remove();
                return mount(MatchHUD, { target: container, props: { seedToken } })
            },
            onRemove: (app) => app && unmount(app),
        });

        const end = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-END`,
            position: 'inline',
            anchor: '[class^="_overlayContents_"]',
            append: (anchor, ui) => { anchor.replaceChildren(ui) },
            onMount: (container) => mount(EndScreen, { target: container, props: { seedToken } }),
            onRemove: (app) => app && unmount(app),
        });

        const start = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-start`,
            position: 'inline',
            anchor: '._root_1933d_3',
            append: 'before',
            onMount: (container) => {
                return mount(StartScreen, { target: container, props: { seedToken } })
            },
            onRemove: (app) => app && unmount(app),
        });

        const observer = new MutationObserver(ensureMounted([
            { anchor: '._root_1933d_3', ui: start },
            { anchor: 'main[class^="_layout_"]', ui: hud },
            { anchor: '[class^="_overlayContents_"]', ui: end }
        ]));
        observer.observe(document.body, { childList: true, subtree: true });
        ctx.addEventListener(window, 'wxt:locationchange', (e) => {
            const newUrl = e.newUrl.href;
            if (!urlPatterns.some(p => p.includes(newUrl)) || !newUrl.includes('ggsr-duels')) {
                start.remove();
                hud.remove();
                end.remove();
            }
        });
        ctx.onInvalidated(() => {
            observer.disconnect();
            start.remove();
            hud.remove();
            end.remove();
        });
    }
});