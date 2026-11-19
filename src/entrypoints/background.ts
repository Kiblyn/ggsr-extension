import { onMessage,
    type ServerMessage,
    type Guess,
    type Game,
    type JoinQueue,
    type MatchFound} from '@/lib/message';
import { WSConnection } from '@/lib/connection';
import { GeoguessrUser } from '@/lib/user';

const SERVER_URL = import.meta.env.WXT_SERVER_URL;
const WS_URL = import.meta.env.WXT_WS_URL;

const WS_CLIENT = new WSConnection({
    url: WS_URL,
    onMessage: (message: ServerMessage) => {
        console.log('Received WS message:', message);
        // Handle the received WebSocket message here
        switch (message.t) {
            case 'serverDisconnect':
                console.log('Server disconnected:', message.msg);
                WS_CLIENT.close();
                break;
            case 'game':
                const game: Game = message;
                console.log('Received game state:', game.gameData);
                if (game.gameData.gameStatus === 'finished') {
                    console.log('Game has ended.');
                    // Handle game end
                    WS_CLIENT.close();
                }
                //TODO: Handle overtime: request game state at overtimeEnd or schedule message from server
                break;
            case 'matchFound':
                const matchFound: MatchFound = message;
                console.log('Match found:', matchFound);
                browser.tabs.create({ url: `https://www.geoguessr.com/challenge/${matchFound.seedToken}?ggsr-duels` });
                break;
            default:
                console.log('Unhandled message type:', message);
                break;
        }
    },
    onStatus: (status) => {
        switch(status) {
            case 'denied':
                console.error("Couldn't access the server, denied.");
                break;
            default:
                console.log('WS status changed: '+ status);
                break;
        }
    }
});

let currentUser: GeoguessrUser | null = null;

export default defineBackground(() => {
    const checkUser: (needsToken: boolean) => Promise<{ success: boolean; msg: string;}> = async (needsToken) => {
        if (!currentUser) {
            const res = await fetch('https://www.geoguessr.com/api/v3/profiles/me', { credentials: 'include' });
            const data = res.ok ? await res.json() : null;
            currentUser = data ? new GeoguessrUser(data.id, data.nick, data.pin?.url) : null;
            if (!currentUser) return { success: false, msg: 'User not logged in.' };
        }
        if (needsToken && !await currentUser.checkRegistered()) {
            return { success: false, msg: 'Not registered, sign up first.' };
        }
        return { success: true, msg: 'User is valid.'};
    }

    onMessage('startSignup', async () => {
        const userCheck = await checkUser(false);
        if (!userCheck.success) return { success: false, msg: userCheck.msg };
        const userId = currentUser!.getId();
        try {
            const res = await fetch(`${SERVER_URL}/signup?id=${userId}`);
            const data = res.ok ? await res.json() : null;
            if (!data?.challenge_url) return { success: false, msg: "Signup failed, try again later" };
            browser.tabs.create({ url: `${data.challenge_url}?ggsr-signup` });
            return { success: true, msg: 'Challenge opened, play it to register!' };
        } catch (error) {
            return { success: false, msg: `Unexpected error during signup: ${error}` };
        }
    });

    onMessage('completeSignup', async () => {
        const userCheck = await checkUser(false);
        if (!userCheck.success) return { success: false, msg: userCheck.msg };
        try {
            const userId = currentUser!.getId()!;
            const res = await fetch(`${SERVER_URL}/signup/submit?id=${userId}`, { method: 'POST' });
            const data = res.ok ? await res.json() : null;
            if (data?.secretToken) {
                const key = `token_${userId}`;
                await browser.storage.local.set({ [key]: data.secretToken });
                return { success: true, msg: 'Signup completed successfully' };
            }
            return { success: false, msg: "Signup failed, try again later." };
        } catch (error) {
            return { success: false, msg: 'Unexpected Error, failed to complete signup: ' + error };
        }
    });

    onMessage('joinQueue', async () => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            WS_CLIENT.open(currentUser!.getSecretToken()!)
            const joinQueue: JoinQueue = { t: 'joinQueue' };
            WS_CLIENT.send(joinQueue);
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to join queue: ' + error };
        }
        return { success: true, msg: "Joined queue" };
    });

    onMessage('guess', async ({ data: { seedToken, guessData } }) => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            WS_CLIENT.open(currentUser!.getSecretToken()!)
            const guess: Guess = {t: 'guess', seedToken, guessData };
            WS_CLIENT.send(guess);
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to send guess: ' + error };
        }
        return { success: true, msg: "Guess sent" };
    });

    onMessage('leaveQueue', async () => {
        // Handle leaving the queue here
        return { success: true, msg: "Left queue" };
    });

    browser.runtime.onSuspend.addListener(() => {
        WS_CLIENT.close();
    });

});