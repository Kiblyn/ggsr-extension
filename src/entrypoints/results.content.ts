import { mount, unmount } from 'svelte';
import Results from '@/components/Results.svelte';

import { MatchPattern } from '@webext-core/match-patterns'
import { ensureUI } from '@/lib/ensureUI';

const urls = ['*://*.geoguessr.com/*/results/*', '*://*.geoguessr.com/results/*']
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

        const results = createIntegratedUi(ctx, {
            tag: `${__EXT_NAME__}-results`,
            position: 'inline',
            anchor: '[class^="_table_"]',
            append: 'before',
            onMount(container){
                const resultsEl = document.querySelector<HTMLElement>('[class^="_table_"]');
                return mount(Results, { target: container, props: { gameId, results: resultsEl! } })
            },
            onRemove: (app) => app && unmount(app),
        });

        const observer = new MutationObserver(ensureUI({
            toMount: [
                { anchor: '[class^="_table_"]', ui: results },
            ],
            toHide: ['div[class^="_switch_"]'],
            isGGSR: () => new URL(location.href).searchParams.has('ggsr-duels'),
        }));
        observer.observe(document.body, { childList: true, subtree: false });

        ctx.addEventListener(window, 'wxt:locationchange', (e) => {
            const newUrl = e.newUrl.href;
            if (!urlPatterns.some(p => p.includes(newUrl)) || !newUrl.includes('ggsr-duels')) {
                results.remove();
            }
        });
        ctx.onInvalidated(() => {
            observer.disconnect();
            results.remove();
        });
    }
});