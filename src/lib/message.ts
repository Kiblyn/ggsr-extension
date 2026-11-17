import { defineExtensionMessaging } from '@webext-core/messaging';

interface ProtocolMap {
    getLoggedInUser(): { success: boolean; data?: any };
    getSignUpSeed(): { success: boolean; msg: string, seedToken?: string };

    startSignup(): { success: boolean; msg: string };
    completeSignup(): { success: boolean; msg: string };

    guess(guessData: GuessData): { success: boolean; msg: string };
    joinQueue(): { success: boolean; msg: string };
    leaveQueue(): { success: boolean; msg: string };
}

export const { sendMessage, onMessage } = defineExtensionMessaging<ProtocolMap>();

export type ClientMessage = ServerConnect | ServerDisconnect | Guess | JoinQueue | LeaveQueue | GameStart | FetchGame | SeedChange | DrawVote | Forfeit | Ping;
export type ServerMessage = Pong | MatchFound | GameState;

export interface ServerConnect {
    t: "ServerConnect";
    token: string;
}

export interface ServerDisconnect {
    t: "ServerDisconnect";
}

export interface GuessData {
    timestamp: number;
    score: number;
}

export interface Guess {
    t: "Guess";
    seedToken: string;
    guessData: GuessData;
}

export interface JoinQueue {
    t: "JoinQueue";
}

export interface LeaveQueue {
    t: "LeaveQueue";
}

export interface GameStart {
    t: "GameStart";
    seed_token: string;
}

export interface FetchGame {
    t: "FetchGame";
    seed_token: string;
}

export interface SeedChange {
    t: "SeedChange";
    seed_token: string;
}

export interface DrawVote {
    t: "DrawVote";
    seed_token: string;
}

export interface Forfeit {
    t: "Forfeit";
    seed_token: string;
}

export interface Ping {
    t: "Ping";
}

export interface Pong {
    t: "Pong";
}

export interface MatchFound {
    t: "MatchFound";
}

export interface GameState {
    t: "GameState";
    // TODO: Add the properties of the game state here
}