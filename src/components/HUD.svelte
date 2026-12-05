<script lang="ts">
    import { animateGuess } from "@/lib/animateGuess";
    import Logo from "./Logo.svelte";

    let {
        roundCount,
        playerRounds,
        playerTimes,
        opponentRounds,
        opponentCurrentRound,
        userIcon,
        opponentIcon,
        opponentName,
        finalTimer,
    }: {
        roundCount: number;
        playerRounds: string[];
        playerTimes: string[];
        opponentRounds: string[];
        opponentCurrentRound: number;
        userIcon: string;
        opponentIcon: string;
        opponentName: string;
        finalTimer: string;
    } = $props();
</script>
<div class="ggsr_match_container" style:--round-count={roundCount}>
    <div class="ggsr_top_info">
        <div class="ggsr_logo_container">
            <Logo size="1.6em" textSize="1.35em"/>
        </div>
        <span
            class="ggsr_match_info"
            style="text-align: right; justify-content: right; gap: 0.5em;"
            >VS
            <img
                alt="[]"
                src={opponentIcon}
                style="border-radius: 100%; width: 1.6em; vertical-align: middle;"
            />{opponentName}</span
        >
    </div>
    <div class="ggsr_rounds_container">
        <div style="display: inline-block; width: {6 + 4 * roundCount}em;">
            <div class="ggsr_player_rounds" style="height: 3.2em;">
                <div class="ggsr_player_info" style="width: 3.5em;">
                    <img
                        alt="You"
                        src={userIcon}
                        style="border-radius: 100%; width: 2.5em;"
                    />
                </div>
                <ul class="ggsr_rounds_list" style="width: 100%;">
                    {#each playerRounds as round, index (index)}
                        <li class="ggsr_round" data-status={round}>
                            {playerTimes[index]}
                        </li>
                    {/each}
                </ul>
            </div>
            <div
                class="ggsr_player_rounds ggsr_opponent_rounds"
                use:animateGuess={opponentCurrentRound}
            >
                <div class="ggsr_player_info ggsr_opponent_info">
                    <img
                        class="ggsr_opponent_icon"
                        alt="Opp"
                        src={opponentIcon}
                    />
                </div>
                <ul class="ggsr_rounds_list">
                    {#each opponentRounds as round, index (index)}
                        <li
                            class="ggsr_round ggsr_opponent_round"
                            data-status={round}
                        ></li>
                    {/each}
                </ul>
            </div>
        </div>
        <div class="ggsr_timer_total">
            {finalTimer}
        </div>
    </div>
</div>
<style>
    .ggsr_logo_container {
        margin-left: .3rem;
    }
    .ggsr_match_container {
        position: absolute;
        display: flex;
        flex-direction: column;
        left: auto;
        border-radius: 0.75rem;
        background: var(--ds-color-purple-90);
        box-shadow: 0 4px 8px 0 rgba(0, 0, 0, 0.5);
        top: 1rem;
        right: 1rem;
        z-index: 2000;
        pointer-events: none;
    }
    .ggsr_rounds_container {
        display: flex;
        height: fit-content;
        padding: 0.8em;
        padding-right: 0;
    }
    .ggsr_top_info {
        align-items: center;
        display: inline-flex;
        position: relative;
        height: 2.5rem;
        border-bottom: 0.0625rem solid var(--ds-color-purple-80);
    }
    .ggsr_match_info {
        position: absolute;
        right: 0;
        font-size: medium;
        box-sizing: border-box;
        padding: 0 1rem;
        overflow: hidden;
        font-style: italic;
        font-weight: 700;
        white-space: nowrap;
        text-overflow: ellipsis;
        max-width: 50%;
        display: inline-flex;
        align-items: center;
        color: var(--ds-color-white-100);
    }
    .ggsr_player_rounds {
        display: flex;
        align-items: center;
    }
    .ggsr_player_info {
        position: relative;
        display: flex;
        height: 100%;
        align-items: center;
        margin-left: 0.25em;
        justify-content: center;
    }
    .ggsr_rounds_list {
        gap: 0.1em;
        transform: skew(-10deg, 0);
        height: 100%;
        width: 100%;
        padding: 0.5em 0;
        margin-left: 0.25em;
        display: inline-flex;
    }
    .ggsr_round {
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
        text-shadow:
            1px 2px 2px #4a23999d,
            0 1px 0 rgba(24, 24, 77, 0.941);
    }
    .ggsr_round[data-status="current"] {
        background-color: var(--ds-color-yellow-50);
    }
    .ggsr_round[data-status="finished"] {
        background-color: var(--ds-color-green-70);
    }
    .ggsr_round[data-status="missed"] {
        background-color: var(--ds-color-red-70);
    }
    .ggsr_round[data-status="upcoming"] {
        background-color: linear-gradient(
            to bottom,
            oklch(from var(--ds-color-black-100) l c h/25%) 0,
            oklch(from var(--ds-color-black-100) l c h/15%) 2rem
        );
    }
    .ggsr_timer_total {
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
    .ggsr_opponent_icon {
        border-radius: 100%;
        width: 1.5em;
    }
    .ggsr_opponent_info {
        width: 5em;
        justify-content: right;
        transition: all 0.5s ease;
    }
    .ggsr_opponent_rounds {
        height: 2em;
    }
</style>