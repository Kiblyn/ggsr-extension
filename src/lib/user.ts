import { sendMessage } from './message';

export type UserStatus = 'notLoggedIn' | 'notRegistered' | 'registered';

export class GeoguessrUser {
    constructor(
        private id: string,
        private name: string,
        private icon?: string,
        private secretToken?: string,
        private signUpSeed?: string
    ) {}

    getId(): string | undefined {
        return this.id;
    }

    getSecretToken(): string | undefined {
        return this.secretToken;
    }

    getSignUpSeed(): string | undefined {
        return this.signUpSeed;
    }

    setSignUpSeed(seed: string): void {
        this.signUpSeed = seed;
    }
    
    async checkRegistered(): Promise<boolean> {
        // Check if the user has a token already saved
        if (this.secretToken) return true;

        const storageKey = `token_${this.id}`
        const result = await browser.storage.local.get(storageKey);
        const secretToken = result[storageKey] as string;
        if (!secretToken) return false;
        this.secretToken = secretToken;
        
        return true; 
    }
}
