import { sendMessage, type GuessData} from '@/lib/message';

export default defineContentScript({
    matches: ['*://*.geoguessr.com/*/challenge/*', '*://*.geoguessr.com/challenge/*'],
    runAt: "document_start",
    main() {
		window.addEventListener(`${__EXT_NAME__}:guess`, async (event) => {
			const guessData = (event as CustomEvent<GuessData>).detail;
			try {
				const signUpSeed = await sendMessage('getSignUpSeed');
				console.log('Sign up seed:', signUpSeed.success ? "success" : "failure", signUpSeed.msg, signUpSeed.seedToken);
				if (signUpSeed.success && window.location.href.includes(signUpSeed.seedToken!)) {
					const { success, msg } = await sendMessage('completeSignup');
					console.log('Completing signup:', success ? 'success' : 'failure', msg);
				} else {
					const { success, msg } = await sendMessage('guess', guessData);
					console.log('Sending guess:', success ? 'success' : 'failure', msg);
				}
			} catch (error) {
				console.error('Failed to send guess message:', error);
			}
		});
    }
});