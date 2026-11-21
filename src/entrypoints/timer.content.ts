import { mount, unmount } from 'svelte';
import { readGame } from '@/lib/storage';
import StartTimer from '@/components/StartTimer.svelte';

export default defineContentScript({
    matches: ['*://*.geoguessr.com/*/challenge/*', '*://*.geoguessr.com/challenge/*'],
    runAt: "document_idle",
    async main(ctx) {
        const [seedToken, params] = window.location.href.split('/').pop()?.split('?') ?? [];
        if (!seedToken || !params?.includes('ggsr-duels')) return;
        const game = await readGame(seedToken);
        const startTime = game?.startTime;
        if (!startTime || startTime + 3 < Date.now()/1000) return;
        const ui = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-timer`,
            position: 'inline',
            anchor: '[class^="function-lock_blurWrapper__"]',
            append: (anchor, ui) => {
                anchor.replaceChildren(ui);
            },
            onMount: (container) => {
                document.querySelector<HTMLElement>('div[class^="body-text_bodyText__"]')?.remove();
                return mount(StartTimer, { target: container, props: { startTime, seedToken } })
            },
            onRemove: (app) => app && unmount(app),
        });
        ui.mount();
    }
});