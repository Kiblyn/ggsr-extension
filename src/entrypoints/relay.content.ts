import { sendMessage, type GuessData} from '@/lib/message';

export default defineContentScript({
    matches: ['*://*.geoguessr.com/*/challenge/*', '*://*.geoguessr.com/challenge/*'],
    runAt: "document_start",
    main() {
		window.addEventListener(`${__EXT_NAME__}:guess`, async (event) => {
			const { seedToken, params, guessData } = (event as CustomEvent<{ seedToken: string; params: string; guessData: GuessData }>).detail;
			try {
				if (params.includes('ggsr-signup')) {
					const { success, msg } = await sendMessage('completeSignup');
					console.log('Completing signup:', success ? 'success' : 'failure', msg);
				} else if (params.includes('ggsr-duels')) {
					const { success, msg } = await sendMessage('guess', { seedToken, guessData });
					console.log('Sending guess:', success ? 'success' : 'failure', msg);
				}
			} catch (error) {
				console.error('Failed to send guess message:', error);
			}
		});
    }
});