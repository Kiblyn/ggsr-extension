<script lang="ts">
    import {
        userStorage,
        guessesStorage,
        chatStorage,
        gameStorage
    } from "@/lib/storage";
    import type { GameJSON, GuessesJSON } from "@/lib/game";
    import type { UserJSON } from "@/lib/user";
    import { sendMessage, type ChatMessageData } from "@/lib/message";
    import Chat from "./Chat.svelte";
    import EndOverlay from "./EndOverlay.svelte";
    import StartOverlay from "./StartOverlay.svelte";
    import HUD from "./HUD.svelte";

    let { gameId } = $props();
    const DEFAULT_ROUND_COUNT = 5;
    let game = $state<GameJSON | null>(null);
    let guesses = $state<GuessesJSON | null>(null);
    let chat = $state<ChatMessageData[] | null>(null);
    let userInfo = $state<UserJSON | null>(null);
    let keybinds = $state<any | null>(null);
    let removedUI = $state(false);
    let now = $state((performance.timeOrigin + performance.now()) / 1000);

    $effect(() => {
        if (!userInfo?.id) return;
        keybinds = JSON.parse(window.localStorage.getItem(`__GEOGUESSR_KEY_BINDINGS__${userInfo.id}`) ?? 'null');
    });

    $effect(() => {return gameStorage.watch((g) => {game = g;}, gameId);});
    $effect(() => {return guessesStorage.watch((g) => {guesses = g;}, gameId);});
    $effect(() => {return chatStorage.watch((c) => {chat = c;}, gameId);});
    $effect(() => {return userStorage.watch((u) => {userInfo = u;});})

    $effect(() => {
        const interval = setInterval(() => {
            now = (performance.timeOrigin + performance.now()) / 1000;
        }, 43);
        return () => clearInterval(interval);
    });

    let startTime = $derived(game?.startTime ?? undefined);
    let timer = $derived(startTime ? now - startTime : 0);
    let minutes = $derived(Math.floor(timer / 60));
    let seconds = $derived((timer % 60).toFixed(2));
    let formatted = $derived(
        `${minutes.toString().padStart(1, "0")}:${seconds.toString().padStart(5, "0")}`,
    );
    let timerEnd = $state<string | null>(null);
    $effect(() => {
        if (timerEnd === null && currentRound === roundCount) {
            timerEnd = formatted;
        }
    });
    let finalTimer = $derived(timerEnd ?? formatted);

    $effect(() => {
        if (!removedUI && timer.toString().includes("1")) {
            const el = document.querySelector<HTMLElement>('[data-qa="toggle-hide-game-hud"]')
            if (!el) return;
            el.remove();
            removedUI = true;
        }
    });
    let countDown = $derived(timer < 0 ? Math.floor(-timer) : null);

    let gameStarted = $derived((game && !!startTime && now > startTime) ?? false);
    let lastGuessTime = $derived(guesses?.lastGuessTime ?? undefined);
    let roundTimer = $derived(
        lastGuessTime ? Math.max(0, now - lastGuessTime) : 0,
    );
    let roundMinutes = $derived(Math.floor(roundTimer / 60));
    let roundSeconds = $derived(Math.floor(roundTimer % 60));
    let roundFormatted = $derived(
        `${roundMinutes.toString().padStart(1, "0")}:${roundSeconds.toString().padStart(2, "0")}`,
    );

    let opponentCurrentRound = $derived(game?.opponentCurrentRound ?? 0);
    let opponentInfo = $derived(game?.opponentInfo ?? undefined);
    let opponentName = $derived(opponentInfo?.name ?? "");
    let opponentIcon = $derived(
        opponentInfo?.icon
            ? `https://www.geoguessr.com/images/resize:fit:64:0/gravity:ce/plain/${opponentInfo?.icon}`
            : "",
    );

    let userIcon = $derived(
        userInfo?.icon
            ? `https://www.geoguessr.com/images/resize:fit:64:0/gravity:ce/plain/${userInfo?.icon}`
            : "",
    );
    let currentRound = $derived(guesses?.currentRound ?? 0);
    let roundCount = $derived(game?.roundCount ?? DEFAULT_ROUND_COUNT);
    let roundTimes = $derived(guesses?.roundTimes ?? Array(roundCount).fill(0));
    let formattedRoundTimes = $derived(
        roundTimes.map((t) => {
            const minutes = Math.floor(t / 60);
            const seconds = Math.floor(t % 60);
            return `${minutes.toString().padStart(1, "0")}:${seconds.toString().padStart(2, "0")}`;
        }),
    );
    let roundScores = $derived(guesses?.scores ?? []);
    let playerRounds = $derived(
        [...Array(roundCount).keys()].map((i) =>
            currentRound > i
                ? roundScores?.[i] !== 5000
                    ? "missed"
                    : "finished"
                : currentRound === i
                  ? "current"
                  : "upcoming",
        ),
    );
    let playerTimes = $derived(
        [...Array(roundCount).keys()].map((i) =>
            currentRound > i
                ? formattedRoundTimes[i] ?? ""
                : currentRound === i
                  ? roundFormatted
                  : "",
        ),
    );
    let opponentScores = $derived(game?.opponentScores ?? []);
    let opponentRounds = $derived(
        [...Array(roundCount).keys()].map((i) =>
            opponentCurrentRound > i
                ? opponentScores?.[i] !== 5000
                    ? "missed"
                    : "finished"
                : opponentCurrentRound === i
                  ? "current"
                  : "upcoming",
        ),
    );
    let continued = $state(false);
    let gameFinished = $derived(game?.status === "finished");
    let endScreen = $derived(!continued && gameFinished)
    let lost = $derived(gameFinished && game?.winner && game?.winner !== userInfo?.id);
    let won = $derived(gameFinished && game?.winner && game?.winner === userInfo?.id);
    let draw = $derived(gameFinished && !game?.winner);
    let endMessage = $derived(won ? "YOU WIN" : lost ? "YOU LOSE" : draw ? "DRAW" : "");
    let statusInfo = $derived(game?.statusInfo ?? "unknown")
    let info = $derived.by(() => {
        switch(statusInfo) {
            case "completed":
                return "Congratulations!";
            case "missed":
                return "You rushed it 😢";
            case "draw":
                return "Fair play";
            case "opponent missed":
                return "Opponent missed a 5K!";
            case "dnf":
                return "Your opponent was faster 😔";
            default:
                return "";
        }
    });
    let result = $derived(won ? "win" : lost ? "lose" : draw ? "draw" : "unknown");

    let chatMessages = $derived(chat ? chat : [])
    let hasVotedDraw = $state(false)
    let canDrawVote = $derived((gameStarted && !gameFinished && !hasVotedDraw) ?? false);

    let gameMode = $derived(game?.gameMode);
    let mapName = $derived(game?.mapName);

    async function handleDrawVote() {
        if (!canDrawVote || !userInfo?.id) return;
        const { success, msg } = await sendMessage("drawVote", { gameId });
        if (!success) console.error(msg); else hasVotedDraw = true;
    }

    async function skipToResults() {
        if (!game) return;
        const { success, msg } = await sendMessage("skipToResults", { gameToken: game.gameToken, roundsLeft: roundCount - currentRound });
        if (!success) {
            console.error(msg);
        } else {
            window.location.assign(`https://www.geoguessr.com/results/${game.seedToken}?ggsr-duels&gameId=${game.id}`)
        }

    }

    function onPointerDown(e: PointerEvent) {
        if (!gameStarted) e.preventDefault();
    }
</script>

<svelte:window onpointerdowncapture={onPointerDown}/>

{#if gameMode === "live"}
    <Chat
        {gameId}
        messages={chatMessages}
        userId={userInfo?.id}
        {userIcon}
        {opponentIcon}
        {opponentName}
        {timer}
        {keybinds}
        {canDrawVote}
        onDrawVote={handleDrawVote}
    />
{/if}
{#if !gameStarted}
    <StartOverlay
        opponentInfo={opponentInfo}
        countDown={countDown}
        mapName={mapName}
    />
{:else}
    <HUD
        {roundCount}
        {playerRounds}
        {playerTimes}
        {opponentRounds}
        {userIcon}
        {opponentIcon}
        {opponentName}
        {opponentCurrentRound}
        {finalTimer}
    />
{/if}
{#if endScreen}
   <EndOverlay
       result={result}
       message={endMessage}
       info={info}
       oncontinue={() => (continued = true)}
       rating={userInfo?.rating}
       ratingChange={game?.ratingChange}
       skipToResults={skipToResults}
   />
{/if}