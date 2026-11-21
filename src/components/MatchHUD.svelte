<script lang="ts">
    import { onMount } from "svelte";
    import { subscribeGame, subscribeGuesses, readUser } from "@/lib/storage";
    import type { GameJSON, GuessesJSON } from "@/lib/game";
    import type { UserJSON } from "@/lib/user";

    let { seedToken } = $props();
    const DEFAULT_ROUND_COUNT = 5;
    let game = $state<GameJSON | null>(null);
    let guesses = $state<GuessesJSON | null>(null);
    let userInfo = $state<UserJSON | null>(null);

    let startTime = $derived(game?.startTime ?? undefined);
    let now = $state((performance.timeOrigin + performance.now()) / 1000);
    let timer = $derived(startTime ? Math.max(0, now - startTime) : 0);
    let minutes = $derived(Math.floor(timer / 60));
    let seconds = $derived((timer % 60).toFixed(2));
    let formatted = $derived(
        `${minutes.toString().padStart(1, "0")}:${seconds.toString().padStart(5, "0")}`,
    );

    let roundCount = $derived(game?.roundCount ?? DEFAULT_ROUND_COUNT)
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
                    ? "round_missed"
                    : "round_finished"
                  : currentRound === i
                    ? "round_current"
                    : "round_upcoming",
        ),
    );
    let playerTimes = $derived(
        [...Array(roundCount).keys()].map((i) =>
            currentRound > i
                ? formattedRoundTimes[i]
                : currentRound === i
                  ? roundFormatted
                  : "",
        ),
    );
    let opponentRounds = $derived(
        [...Array(roundCount).keys()].map((i) =>
            opponentCurrentRound > i
                ? "round_finished"
                : opponentCurrentRound === i
                  ? "round_current"
                  : "round_upcoming",
        ),
    );
    let continued = $state(false);
    let gameFinished = $derived(game?.status === "finished");
    let lost = $derived(gameFinished && game?.winner !== userInfo?.id);
    let loseScreen = $derived(lost && !continued);

    onMount(async () => {
        userInfo = await readUser();
    });

    $effect(() => {
        return subscribeGame(seedToken, (g) => {
            game = g;
        });
    });
    $effect(() => {
        return subscribeGuesses(seedToken, (g) => {
            guesses = g;
        });
    });

    $effect(() => {
        const interval = setInterval(() => {
            now = (performance.timeOrigin + performance.now()) / 1000;
        }, 43);
        return () => clearInterval(interval);
    });
</script>

