import type { GameData, PlayerData, GuessData, ChatMessageData } from './message';

export interface GameJSON {
    id: string;
    status: string;
    statusInfo: string;
    winner: string;
    startTime: number;
    roundCount: number;
    overtimeEnd: number;
    opponentCurrentRound: number;
    opponentScores: number[];
    opponentInfo: PlayerData;
    ratingChange: number;
}
export interface GuessesJSON {
    currentRound: number;
    lastGuessTime: number;
    roundTimes: number[];
    scores: number[];
}

export class Game {
    id: string;
    status: string;
    statusInfo: string;
    winner: string;
    roundCount: number;
    startTime: number;
    overtimeEnd: number;
    opponentCurrentRound: number;
    opponentScores: number[];
    opponentInfo: PlayerData;
    ratingChange: number;

    constructor(gameData: GameData, startTime: number) {
        this.id = gameData.id;
        this.status = gameData.status;
        this.statusInfo = gameData.statusInfo;
        this.winner = gameData.winner;
        this.roundCount = gameData.roundCount;
        this.overtimeEnd = gameData.overtimeEnd;
        this.opponentCurrentRound = gameData.opponentCurrentRound;
        this.opponentScores = gameData.opponentScores;
        this.opponentInfo = gameData.opponentInfo;
        this.startTime = startTime;
        this.ratingChange = gameData.ratingChange;
    }

    update(gameData: GameData) {
        this.id = gameData.id;
        this.status = gameData.status;
        this.statusInfo = gameData.statusInfo;
        this.winner = gameData.winner;
        this.overtimeEnd = gameData.overtimeEnd;
        this.opponentCurrentRound = gameData.opponentCurrentRound;
        this.opponentScores = gameData.opponentScores;
        this.opponentInfo = gameData.opponentInfo;
        this.ratingChange = gameData.ratingChange;
        return this;
    }

    toJSON() {
        return {
            id: this.id,
            status: this.status,
            statusInfo: this.statusInfo,
            winner: this.winner,
            startTime: this.startTime,
            roundCount: this.roundCount,
            overtimeEnd: this.overtimeEnd,
            opponentCurrentRound: this.opponentCurrentRound,
            opponentScores: this.opponentScores,
            opponentInfo: this.opponentInfo,
            ratingChange: this.ratingChange
        };
    }

    static fromJSON(gameData: GameJSON): Game {
        return new Game({
            id: gameData.id,
            status: gameData.status,
            statusInfo: gameData.statusInfo,
            winner: gameData.winner,
            roundCount: gameData.roundCount,
            overtimeEnd: gameData.overtimeEnd,
            opponentCurrentRound: gameData.opponentCurrentRound,
            opponentScores: gameData.opponentScores,
            opponentInfo: gameData.opponentInfo,
            ratingChange: gameData.ratingChange
        }, gameData.startTime)
    }

}

export class Guesses {
    currentRound: number;
    lastGuessTime: number;
    roundTimes: number[];
    scores: number[];

    constructor(startTime: number) {
        this.currentRound = 0;
        this.lastGuessTime = startTime;
        this.roundTimes = [];
        this.scores = [];
    }

    toJSON(): GuessesJSON {
        return {
            currentRound: this.currentRound,
            lastGuessTime: this.lastGuessTime,
            roundTimes: this.roundTimes,
            scores: this.scores
        };
    }

    static fromJSON(guessesData: GuessesJSON): Guesses {
        const guesses = new Guesses(0);
        guesses.currentRound = guessesData.currentRound;
        guesses.lastGuessTime = guessesData.lastGuessTime;
        guesses.roundTimes = guessesData.roundTimes;
        guesses.scores = guessesData.scores;
        return guesses;
    }

    addGuess(guess: GuessData) {
        this.roundTimes.push(guess.time);
        this.scores.push(guess.score);
        this.currentRound++;
        this.lastGuessTime += guess.time;
    }
}