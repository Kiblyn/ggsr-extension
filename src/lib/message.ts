import { defineExtensionMessaging } from '@webext-core/messaging';

interface ProtocolMap {
    signIn(): { success: boolean; msg: string };
    completeSignup(): { success: boolean; msg: string };

    guess(data: { gameId: string; guessData: GuessData }): { success: boolean; msg: string };
    chat(data: { gameId: string; chatData: ChatMessageData }): { success: boolean; msg: string };
    drawVote(data: { gameId: string }): { success: boolean; msg: string };
    skipToResults(data: { gameToken: string; roundsLeft: number }): { success: boolean; msg: string };
    fetchResults(data: { gameId: string }): { success: boolean; msg: string; results?: Results };
    fetchLeaderboard(): { success: boolean; msg: string; leaderboard?: PlayerData[] };
    fetchHistory(): { success: boolean; msg: string; history?: GameSummary[] };


    joinQueue(): { success: boolean; msg: string };
    leaveQueue(): { success: boolean; msg: string };
    playGhost(): { success: boolean; msg: string };
    logout(): { success: boolean; msg: string };

    timerEnded(gameId: string): void;

    getPaths(data: { gameId: string }): [string[][], string[][]] | null;
    sendPath(data: { gameId: string; encodedPath: string[] }): { success: boolean; msg: string };
}

export const { sendMessage, onMessage } = defineExtensionMessaging<ProtocolMap>();

export type ClientMessage = ServerConnect | ServerDisconnect | Guess | Path | ChatMessage | JoinQueue | LeaveQueue | PlayGhost | GameStart | FetchGame | SeedChange | DrawVote | Ping | Pong;
export type ServerMessage = ServerDisconnect | ServerError | MatchFound | ChatHistory | ChatMessage | GameState | Ping | Pong | UserCountUpdate | Rating;

export interface Results {
    guesses: Record<string, GuessData[]>;
    playersInfo: Record<string, PlayerData>;
    winner: string | null;
    roundCount: number;
    gameTokens: Record<string, string>;
}

export interface GameSummary {
    gameId: string;
    endTime: number;
    winner: string | null;
    seedToken: string;
    opponentInfo: PlayerData;
}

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
    gameId: string;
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
    gameId: string;
    chatData: ChatMessageData;
}

export interface Path {
    t: "path";
    gameId: string;
    encodedPath: string[];
}

export interface ChatHistory {
    t: "chatHistory";
    gameId: string;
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
    gameMode: string;
    seedToken: string;
    mapId: string;
    mapName: string;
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

export interface PlayGhost {
    t: "playGhost";
}

export interface GameStart {
    t: "gameStart";
    gameId: string;
    gameToken: string;
}

export interface FetchGame {
    t: "fetchGame";
    gameId: string;
}

export interface SeedChange {
    t: "seedChange";
    gameId: string;
}

export interface DrawVote {
    t: "drawVote";
    gameId: string;
}

export interface Ping {
    t: "ping";
    id: number;
}

export interface Pong {
    t: "pong";
    id: number;
}

export interface ServerError {
    t: "error";
    msg: string;
}