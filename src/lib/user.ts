import { tokenStorage } from '@/lib/storage';

export type UserJSON = {
    id: string;
    name: string;
    country: string;
    icon: string;
    avatar: string;
    joinedQueue: number | null;
    rating: number | undefined;
};

export class GeoguessrUser {

    constructor(
        private id: string,
        private name: string,
        private country: string,
        private icon: string,
        private avatar: string,
        private joinedQueue: number | null = null,
        private rating?: number,
        private secretToken?: string,
    ) {}

    getId(): string | undefined {
        return this.id;
    }

    getSecretToken(): string | undefined {
        return this.secretToken;
    }

    hasRating(): boolean {
        return this.rating !== undefined;
    }

    updateRating(newRating: number): void {
        this.rating = newRating;
    }

    toJSON(): UserJSON {
        return {
            id: this.id,
            name: this.name,
            country: this.country,
            icon: this.icon,
            avatar: this.avatar,
            joinedQueue: this.joinedQueue,
            rating: this.rating,
        };
    }

    static fromJSON(json: UserJSON): GeoguessrUser {
        return new GeoguessrUser(
            json.id,
            json.name,
            json.country,
            json.icon,
            json.avatar,
            json.joinedQueue,
            json.rating,
        );
    }

    joinQueue():void {
        this.joinedQueue = (performance.timeOrigin + performance.now()) / 1000;
    }

    leaveQueue():void {
        this.joinedQueue = null;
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