{#if loseScreen}
    <div
        style="
        z-index: 100;
        display: flex;
        position: absolute;
        align-items: center;
        justify-content: center;
        height: 100%;
        width: 100%;
        background: linear-gradient(30deg, var(--ds-color-red-80), var(--ds-color-purple-100));
        opacity: 0.9;
    "
    >
        <div
            style="
        width: 60%;
        height: 60%;
        align-items: center;
        display: flex;
        justify-content: center;
        flex-direction: column;
    "
        >
            <div style=" width: 100%; height: 100%; display: flex; justify-content: center; align-items: center; container-type: size;">
                <p style="font-size: 50cqh; line-height: 1; font-weight:700">L BOZO</p>
            </div>
            <div style="width: 100%; height: 20%; translate: 0 -80%; display: flex; align-items: center; justify-content: center; gap: 10%;">
                <button class="ggsr_button" onclick={() => {continued = true;}}><p class="ggsr_button_text">CONTINUE</p></button>
                <button class="ggsr_button"><p class="ggsr_button_text">RESULTS</p></button>
            </div>
        </div>
    </div>
{/if}

{#if game}
    <div class="match_container" style:--round-count="{roundCount}">
        <div class="top_info" style="">
            <span class="match_info" style="text-align: left;">⚔️GGSR Duels</span>
            <span class="match_info" style="text-align: right; justify-content: right; gap: 0.5em;">vs
                <img
                    alt="[Avatar]"
                    src={opponentIcon}
                    style="border-radius: 100%; width: 1.6em; vertical-align: middle;"
                />{opponentName}</span>
        </div>
        <div style="height: 6em;display: flex;">
            <div style="display: inline-block; height: 100%; width: {6 + 4 * roundCount}em;">
                <div class="player_rounds" style="height: 66.67%;">
                    <div class="player_info" style="width: 3.6em;">
                        <img
                            alt="You"
                            src={userIcon}
                            style="border-radius: 100%; width: 80%;"
                        />
                    </div>
                    <ul class="rounds_list" style="width: 100%;">
                        {#each playerRounds as round, index}
                            <li class="round {round}">{playerTimes[index]}</li>
                        {/each}
                    </ul>
                </div>
                <div class="player_rounds" style="height: 33.33%;">
                    <div class="player_info" style="width: {3.6+1.3*roundCount}em; justify-content: right;">
                        <img
                            alt="Opp"
                            src={opponentIcon}
                            style="border-radius: 100%;height: 80%;"
                        />
                    </div>
                    <ul class="rounds_list">
                        {#each opponentRounds as round, index}
                            <li class="round {round}"></li>
                        {/each}
                    </ul>
                </div>
            </div>
            <div class="timer_total">
                {formatted}
            </div>
        </div>
    </div>
{/if}

<style>
    .match_container {
        position: absolute;
        display: flex;
        flex-direction: column;
        left: auto;
        border-radius: 0.75rem;
        background: var(--ds-color-purple-90);
        box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.5);
        top: 1rem;
        right: 1rem;
        z-index: 4;
    }
    .top_info {
        align-items: center;
        display: inline-flex;
        position: relative;
        height: 2.5rem;
        border-bottom: 0.0625rem solid var(--ds-color-purple-80);
    }
    .match_info {
        position: absolute;
        left: 0;
        right: 0;
        font-size: medium;
        box-sizing: border-box;
        padding: 0 1rem;
        overflow: hidden;
        font-style: italic;
        font-weight: 700;
        white-space: nowrap;
        text-overflow: ellipsis;
        display: inline-flex;
        align-items: center;
        color: var(--ds-color-white-100);
    }
    .player_rounds {
        display: flex;
        align-items: center;
    }
    .player_info {
        position: relative;
        display: flex;
        height: 100%;
        align-items: center;
        margin-left: 0.25em;
        justify-content: center;
    }
    .rounds_list {
        gap: 0.1em;
        transform: skew(-10deg, 0);
        height: 50%;
        width: 100%;
        margin-left: 0.25em;
        display: inline-flex;
    }
    .round {
        box-shadow:
            0 calc(0.625 * var(--surface-unit, 1rem))
                calc(1.25 * var(--surface-unit, 1rem)) 0 rgba(0, 0, 0, 0.15)
                inset,
            0 calc(-0.0625 * var(--surface-unit, 1rem))
                calc(0.0625 * var(--surface-unit, 1rem)) 0 rgba(0, 0, 0, 0.55),
            0 calc(0.0625 * var(--surface-unit, 1rem))
                calc(0.0625 * var(--surface-unit, 1rem)) 0
                var(--ds-color-white-10);
        border: white;
        border-width: 5px;
        inset: 0;
        display: inline-flex;
        font-variant-numeric: tabular-nums;
        align-items: center;
        font-size: 1rem;
        width: calc(100% / var(--round-count));
        justify-content: center;
        height: 100%;
        border-radius: 0.3em;
    }
    .round_missed {
        background: linear-gradient(
            180deg,
            var(--ds-color-red-50) 0%,
            var(--ds-color-red-80) 100%
        );
    }
    .round_finished {
        background: linear-gradient(
            180deg,
            var(--ds-color-green-50) 0%,
            var(--ds-color-green-80) 100%
        );
    }
    .round_current {
        background: linear-gradient(
            180deg,
            var(--ds-color-orange-50) 0%,
            var(--ds-color-yellow-80) 100%
        );
    }
    .round_upcoming {
        background: linear-gradient(
            to bottom,
            oklch(from var(--ds-color-black-100) l c h/25%) 0,
            oklch(from var(--ds-color-black-100) l c h/15%) 2rem
        );
    }
    .timer_total {
        position: relative;
        translate: none;
        width: 5em;
        align-items: center;
        display: inline-flex;
        justify-content: center;
        font-size: xx-large;
        font-variant-numeric: tabular-nums;
        text-align: center;
        font-style: italic;
        font-weight: 700;
        color: var(--ds-color-white-100);
        text-shadow:
            0 0 0.625rem var(--ds-color-brand-70),
            0 0 0.625rem var(--ds-color-brand-70);
    }
    .ggsr_button {
        background-color: var(--ds-color-black-80);
        color: var(--ds-color-white-100);
        border: none;
        border-radius: 1rem;
        cursor: pointer;
        font-weight: 700;
        line-height:1;
        width:10em;
        height:3em;
        transition: background-color 0.3s ease;
        container-type:size;
    }
    .ggsr_button_text {
        font-size:50cqh;
        line-height: 1;
    }
    .ggsr_button:hover {
        background-color: var(--ds-color-black-100);
    }
</style>
