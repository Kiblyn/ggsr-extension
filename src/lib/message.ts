import { defineExtensionMessaging } from '@webext-core/messaging';

interface ProtocolMap {
    startSignup(): { success: boolean; msg: string };
    completeSignup(): { success: boolean; msg: string };

    guess(data: { seedToken: string; guessData: GuessData }): { success: boolean; msg: string };
    joinQueue(): { success: boolean; msg: string };
    leaveQueue(): { success: boolean; msg: string };

    timerEnded(seedToken: string): void;
}

export const { sendMessage, onMessage } = defineExtensionMessaging<ProtocolMap>();

export type ClientMessage = ServerConnect | ServerDisconnect | Guess | JoinQueue | LeaveQueue | GameStart | FetchGame | SeedChange | DrawVote | Forfeit | Ping | Pong;
export type ServerMessage = ServerDisconnect | MatchFound | GameState | Ping |Pong;

export interface ServerConnect {
    t: "serverConnect";
    token: string;
}

export interface ServerDisconnect {
    t: "serverDisconnect";
    msg: string;
}

export interface GuessData {
    time: number;
    score: number;
}

export interface Guess {
    t: "guess";
    seedToken: string;
    guessData: GuessData;
}

export interface MatchFound {
    t: "matchFound";
    gameData: GameData;
    startIn: number;
}

export interface PlayerData {
    id: string;
    name: string;
    icon: string | null;
    avatar: string | null;
    country: string | null;
    rating: number;
}

export interface GameData {
    id: string;
    status: string;
    winner: string;
    roundCount: number;
    overtimeEnd: number;
    opponentCurrentRound: number;
    opponentInfo: PlayerData;
}

export interface GameState {
    t: "gameState";
    gameData: GameData;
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

export interface Pong {
    t: "pong";
}