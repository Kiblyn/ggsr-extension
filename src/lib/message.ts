import { defineExtensionMessaging } from '@webext-core/messaging';

interface ProtocolMap {
    startSignup(): { success: boolean; msg: string };
    completeSignup(): { success: boolean; msg: string };

    guess(data: { seedToken: string; guessData: GuessData }): { success: boolean; msg: string };
    joinQueue(): { success: boolean; msg: string };
    leaveQueue(): { success: boolean; msg: string };
}

export const { sendMessage, onMessage } = defineExtensionMessaging<ProtocolMap>();

export type ClientMessage = ServerConnect | ServerDisconnect | Guess | JoinQueue | LeaveQueue | GameStart | FetchGame | SeedChange | DrawVote | Forfeit | Ping;
export type ServerMessage = ServerDisconnect | Pong | MatchFound | Game;

export interface ServerConnect {
    t: "serverConnect";
    token: string;
}

export interface ServerDisconnect {
    t: "serverDisconnect";
    msg: string;
}

export interface GuessData {
    timestamp: number;
    score: number;
}

export interface Guess {
    t: "guess";
    seedToken: string;
    guessData: GuessData;
}

export interface Pong {
    t: "pong";
}

export interface MatchFound {
    t: "matchFound";
    seedToken: string;
}

export interface GameState {
    gameStatus: string;
    gameWinner: string;
    overtimeEnd: number;
    opponentCurrentRound: number;
}

export interface Game {
    t: "game";
    gameData: GameState;
}

export interface JoinQueue {
    t: "joinQueue";
}

export interface LeaveQueue {
    t: "leaveQueue";
}

export interface GameStart {
    t: "gameStart";
    seedToken: string;
}

export interface FetchGame {
    t: "fetchGame";
    seedToken: string;
}

export interface SeedChange {
    t: "seedChange";
    seedToken: string;
}

export interface DrawVote {
    t: "drawVote";
    seedToken: string;
}

export interface Forfeit {
    t: "forfeit";
    seedToken: string;
}

export interface Ping {
    t: "ping";
}