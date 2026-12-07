<script lang="ts">
    import type { GuessData, PlayerData } from '@/lib/message';

    const { playerInfo, guesses, target, roundCount, gameToken, result }:
    { playerInfo?: PlayerData, guesses?: GuessData[], target?: HTMLElement, roundCount: number, gameToken?: string, result?: string } = $props();
    const totalTime = $derived(guesses?.reduce((acc, guess) => acc + guess.time, 0) ?? 0);
    const totalScore = $derived(guesses?.reduce((acc, guess) => acc + guess.score, 0) ?? 0);
    const guessesMissing = $derived(roundCount - (guesses?.length ?? 0));
    const missed = $derived(guesses?.filter(guess => guess.score < 5000 ).length ?? 0);

    let userIcon = $derived(
        playerInfo?.icon
            ? `https://www.geoguessr.com/images/resize:fit:64:0/gravity:ce/plain/${playerInfo?.icon}`
            : "",
    );
    let countryCode = $derived(playerInfo?.country?.toLowerCase() === 'zz' ? 'aq' : playerInfo?.country?.toLowerCase());
    let minutes = $derived((time: number) => Math.floor(time / 60));
    let seconds = $derived((time: number) => (Math.floor((time % 60) * 10) / 10).toFixed(1).padStart(4, '0'));
    let formattedTime = $derived((time: number) => time >= 60 ? `${minutes(time)}:${seconds(time)}` : `${seconds(time)}`);
</script>

{#if playerInfo && guesses && target}
    <div class="ggsr-results-row" {@attach (el) => { target.replaceChildren(el); target.style.display = 'flex';}} style="--round-count: {roundCount};">
        <div class="ggsr-player">
            <div class="ggsr-player-result">{result}</div>
            <div class="ggsr-player-info">
                <img src={userIcon} alt="[pfp]"  class="ggsr-player-icon"/>
                <img class="ggsr_flag" src={`https://cdn.jsdelivr.net/gh/hampusborgos/country-flags@HEAD/svg/${countryCode}.svg`} alt="[flag]"/>
                <span>{playerInfo.name.toUpperCase()}</span>
            </div>
        </div>
        {#each guesses as guess}
        <div class="ggsr-guess">
            {#if guess.score < 5000}
                <p class="ggsr-miss">MISS</p>
            {:else}
                <p class="ggsr-5k">5K</p>
            {/if}
            <p class="ggsr-time">{formattedTime(guess.time)}</p>
        </div>
        {/each}
        {#if guessesMissing > 0}
            {#each Array(guessesMissing) as _}
            <div class="ggsr-guess">
                <p>-</p>
            </div>
            {/each}
        {/if}
        <div class="ggsr-total">
            {#if totalScore === 5000 * roundCount}
                <p>{formattedTime(totalTime)}</p>
            {:else}
                <p>{missed ? 'FAIL' : 'DNF'}</p>
            {/if}
            <div class="ggsr-replay">
                <a href={`/game/${gameToken}/replay`}>
                    <img draggable="false" alt="" width="20" height="20" loading="lazy" decoding="async" src="https://www.geoguessr.com/static/_start/replay-BNdAyD3E.svg">
                </a>
            </div>
        </div>
    </div>
{/if}

<style>
    .ggsr-player-icon {
        box-sizing: border-box;
        width: 2.25em;
        height: 2.25em;
        flex-shrink: 0;
        border-radius: 100%;
        overflow: hidden;
        border: .1875rem solid #fff;
        margin-right: 0.5rem;
    }
    .ggsr_flag {
        height: 1em;
        aspect-ratio: 1.3 / 1;
        width: auto;
        border: none;
        border-radius: 0.25em;
    }
    .ggsr-results-row {
        display: grid;
        width: 100%;
        grid-template-columns: 18rem repeat(calc(var(--round-count) + 1), 1fr);
        text-align: left;
        align-items: center;
        font-style: italic;
        font-weight: bold;
        font-size: 0.75rem;

    }
    .ggsr-miss {
        justify-content: center;
        color: red;
        text-shadow: 0 0 2px black;
    }
    .ggsr-5k {
        justify-content: center;
        color: #ffe043;
        text-shadow: 0 0 2px black;
    }
    .ggsr-total {
        font-size: 1.5rem;
        width: 100%;
        letter-spacing: 0.05em;
        display: inline-flex;
        flex-direction: row;
    }
    .ggsr-player-result {
        width: 3rem;
        display: flex;
        align-items: center;
        margin: 0 1rem;
    }
    .ggsr-player {
        display: flex;
    }
    .ggsr-replay {
        width: 100%;
        display: inline-flex;
        justify-content: flex-end;
        padding: 0 1rem;
    }
    .ggsr-player-info {
        min-width: 0;
        padding: 0 .5rem;
        display: inline-flex;
        align-items: center;
        gap: 0.4em;
    }
    .ggsr-guess {
        letter-spacing: 0.025em;
        font-size: 1rem;
        display: inline-flex;
        flex-direction: column;
        box-sizing: border-box;
        width: 100%;
    }
</style>