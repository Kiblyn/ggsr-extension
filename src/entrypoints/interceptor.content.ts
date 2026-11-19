export default defineContentScript({
    matches: ['*://*.geoguessr.com/*/challenge/*', '*://*.geoguessr.com/challenge/*'],
	world: 'MAIN',
    runAt: "document_start",
    main() {
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
			const timestamp = Date.now();
            const response = await originalFetch(...args);

			const [resource, config] = args;
			const isRequest = resource instanceof Request;
			const url = isRequest ? resource.url
				: resource instanceof URL ? resource.href : resource;
			const method = (config?.method ?? (isRequest ? resource.method : 'GET')).toUpperCase();

			if (method === 'POST' && url?.includes('/api/v3/games')) {
				try {
					const data = await response.clone().json();
					const guesses = data?.player?.guesses;
					const lastGuess = guesses?.[guesses.length - 1];
					const [seedToken, params] = window.location.href.split('/').pop()?.split('?') ?? [];

					if(!seedToken || !params) return response;

					window.dispatchEvent(
						new CustomEvent(`${__EXT_NAME__}:guess`, {
							detail: {
								seedToken: seedToken,
								params: params,
								guessData: {
									timestamp,
									score: lastGuess?.roundScoreInPoints ?? 0
								}
							}
						})
					);
				} catch (error) {
					console.error('Failed to parse Geoguessr API response:', error);
				}
			}
			return response;
        };
    },
});