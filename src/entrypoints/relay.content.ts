import { sendMessage, type GuessData} from '@/lib/message';
import { guessesStorage } from '@/lib/storage'

export default defineContentScript({
    matches: ['*://*.geoguessr.com/*'],
    runAt: "document_start",
    main() {
		document.addEventListener(`${__EXT_NAME__}:guess`, async (event) => {
			const { isSignup, gameId, timestamp, score } = (event as CustomEvent<{ isSignup: boolean; gameId: string; timestamp: number; score: number }>).detail;
			try {
				if (isSignup) {
					const { success, msg } = await sendMessage('completeSignup');
					console.log('Completing signup:', success ? 'success' : 'failure', msg);
				} else if (gameId) {
					const guessesJSON = await guessesStorage.read(gameId)
					if (!guessesJSON) {
						console.error('Game not found for gameId:', gameId);
						return;
					}
					const guessData: GuessData = { time: timestamp - guessesJSON.lastGuessTime, score };
					const { success, msg } = await sendMessage('guess', { gameId, guessData });
					console.log('Sending guess:', success ? 'success' : 'failure', msg);
				} else {
					console.error('Missing gameId for guess event');
				}
			} catch (error) {
				console.error('Failed to send guess:', error);
			}
		});
		document.addEventListener(`${__EXT_NAME__}:getPaths`, async (event) => {
			const { gameId } = (event as CustomEvent<{ gameId: string }>).detail;
			try {
				const paths = await sendMessage('getPaths', { gameId });
				document.dispatchEvent(new CustomEvent(`${__EXT_NAME__}:paths`, {
					detail: {
						gameId,
						paths
					}
				}));
			} catch (error) {
				console.error('Failed to get path:', error);
			}
		});
		document.addEventListener(`${__EXT_NAME__}:sendPath`, async (event) => {
			const { gameId, encodedPath } = (event as CustomEvent<{ gameId: string; encodedPath: string[] }>).detail;
			try {
				const { success, msg } = await sendMessage('sendPath', { gameId, encodedPath });
				console.log('Sending path:', success ? 'success' : 'failure', msg);
			} catch (error) {
				console.error('Failed to send path:', error);
			}
		});
	}
});