export default defineContentScript({
    matches: ['*://*.geoguessr.com/*/challenge/*', '*://*.geoguessr.com/challenge/*'],
	world: 'MAIN',
    runAt: "document_start",
    main() {
        const originalFetch = window.fetch;
        window.fetch = async (...args) => {
			const timestamp = (performance.timeOrigin + performance.now())/1000;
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
					const searchParams = new URL(window.location.href).searchParams;
					console.log(searchParams.toString(), searchParams.has('ggsr-duels'), searchParams.has('ggsr-signup'))
					if (!searchParams.has('ggsr-duels') && !searchParams.has('ggsr-signup')) return response;

					document.dispatchEvent(
						new CustomEvent(`${__EXT_NAME__}:guess`, {
							detail: {
								isSignup: searchParams.has('ggsr-signup'),
								gameId: searchParams.get('gameId'),
								timestamp,
								score: lastGuess?.roundScoreInPoints ?? 0
							}
						})
					);
				} catch (error) {
					console.error('Failed to parse Geoguessr API response:', error);
				}
			} else if (method === 'GET' && url?.includes('/api/v3/results/highscores') && url?.includes('round')) {
				if (!window.location.href.includes('ggsr')) return response;
				console.log('Intercepting highscore request for round:', url);
				return new Response(JSON.stringify([]), {
					status: response.status,
					statusText: response.statusText,
					headers: response.headers
				});
			}
			return response;
        };
    },
});