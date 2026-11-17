import { onMessage } from '@/lib/message';
import { WSConnection } from '@/lib/connection';
import { GeoguessrUser } from '@/lib/user';

const SERVER_URL = import.meta.env.WXT_SERVER_URL;
const WS_URL = import.meta.env.WXT_WS_URL;

const WS_CLIENT = new WSConnection({
    url: WS_URL,
    onMessage: (message) => {
        console.log('Received WS message:', message);
        // Handle the received WebSocket message here
    },
    onStatus: (status) => {
        console.log('WS status changed:', status);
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
            if (data?.challenge_url) {
                // Sign up request successful, opening verification challenge to play
                browser.tabs.create({ url: data.challenge_url });
                const signUpSeed = data.challenge_url.substring(data.challenge_url.lastIndexOf('/') + 1);
                console.log('Setting sign up seed:', signUpSeed);
                currentUser!.setSignUpSeed(signUpSeed);
                return { success: true, msg: 'Challenge opened, play it to register!' };
            }
            return { success: false, msg: "Signup failed, try again later" };
        } catch (error) {
            console.error('Signup error:', error);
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
            console.error('Unexpected Error when completing signup:', error);
            return { success: false, msg: 'Unexpected Error, failed to complete signup.' };
        }
    });

    onMessage('joinQueue', async () => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            WS_CLIENT.open(currentUser!.getSecretToken()!)
            WS_CLIENT.send({ t: 'JoinQueue' });
        } catch (error) {
            console.error('Network Error when joining queue:', error);
            return { success: false, msg: 'Network Error, failed to join queue.' };
        }
        return { success: true, msg: "Joined queue" };
    });

    onMessage('guess', async ({ data: guessData }) => {
        try {
            const userCheck = await checkUser(true);
            if (!userCheck.success) return { success: false, msg: userCheck.msg };
            WS_CLIENT.open(currentUser!.getSecretToken()!)
            WS_CLIENT.send({ t: 'Guess', d: guessData });
        } catch (error) {
            console.error('Network Error when sending guess:', error);
            return { success: false, msg: 'Network Error, failed to send guess.' };
        }
        return { success: true, msg: "Guess sent" };
    });

    onMessage('leaveQueue', async () => {
        // Handle leaving the queue here
        return { success: true, msg: "Left queue" };
    });

    onMessage('getSignUpSeed', async () => {
        const userCheck = await checkUser(false);
        if (!userCheck.success) return { success: false, msg: userCheck.msg };
        const seedToken = currentUser?.getSignUpSeed();
        if (!seedToken) return { success: false, msg: 'No active sign up seed' };
        return { success: true, msg: 'Sign up seed retrieved', seedToken: seedToken };
    });
});