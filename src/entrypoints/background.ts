import { onMessage,
    type ServerMessage,
    type Guess,
    type GameState,
    type JoinQueue,
    type LeaveQueue,
    type MatchFound,
    type ChatMessage,
    type ChatHistory,
    type DrawVote,
    type UserCountUpdate, 
    type ServerDisconnect,
    type Path,
    type PlayGhost } from '@/lib/message';
import { WSConnection } from '@/lib/connection';
import { GeoguessrUser } from '@/lib/user';
import { Game, Guesses } from '@/lib/game';
import { cleanUpStorage, guessesStorage, chatStorage, userStorage, userCountStorage, tokenStorage, readAndUpdateGame, gameStorage } from '@/lib/storage';

const SERVER_URL = import.meta.env.WXT_SERVER_URL;
const WS_URL = import.meta.env.WXT_WS_URL;

// const listeners = new Set<(msg: ServerMessage) => void>();

// export function waitFor<T extends ServerMessage>(match: (msg: ServerMessage) => msg is T): Promise<T> {
//   return new Promise<T>((resolve, reject) => {
//     const done = () => { clearTimeout(timer); listeners.delete(onMsg); };
//     const onMsg = (msg: ServerMessage) => { if (match(msg)) { done(); resolve(msg); } };
//     const timer = setTimeout(() => { done(); reject(new Error('timeout')); }, 5000);
//     listeners.add(onMsg);
//   });
// }

