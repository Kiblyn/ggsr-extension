import { storage } from '#imports';
import { Game, type GameJSON, type GuessesJSON } from './game';
import type { GameData } from './message';
import type { UserJSON } from './user';
import type { ChatMessageData } from './message';

export const gameKey = (seed: string) => `local:game:${seed}` as const;
export const guessesKey = (seed: string) => `local:guesses:${seed}` as const;
export const chatKey = (seed: string) => `local:chat:${seed}` as const;
export const tokenKey = (id: string) => `local:token:${id}` as const;

export const currentUser = storage.defineItem<UserJSON | null>('local:currentUser', { 'fallback': null })

export const readGame = (seed: string) => storage.getItem<GameJSON>(gameKey(seed))
export const writeGame = (seed: string, game: GameJSON) => storage.setItem(gameKey(seed), game)
export const subscribeGame = (seed: string, callback: (game: GameJSON | null) => void) => {
    readGame(seed).then(callback);
    return storage.watch<GameJSON>(gameKey(seed), (next) => callback(next));
};

export const readGuesses = (seed: string) => storage.getItem<GuessesJSON>(guessesKey(seed))
export const writeGuesses = (seed: string, guesses: GuessesJSON) => storage.setItem(guessesKey(seed), guesses)
export const subscribeGuesses = (seed: string, callback: (guesses: GuessesJSON | null) => void) => {
    readGuesses(seed).then(callback);
    return storage.watch<GuessesJSON>(guessesKey(seed), (next) => callback(next));
};

export const readChat = (seed: string) => storage.getItem<ChatMessageData[]>(chatKey(seed))
export const writeChat = (seed: string, messages: ChatMessageData[]) => storage.setItem(chatKey(seed), messages)
export const subscribeChat = (seed: string, callback: (messages: ChatMessageData[] | null) => void) => {
    readChat(seed).then(callback);
    return storage.watch<ChatMessageData[]>(chatKey(seed), (next) => callback(next));
};

export const readAndUpdateGame = async (gameData: GameData, startTime?: number): Promise<Game | null> => {
    const gameJSON = await readGame(gameData.id)
    if (!gameJSON) {
        if (!startTime) return null;
        const game = new Game(gameData, startTime);
        await writeGame(gameData.id, game.toJSON());
        return game;
    }
    const game = Game.fromJSON(gameJSON).update(gameData)
    await writeGame(gameData.id, game.toJSON());
    return game;
};

export const readToken = (id: string) => storage.getItem<string>(tokenKey(id))
export const writeToken = (id: string, token: string) => storage.setItem(tokenKey(id), token)

export const readUser = () => currentUser.getValue()
export const writeUser = (user: UserJSON | null) => currentUser.setValue(user)
export const subscribeUser = (callback: (user: UserJSON | null) => void) => {
    readUser().then(callback);
    return currentUser.watch((next) => callback(next));
};