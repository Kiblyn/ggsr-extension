import { sendMessage, type GuessData} from '@/lib/message';
import { guessesStorage } from '@/lib/storage'

export default defineContentScript({
    matches: ['*://*.geoguessr.com/*/challenge/*', '*://*.geoguessr.com/challenge/*'],
    runAt: "document_idle",
    main() {
		document.addEventListener(`${__EXT_NAME__}:guess`, async (event) => {
			const { seedToken, params, timestamp, score } = (event as CustomEvent<{ seedToken: string; params: string; timestamp: number; score: number }>).detail;
			try {
				if (params.includes('ggsr-signup')) {
					const { success, msg } = await sendMessage('completeSignup');
					console.log('Completing signup:', success ? 'success' : 'failure', msg);
				} else if (params.includes('ggsr-duels')) {
					const guessesJSON = await guessesStorage.read(seedToken)
					if (!guessesJSON) {
						console.error('Game not found for seedToken:', seedToken);
						return;
					}
					const guessData: GuessData = { time: timestamp - guessesJSON.lastGuessTime, score };
					const { success, msg } = await sendMessage('guess', { seedToken, guessData });
					console.log('Sending guess:', success ? 'success' : 'failure', msg);
				}
			} catch (error) {
				console.error('Failed to send guess:', error);
			}
		});
    }
});