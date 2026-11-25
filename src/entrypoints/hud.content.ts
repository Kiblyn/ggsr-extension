import { mount, unmount } from 'svelte';
import MatchHUD from '@/components/MatchHUD.svelte';
import EndScreen from '@/components/EndScreen.svelte';
import StartScreen from '@/components/StartScreen.svelte';


export default defineContentScript({
    matches: ['*://*.geoguessr.com/*/challenge/*', '*://*.geoguessr.com/challenge/*'],
    runAt: "document_idle",

    async main(ctx) {
        const [seedToken, params] = window.location.href.split('/').pop()?.split('?') ?? [];
        if (!seedToken || !params?.includes('ggsr-duels')) return;

        const ensureMounted = (arr: Array<{anchor: string, ui: globalThis.IntegratedContentScriptUi<any>}>) => {return () => {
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
            anchor: '._content_mzhfg_54',
            append: 'before',
            onMount: (container) => {
                document.querySelector<HTMLElement>('._content_mzhfg_54')?.remove();
                return mount(StartScreen, { target: container, props: { seedToken } })
            },
            onRemove: (app) => app && unmount(app),
        });

        const observer = new MutationObserver(ensureMounted([
            { anchor: '._content_mzhfg_54', ui: start },
            { anchor: 'main[class^="_layout_"]', ui: hud },
            { anchor: '[class^="_overlayContents_"]', ui: end }
        ]));
        observer.observe(document.body, { childList: true, subtree: true });
        ctx.onInvalidated(() => {
            observer.disconnect();
            start.remove();
            hud.remove();
            end.remove();
        });
    }
});