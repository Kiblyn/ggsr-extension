<script lang="ts">
    import { onMount } from "svelte";
    import { subscribeGame, subscribeGuesses, readUser } from "@/lib/storage";
    import type { GameJSON, GuessesJSON } from "@/lib/game";
    import type { UserJSON } from "@/lib/user";

    let { seedToken } = $props();

    let userInfo = $state<UserJSON | null>(null);
    let game = $state<GameJSON | null>(null);
    let guesses = $state<GuessesJSON | null>(null);
    let startTime = $derived(game?.startTime ?? undefined);

    let lastGuessTime = $derived(guesses?.lastGuessTime ?? undefined);
    let timer = $derived(startTime && lastGuessTime ? lastGuessTime - startTime : 0);
    let minutes = $derived(Math.floor(timer / 60));
    let seconds = $derived((timer % 60).toFixed(0));
    let formatted = $derived(`${minutes} MIN, ${seconds} SEC`);


    let finished = $derived(game?.status === "finished");
    let victory = $derived(finished && game?.winner === userInfo?.id);
    let message = $derived(
        !finished
            ? null
            : victory
              ? "VICTORY"
              : "DEFEAT",
    );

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
        console.log("[EndScreen]", { seedToken, status: game?.status, game });
    });
</script>

{#if finished}
    <div class ="ggsr_results_container">
        <div class="ggsr_result_label ggsr_{victory ? 'victory' : 'defeat'}_label">{message}</div>
        <hr class="ggsr_result_divider" />
        <p class="ggsr_result_time">{formatted}</p>
    </div>
{/if}

<style>
    .ggsr_victory_label {
        text-shadow:
            0 0.25rem 0 var(--ds-color-turquoise-80),
            0.125rem 0.125rem 0.5rem var(--ds-color-green-50),
            0 -0.25rem 0.5rem var(--ds-color-turquoise-50),
            -0.25rem 0.5rem 0.5rem var(--ds-color-blue-50),
            0 0.375rem 2rem var(--ds-color-green-50),
            0 0 0 var(--ds-color-green-50),
            0 0 1.5rem var(--ds-color-green-50),
            0.25rem 0.25rem 1rem var(--ds-color-blue-50);
    }
    .ggsr_defeat_label {
        text-shadow:
            0 0.25rem 0 var(--ds-color-red-80),
            0.125rem 0.125rem 0.5rem var(--ds-color-red-50),
            0 -0.25rem 0.5rem var(--ds-color-orange-50),
            -0.25rem 0.5rem 0.5rem var(--ds-color-yellow-50),
            0 0.375rem 2rem var(--ds-color-red-50),
            0 0 0 var(--ds-color-red-50),
            0 0 1.5rem var(--ds-color-red-50),
            0.25rem 0.25rem 1rem var(--ds-color-yellow-50);
    }
    .ggsr_result_label {
        font-size: 8em;
        font-weight: 700;
        font-style: italic;
    }
    .ggsr_result_divider {
        margin-top: 1rem;
        height: 0.0625rem;
        width: 12rem;
        border-radius: 1rem;
        border: none;
        background: linear-gradient(
            45deg,
            transparent 0,
            var(--ds-color-white-60) 50%,
            transparent 100%
        );
    }
    .ggsr_result_time {
        font-size: 2em;
        font-weight: 600;
        font-style: italic;
        font-variant: tabular-nums;
    }
    .ggsr_results_container {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
    }
</style>
