import { onMessage,
    type ServerMessage,
    type Guess,
    type GameState,
    type JoinQueue,
    type MatchFound} from '@/lib/message';
import { WSConnection } from '@/lib/connection';
import { GeoguessrUser } from '@/lib/user';
import { Guesses } from '@/lib/game';
import { readGuesses, writeGuesses, readAndUpdateGame, writeToken, writeUser } from '@/lib/storage';

const SERVER_URL = import.meta.env.WXT_SERVER_URL;
const WS_URL = import.meta.env.WXT_WS_URL;

const openOrFocusTab = async (url: string, params: string) => {
    const tabs = await browser.tabs.query({ url: `${url}*` });
    const tabFound = tabs.find(tab => tab.url?.includes(params));
    if (tabFound?.id != undefined) {
        await browser.tabs.update(tabFound.id, { active: true });
        if (tabFound.windowId != undefined) await browser.windows.update(tabFound.windowId, { focused: true });
    } else {
        await browser.tabs.create({ url: params ? `${url}?${params}` : url, active: true });
    }
};

const WS_CLIENT = new WSConnection({
    url: WS_URL,
    onMessage: async (message: ServerMessage) => {
        console.log('Received WS message:', message);
        // Handle the received WebSocket message here
        switch (message.t) {
            case 'serverDisconnect':
                console.log('Server disconnected:', message.msg);
                WS_CLIENT.close();
                break;
            case 'gameState': {
                const gameState: GameState = message;
                console.log('Received game state:', JSON.stringify(gameState));
                const game = await readAndUpdateGame(gameState.gameData); 
                if (!game) {
                    console.error('Failed to find game ' + gameState.gameData.id);
                    return;
                }
                switch (game.status) {
                    case "cancelled":
                        // handle cancelled game
                        break;
                    case "waiting":
                        break;
                    case "ongoing":
                        break;
                    case "overtime":
                        // handle ts
                        break;
                    case "finished":
                        console.log('Game has ended.');
                        // Handle game end
                        break;
                }
                //TODO: Handle overtime: request game state at overtimeEnd or schedule message from server
                break;
            }
            case 'matchFound': {
                const matchFound: MatchFound = message;
                console.log('Match found:', JSON.stringify(matchFound));
                const startTime = (performance.timeOrigin + performance.now())/1000 + matchFound.startIn;
                const game = await readAndUpdateGame(matchFound.gameData, startTime);
                if (!game) return;
                await writeGuesses(game.id, new Guesses(startTime).toJSON());
                await openOrFocusTab('https://www.geoguessr.com/challenge/' + game.id, 'ggsr-duels');
                break;
            }
            case 'ping':
                WS_CLIENT.send({ t: 'pong' });
                break;
            case 'pong':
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
                currentUser = null;
                // await writeUser(null);
                break;
            default:
                console.log('WS status changed: '+ status);
                break;
        }
    }
});

let currentUser: GeoguessrUser | null = null;

const checkUser: (needsToken: boolean) => Promise<{ success: boolean; msg: string;}> = async (needsToken) => {
    if (!currentUser) {
        const res = await fetch('https://www.geoguessr.com/api/v3/profiles/me', { credentials: 'include' });
        const data = res.ok ? await res.json() : null;
        try {
            currentUser = data ? new GeoguessrUser(data.id, data.nick, data.countryCode, data.pin.url, data.fullBodyPin) : null;
        } catch (error) {
            return { success: false, msg: 'Error parsing profile data: ' + error };
        }
        if (!currentUser) return { success: false, msg: 'User not logged in.' };
        await writeUser(currentUser.toJSON());
    }
    if (needsToken && !await currentUser.checkRegistered()) {
        return { success: false, msg: 'Not registered, sign up first.' };
    }
    return { success: true, msg: 'User is valid.'};
}

export default defineBackground(() => {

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
                await writeToken(userId, data.secretToken);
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

    onMessage('guess', async ({ data: { seedToken, guessData} }) => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            WS_CLIENT.open(currentUser!.getSecretToken()!)
            const guess: Guess = {t: 'guess', seedToken, guessData };
            WS_CLIENT.send(guess);
            const guessesJSON = await readGuesses(seedToken);
            if (guessesJSON) {
                const guesses = Guesses.fromJSON(guessesJSON);
                guesses.addGuess(guessData);
                await writeGuesses(seedToken, guesses.toJSON());
            }
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to send guess: ' + error };
        }
        return { success: true, msg: "Guess sent" };
    });

    onMessage('leaveQueue', async () => {
        // Handle leaving the queue here
        return { success: true, msg: "Left queue" };
    });

    onMessage('timerEnded', async ({ data: seedToken }) => {
        const res = await fetch(`https://www.geoguessr.com/api/v3/challenges/${seedToken}`, { method: 'POST' });
        if (!res.ok) {
            console.error(`Failed to start challenge: ${seedToken}`);
            return;
        }
        const queriedTabs = await browser.tabs.query({ url: `*://*.geoguessr.com/*challenge/${seedToken}*` });
        const matchingTabs = queriedTabs.filter(tab => tab.url?.includes('ggsr-duels') && tab.id !== undefined);
        await Promise.all(matchingTabs.map((tab) => browser.tabs.reload(tab.id)));
        const firstTab = matchingTabs[0];
        if (firstTab) await browser.tabs.update(firstTab.id, { active: true });

    });

    browser.runtime.onSuspend.addListener(() => {
        WS_CLIENT.close();
    });
});