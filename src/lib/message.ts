import { defineExtensionMessaging } from '@webext-core/messaging';

interface ProtocolMap {
    signIn(): { success: boolean; msg: string };
    completeSignup(): { success: boolean; msg: string };

    guess(data: { seedToken: string; guessData: GuessData }): { success: boolean; msg: string };
    chat(data: { seedToken: string; chatData: ChatMessageData }): { success: boolean; msg: string };
    drawVote(data: { seedToken: string }): { success: boolean; msg: string };

    joinQueue(): { success: boolean; msg: string };
    logout(): { success: boolean; msg: string };
    leaveQueue(): { success: boolean; msg: string };

    timerEnded(seedToken: string): void;

    getPaths(data: { gameId: string }): [string[][], string[][]] | null;
    sendPath(data: { gameId: string; encodedPath: string[] }): { success: boolean; msg: string };
}

export const { sendMessage, onMessage } = defineExtensionMessaging<ProtocolMap>();

export type ClientMessage = ServerConnect | ServerDisconnect | Guess | Path | ChatMessage | JoinQueue | LeaveQueue | GameStart | FetchGame | SeedChange | DrawVote | Ping | Pong;
export type ServerMessage = ServerDisconnect | MatchFound | ChatHistory | ChatMessage | GameState | Ping | Pong | UserCountUpdate | Rating;

export interface ServerConnect {
    t: "serverConnect";
    token: string;
}

export interface ServerDisconnect {
    t: "serverDisconnect";
    msg: string;
}

export interface UserCount {
    inQueue: number;
    inGame: number;
    online: number;
}

export interface UserCountUpdate {
    t: "userCountUpdate";
    userCount: UserCount;
}

export interface Rating {
    t: "rating";
    rating: number;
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

export interface ChatMessageData {
    playerId: string;
    msgType: string;
    content: string;
    time: number;
}

export interface ChatMessage {
    t: "chatMessage";
    seedToken: string;
    chatData: ChatMessageData;
}

export interface Path {
    t: "path";
    seedToken: string;
    encodedPath: string[];
}

export interface ChatHistory {
    t: "chatHistory";
    seedToken: string;
    messages: ChatMessageData[];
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
    statusInfo: string;
    winner: string;
    roundCount: number;
    overtimeEnd: number;
    opponentCurrentRound: number;
    opponentScores: number[];
    opponentInfo: PlayerData;
    ratingChange: number;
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

export interface Ping {
    t: "ping";
}

export interface Pong {
    t: "pong";
}