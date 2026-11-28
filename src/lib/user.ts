import { tokenStorage } from '@/lib/storage';

export type UserJSON = {
    id: string;
    name: string;
    country: string;
    icon: string;
    avatar: string;
    inQueue: boolean;
};

export class GeoguessrUser {
    constructor(
        private id: string,
        private name: string,
        private country: string,
        private icon: string,
        private avatar: string,
        private inQueue: boolean = false,
        private secretToken?: string,
    ) {}

    getId(): string | undefined {
        return this.id;
    }

    getSecretToken(): string | undefined {
        return this.secretToken;
    }

    toJSON(): UserJSON {
        return {
            id: this.id,
            name: this.name,
            country: this.country,
            icon: this.icon,
            avatar: this.avatar,
            inQueue: this.inQueue,
        };
    }

    static fromJSON(json: UserJSON): GeoguessrUser {
        return new GeoguessrUser(
            json.id,
            json.name,
            json.country,
            json.icon,
            json.avatar,
            json.inQueue
        );
    }

    joinQueue():void {
        this.inQueue = true;
    }

    leaveQueue():void {
        this.inQueue = false;
    }
    
    async checkRegistered(): Promise<boolean> {
        // Check if the user has a token already saved
        if (this.secretToken) return true;

        const secretToken = await tokenStorage.read(this.id);
        if (!secretToken) return false;
        this.secretToken = secretToken;
        
        return true; 
    }
}