const WS_CLIENT = new WSConnection({
    url: WS_URL,
    onMessage: async (message: ServerMessage) => {
        console.log('Received WS message:', message);
        // Handle the received WebSocket message here
        switch (message.t) {
            case 'serverDisconnect':
                const serverDisconnect: ServerDisconnect = message;
                console.log('Server disconnected:', serverDisconnect.msg);
                WS_CLIENT.close();
                break;
            case 'userCountUpdate': {
                const userCountUpdate: UserCountUpdate = message;
                console.log('Received user count update:', JSON.stringify(userCountUpdate.userCount));
                await userCountStorage.write(userCountUpdate.userCount);
                break;
            }
            case 'rating': {
                const ratingUpdate = message;
                console.log('Received rating update:', JSON.stringify(ratingUpdate));
                currentUser?.updateRating(ratingUpdate.rating);
                const user = await userStorage.read();
                if (user) {
                    user.rating = ratingUpdate.rating;
                    await userStorage.write(user);
                }
                break;
            }
            case 'gameState': {
                const gameState: GameState = message;
                console.log('Received game state:', JSON.stringify(gameState));
                const game = await readAndUpdateGame(gameState.gameData); 
                if (!game) {
                    console.error('Failed to find game ' + gameState.gameData.id);
                    return;
                }
                switch (game.status) {
                    case "finished":
                        // WS_CLIENT.close();
                        break;
                }
                //TODO: Handle overtime: request game state at overtimeEnd or schedule message from server
                break;
            }
            case 'chatHistory': {
                const chatHistory: ChatHistory = message;
                console.log('Received chat history:', JSON.stringify(chatHistory));
                await chatStorage.write(chatHistory.messages, chatHistory.gameId);
                break;
            }
            case 'chatMessage': {
                const chatMessage: ChatMessage = message;
                console.log('Received chat message:', JSON.stringify(chatMessage));
                const chatLog = await chatStorage.read(chatMessage.gameId) || [];
                chatLog.push(chatMessage.chatData);
                await chatStorage.write(chatLog, chatMessage.gameId);
                break;
            }
            case 'matchFound': {
                const matchFound: MatchFound = message;
                console.log('Match found:', JSON.stringify(matchFound));
                const startTime = (performance.timeOrigin + performance.now())/1000 + matchFound.startIn;
                const gameData = matchFound.gameData;
                const res = await fetch(`https://www.geoguessr.com/api/v3/challenges/${gameData.seedToken}`, { method: 'POST' });
                const gameToken = (await res.json())?.token;
                if (!gameToken) {
                    console.error(`Failed to start challenge: ${gameData.id}`);
                    return;
                }
                WS_CLIENT.send({ t: 'gameStart', gameId: gameData.id, gameToken: gameToken });
                const game = new Game(gameData, startTime, gameToken);
                await gameStorage.write(game.toJSON(), game.id);
                await guessesStorage.write(new Guesses(startTime).toJSON(), game.id);
                currentUser?.leaveQueue();
                if (currentUser) await userStorage.write(currentUser.toJSON());
                
                console.log(`Started challenge: ${game.seedToken}`, JSON.stringify(res));
                await browser.tabs.create({ 'url': `https://www.geoguessr.com/challenge/${game.seedToken}?ggsr-duels&gameId=${game.id}`, active: true });
                break;
            }
            case 'ping':
                WS_CLIENT.send({ t: 'pong', id: message.id });
                break;
            case 'pong':
                break;
            case 'error':
                console.error('Server Error:', message.msg);
                break;
            default:
                console.log('Unhandled message type:', message);
                break;
        }
    },
    onStatus: async (status) => {
        switch(status) {
            case 'denied':
                console.error("Couldn't access the server, denied.");
                // await browser.storage.local.remove('currentUser');
                // if (currentUser?.getId()) await browser.storage.local.remove(`token:${currentUser.getId()}`);
                // currentUser = null;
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
    }
    if (needsToken && !await currentUser.checkRegistered()) {
        return { success: false, msg: 'Not registered, sign up first.' };
    }
    if (needsToken) await userStorage.write(currentUser.toJSON());
    return { success: true, msg: 'User is valid.'};
}

export default defineBackground(() => {

    cleanUpStorage();

    onMessage('signIn', async () => {
        let userCheck = await checkUser(true);
        if (userCheck.success) {
            WS_CLIENT.open(currentUser!.getSecretToken()!);
            if (!WS_CLIENT.isOpen()) return { success: false, msg: 'Failed to connect to server' };
            return {success: true, msg: 'Retrieved user successfully' };
        }
        userCheck = await checkUser(false);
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
                await tokenStorage.write(data.secretToken, userId);
                const userCheck = await checkUser(true);
                if (!userCheck.success) return { success: false, msg: userCheck.msg };
                WS_CLIENT.open(data.secretToken);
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
        currentUser!.joinQueue();
        await userStorage.write(currentUser!.toJSON());
        return { success: true, msg: "Joined queue" };
    });

    onMessage('guess', async ({ data: { gameId, guessData} }) => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            const game = await gameStorage.read(gameId);
            if (!game) return { success: false, msg: 'No active game found' };
            if (game.status !== 'finished') {
                WS_CLIENT.open(currentUser!.getSecretToken()!)
                const guess: Guess = {t: 'guess', gameId: game.id, guessData };
                WS_CLIENT.send(guess);
            }
            const guessesJSON = await guessesStorage.read(gameId);
            if (guessesJSON) {
                const guesses = Guesses.fromJSON(guessesJSON);
                guesses.addGuess(guessData);
                await guessesStorage.write(guesses.toJSON(), gameId);
            }
            return { success: true, msg: "Guess sent" };
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to send guess: ' + error };
        }
    });

    onMessage('chat', async ({ data: { gameId, chatData} }) => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            WS_CLIENT.open(currentUser!.getSecretToken()!)
            const chat: ChatMessage = { t: 'chatMessage', gameId, chatData};
            WS_CLIENT.send(chat);
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to send chat message: ' + error };
        }
        return { success: true, msg: "Chat message sent" };
    });

    onMessage('drawVote', async ({ data: { gameId } }) => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            WS_CLIENT.open(currentUser!.getSecretToken()!)
            const drawVote: DrawVote = { t: 'drawVote', gameId };
            WS_CLIENT.send(drawVote);
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to offer draw: ' + error };
        }
        return { success: true, msg: "Draw offered" };
    });

    onMessage('leaveQueue', async () => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            WS_CLIENT.open(currentUser!.getSecretToken()!)
            const leaveQueue: LeaveQueue = { t: 'leaveQueue' };
            WS_CLIENT.send(leaveQueue);
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to leave queue: ' + error };
        }
        currentUser!.leaveQueue();
        await userStorage.write(currentUser!.toJSON());
        return { success: true, msg: "Left queue" };
    });

    onMessage('playGhost', async () => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            WS_CLIENT.open(currentUser!.getSecretToken()!)
            const playGhost: PlayGhost = { t: 'playGhost' };
            WS_CLIENT.send(playGhost);
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to play ghost: ' + error };
        }
        return { success: true, msg: "Play ghost sent" };
    });

    onMessage('logout', async () => {
        try {
            WS_CLIENT.close();
            await browser.storage.local.remove('currentUser');
            currentUser = null;
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to logout: ' + error };
        }
        return { success: true, msg: "Logged out" };
    });

    onMessage('getPaths', async ({ data: { gameId } }) => {
        try {
            const res = await fetch(`${SERVER_URL}/paths?gameId=${gameId}`, {
                signal: AbortSignal.timeout(5000)
            });
            const data = res.ok ? await res.json() : null;
            const parsedData: Record<string, string[][]> = data?.paths ?? {};
            const [p1Data, p2Data] = Object.entries(parsedData)
            if (!p1Data || !p2Data) return null;
            const [p1Id, p1Paths] = p1Data;
            const [_, p2Paths] = p2Data;
            const userCheck = await checkUser(false);
            if (!userCheck.success) return [p1Paths, p2Paths];

            return p1Id === currentUser!.getId()! ? [p1Paths, p2Paths] : [p2Paths, p1Paths];
        } catch (error) {
            return null;
        }
    });

    onMessage('sendPath', async ({ data: { gameId, encodedPath } }) => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            WS_CLIENT.open(currentUser!.getSecretToken()!)
            const path: Path = { t: 'path', gameId, encodedPath };
            WS_CLIENT.send(path);
            return { success: true, msg: "Path sent" };
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to send path: ' + error };
        }
    });

    onMessage('skipToResults', async ({ data: { gameToken, roundsLeft } }) => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            for (let i = 0; i < roundsLeft; i++) {
                const url = `https://www.geoguessr.com/api/v3/games/${gameToken}`
                const resget = await fetch(url);
                if (!resget.ok) throw new Error(`Failed getting next round: ${resget.statusText}`);
                await new Promise(resolve => setTimeout(resolve, 100));
                const respost = await fetch(url, { method: 'POST',
                    headers: {
                        "Content-Type": "application/json; charset=UTF-8"
                    },
                    body: JSON.stringify({
                        "token": gameToken,
                        "lat": 0,
                        "lng": 0,
                        "timedOut": true,
                        "stepsCount": 0
                    }),
                });
                if (!respost.ok) throw new Error(`Autoguess failed: ${await respost.text()}`);
                if (i < roundsLeft - 1) await new Promise(resolve => setTimeout(resolve, 100));
            }
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to finish seed: ' + error };
        }
        return { success: true, msg: "Seed finished" };
    });

    onMessage('fetchResults', async ({ data: { gameId } }) => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            const res = await fetch(`${SERVER_URL}/results?gameId=${gameId}`);
            const data = res.ok ? await res.json() : null;
            if (!data) throw new Error(`Failed to fetch results: ${res.statusText}`);
            return { success: true, msg: "Results fetched", results: data };
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to fetch results: ' + error };
        }
    });

    onMessage('fetchLeaderboard', async () => {
        try {
            // const userCheck = await checkUser(true);
            // if (!userCheck.success) return { success: false, msg: userCheck.msg };
            const res = await fetch(`${SERVER_URL}/leaderboard`);
            const data = res.ok ? await res.json() : null;
            if (!data) throw new Error(`Failed to fetch leaderboard: ${res.statusText}`);
            return { success: true, msg: "Leaderboard fetched", leaderboard: data.leaderboard };
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to fetch leaderboard: ' + error };
        }
    });

    onMessage('fetchHistory', async () => {
        try {
            const userCheck = await checkUser(false);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            const res = await fetch(`${SERVER_URL}/history?userId=${currentUser!.getId()!}`);
            const data = res.ok ? await res.json() : null;
            if (!data) throw new Error(`Failed to fetch history: ${res.statusText}`);
            return { success: true, msg: "History fetched", history: data?.history };
        } catch (error) {
            return { success: false, msg: 'Network Error, failed to fetch history: ' + error };
        }
    });

    browser.runtime.onSuspend.addListener(() => {
        WS_CLIENT.close();
    });
});