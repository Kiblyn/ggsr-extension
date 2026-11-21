import { mount, unmount } from 'svelte';
import MatchHUD from '@/components/MatchHUD.svelte';
import EndScreen from '@/components/EndScreen.svelte';

export default defineContentScript({
    matches: ['*://*.geoguessr.com/*/challenge/*', '*://*.geoguessr.com/challenge/*'],
    runAt: "document_idle",
    async main(ctx) {
        const [seedToken, params] = window.location.href.split('/').pop()?.split('?') ?? [];
        if (!seedToken || !params?.includes('ggsr-duels')) return;
        const ui = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-HUD`,
            position: 'inline',
            anchor: 'div[class^="game_canvas__"]',
            onMount: (container) => {
                document.querySelector<HTMLElement>('div[class^="game_status__"]')?.remove();
                return mount(MatchHUD, { target: container, props: { seedToken } })
            },
            onRemove: (app) => app && unmount(app),
        });
        ui.autoMount( { 'once': true});
        const end = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-END`,
            position: 'inline',
            anchor: '[class^="result-overlay-2025_wrapper__"]',
            append: (anchor, ui) => { anchor.replaceChildren(ui) },
            onMount: (container) => mount(EndScreen, { target: container, props: { seedToken } }),
            onRemove: (app) => app && unmount(app),
        });
        end.autoMount( { 'once': true});
    }
});