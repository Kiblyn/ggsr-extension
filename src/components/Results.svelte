<script lang="ts">
    import { userStorage } from '@/lib/storage';
    import { sendMessage } from '@/lib/message';
    import type { GuessData, PlayerData } from '@/lib/message';
    import ResultsRow from './ResultsRow.svelte';

    let { gameId, results }: { gameId: string, results: HTMLElement } = $props();

    let winner = $state<string | null>(null);
    let userId = $state<string | null>(null);
    let roundCount = $state<number>(5);
    let opponentId = $state<string | null>(null);
    let guesses = $state<Record<string, GuessData[]> | null>(null);
    let playersInfo = $state<Record<string, PlayerData> | null>(null);
    let gameTokens = $state<Record<string, string> | null>(null);

    let playerRow = $state<HTMLElement | null>(null);
    let opponentRow = $state<HTMLElement | null>(null);

    let result = $derived((p: string) => winner === null ? 'DRAW' : p === winner ? 'WIN' : 'LOSE');

    onMount(async () => {
        userId = (await userStorage.read())?.id ?? null;
        if (!userId) {
            console.error('User not signed in');
            return;
        }
        const { success, msg, results: r } = await sendMessage('fetchResults', { gameId });
        if (!success || !r) {
            console.error(msg);
            return;
        }
        guesses = r.guesses;
        playersInfo = r.playersInfo;
        opponentId = Object.keys(r.guesses).find(id => id !== userId) ?? null;
        winner = r.winner;
        roundCount = r.roundCount ?? 5;
        gameTokens = r.gameTokens;
        const observer = new MutationObserver(updateResultsRows);
        observer.observe(document.body, { childList: true, subtree: true });
    });

    const updateResultsRows = (_mutationList: MutationRecord[], observer: MutationObserver) => {
        results?.querySelectorAll<HTMLElement>('[class^=_row_]').forEach(row => {
            if (row.hasAttribute('results')) return;
            const userLink = row.querySelector<HTMLElement>('[class^=_userLink_] a');
            const id = userLink?.getAttribute('href')?.split('/').pop();
            if (!id) return;
            if (id === 'profile') {
                playerRow = row;
                row.style.display = 'grid';
                row.setAttribute('results', 'player');
            }
            else row.style.display = 'none';
        });
        if (playerRow && !opponentRow) {
            opponentRow = playerRow.cloneNode(true) as HTMLElement;
            opponentRow.setAttribute('results', 'opponent');
            opponentRow.classList.forEach(c => {
                if (c.startsWith('_selected_')) opponentRow?.classList.remove(c);
            });
            if (winner === userId) {
                playerRow.after(opponentRow);
            } else {
                playerRow.before(opponentRow);
            }
            observer.disconnect();
        }
    };

</script>

{#if results}
    <div class="ggsr-results" {@attach (el) => { el.replaceChildren(results); }}></div>
    {#if opponentId && opponentRow}
        <ResultsRow
            playerInfo={playersInfo?.[opponentId]}
            guesses={guesses?.[opponentId]}
            roundCount={roundCount}
            target={opponentRow}
            gameToken={gameTokens?.[opponentId]}
            result={result(opponentId)}
        />
    {/if}
    {#if userId && playerRow}
        <ResultsRow
            playerInfo={playersInfo?.[userId]}
            guesses={guesses?.[userId]}
            roundCount={roundCount}
            target={playerRow}
            gameToken={gameTokens?.[userId]}
            result={result(userId)}
        />
    {/if}
    <style>
        [results="player"] {
            background-color: rgba(60, 120, 220, 0.25);
        }
        [results="opponent"] {
            background-color: rgba(220, 60, 60, 0.25);
        }
    </style>
{/if}

<style>
</style>