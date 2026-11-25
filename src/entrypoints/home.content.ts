import { mount, unmount } from 'svelte';
import HomeButton from '@/components/Home.svelte';

export default defineContentScript({
    matches: ['*://*.geoguessr.com/*'],
    runAt: "document_idle",
    async main(ctx) {
        const home = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-BUTTON`,
            position: 'inline',
            anchor: 'div[class^="_desktopSectionRight_"]',
            append: "first",
            onMount: (container) => {
                return mount(HomeButton, { target: container })
            },
            onRemove: (app) => app && unmount(app),
        });
        home.autoMount?.();
    },
});