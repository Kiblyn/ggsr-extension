import { storage } from '#imports';
import { Game, type GameJSON, type GuessesJSON } from './game';
import type { GameData, UserCount } from './message';
import type { UserJSON } from './user';
import type { ChatMessageData } from './message';

type Duration = number & { readonly __days: unique symbol };
export const days = (n: number) => 86_400_000 * n as Duration;
type TimedEntry<T> = { value: T, expires: number };
const isTimed = (entry: unknown): entry is TimedEntry<unknown> => typeof entry === 'object' && entry !== null
                                                                  && typeof (entry as TimedEntry<unknown>).expires === 'number';

const CLEANUPINTERVAL = days(1);

export async function cleanUpStorage(): Promise<void> {
    const now = Date.now();
    const last = await storage.getItem<number>('local:lastCleanup') ?? 0;
    if (now - last < CLEANUPINTERVAL) return;

    const all = await storage.snapshot('local');
    const expired = Object.entries(all)
        .filter(([key, entry]) => !key.endsWith('$') && isTimed(entry) && entry.expires <= now)
        .map(([key]) => `local:${key}` as const);

    if (expired.length) await storage.removeItems(expired);
    await storage.setItem('local:lastCleanup', now);
}

export abstract class StorageItem<T> {
    
    private key = (arg?: string) => arg ? `local:${this.name}:${arg}` as const : `local:${this.name}` as const;

    constructor(private name: string, private ttl: Duration = days(1)) {}

    protected async read(arg?: string): Promise<T | null> {
        const result = await storage.getItem<TimedEntry<T>>(this.key(arg));
        return result?.value ?? null;
    }
    protected write(value: T, arg?: string): Promise<void> {
        return storage.setItem(this.key(arg), { value, expires: Date.now() + this.ttl });
    }
    protected delete(arg?: string): Promise<void> {
        return storage.removeItem(this.key(arg));
    }
    protected watch(callback: (value: T | null) => void, arg?: string) {
        let seen = false;
        const unwatch = storage.watch<TimedEntry<T>>(this.key(arg), (next) => {
            seen = true;
            callback(next?.value ?? null);
        });
        this.read(arg).then((v) => { if (!seen) callback(v); });
        return unwatch;
    }
}

export class UniqueStorageItem<T> extends StorageItem<T> {
    constructor(name: string, ttl: Duration) {super(name, ttl);}
    override read(): Promise<T | null> {return super.read();}
    override write(value: T): Promise<void> {return super.write(value);}
    override delete(): Promise<void> {return super.delete();}
    override watch(callback: (value: T | null) => void) {return super.watch(callback);}
}

export class KeyedStorageItem<T> extends StorageItem<T> {
    constructor(name: string, ttl: Duration) {super(name, ttl);}
    override read(key: string): Promise<T | null> {return super.read(key);}
    override write(value: T, key: string): Promise<void> {return super.write(value, key);}
    override delete(key: string): Promise<void> {return super.delete(key);}
    override watch(callback: (value: T | null) => void, key: string) {return super.watch(callback, key);}
}

export const tokenStorage = new KeyedStorageItem<string>('token', days(30));
export const gameStorage = new KeyedStorageItem<GameJSON>('game', days(7));
export const guessesStorage = new KeyedStorageItem<GuessesJSON>('guesses', days(7));
export const chatStorage = new KeyedStorageItem<ChatMessageData[]>('chat', days(1));

export const userStorage = new UniqueStorageItem<UserJSON>('currentUser', days(30));
export const userCountStorage = new UniqueStorageItem<UserCount>('userCount', days(30));

export const readAndUpdateGame = async (gameData: GameData, startTime?: number): Promise<Game | null> => {
    const gameJSON = await gameStorage.read(gameData.id)
    if (!gameJSON && !startTime) return null;
    const game = !gameJSON ? new Game(gameData, startTime!) : Game.fromJSON(gameJSON).update(gameData);
    await gameStorage.write(game.toJSON(), gameData.id)
    return game;
};
