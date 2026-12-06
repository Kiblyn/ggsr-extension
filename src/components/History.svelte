<script lang="ts">
    import RankBadge from './RankBadge.svelte';
    import type { GameSummary, PlayerData } from '@/lib/message';
    let { history, onExit } : { history: GameSummary[] | null, onExit: () => void } = $props();
    let playerIcon = $derived((player: PlayerData) =>
        player?.icon
            ? `https://www.geoguessr.com/images/resize:fit:64:0/gravity:ce/plain/${player?.icon}`
            : "",
    );

    let countryCode = $derived((player: PlayerData) =>
        player?.country?.toLowerCase() === 'zz' ? 'aq' : player?.country?.toLowerCase()
    );

    function onKeyDown(e: KeyboardEvent) {
        if (e.key === "Escape") {
            e.preventDefault();
            onExit();
            e.stopPropagation();
        }
    }

</script>

<svelte:window onkeydowncapture={onKeyDown}/>

<div class="ggsr_history">
    {#if history}
        <ul class="ggsr_history-list">
            {#each history as game, i}
                <li class="ggsr_history-item {game.winner === null ? 'ggsr_draw' : game.winner === game.opponentInfo.id ? 'ggsr_loss' : 'ggsr_win'}">
                    <div class="ggsr_history-result">{game.winner === null ? "DRAW" : game.winner === game.opponentInfo.id ? "LOSS" : "WIN"}</div>
                    VS 
                    <RankBadge rating={game.opponentInfo.rating ?? 1200} size="3.65em"/>
                    <img src={playerIcon(game.opponentInfo)} alt="[icon]" class="ggsr_history-icon"/>
                    <p>{game.opponentInfo.name}</p>
                    <a href={`https://www.geoguessr.com/results/${game.seedToken}?ggsr-duels&gameId=${game.gameId}`} target="_blank" rel="noopener noreferrer">🔗</a>
                </li>
            {/each}
        </ul>
    {/if}
    <button class="ggsr_exit-history" onclick={onExit}>❌</button>
</div>

<style>
    .ggsr_draw {
        background: linear-gradient(to top, rgba(255, 255, 0, 0.125), transparent);
    }
    .ggsr_loss {
        background: linear-gradient(to top, rgba(255, 0, 0, 0.125), transparent);
    }
    .ggsr_win {
        background: linear-gradient(to top, rgba(0, 255, 0, 0.125), transparent);
    }
	.ggsr_history {
		position: relative;
		padding: 0.5em;
		border-radius: 1em;
        height: 100%;
        width: 100%;
		color: #ebebf5da;
	}
	.ggsr_history-list {
		list-style: none;
		padding: 0;
        margin-top: 1em;
        overflow: scroll;
        height: 100%;
        max-height:calc(100% - 2em);
        scrollbar-width: thin;
        overflow-x: hidden;
        overflow-y: auto;
        scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
    }
    .ggsr_history-list::-webkit-scrollbar {
        width: 0.5em;
        height: 0;
    }
    .ggsr_history-list::-webkit-scrollbar-thumb {
        background-color: rgba(255, 255, 255, 0.2);
        border-radius: 4px;
    }
	.ggsr_history-item {
		display: flex;
		align-items: center;
        justify-content: left;
		gap: 0.3em;
		padding: 0.5em;
        padding-bottom: 0em;
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        font-variant-numeric: tabular-nums;
        border-radius: 1em;
	}
    .ggsr_history-item p {
        width: calc(100% - 2em);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .ggsr_history-item a {
        width: 2em;
        display: flex;
        justify-content: flex-end;
    }
	.ggsr_history-icon {
		height: 2em;
		width: 2em;
		border-radius: 100%;
	}
	.ggsr_exit-history {
		position: absolute;
		background: none;
		padding: 0;
		top: 0.5em;
		right: 0.5em;
		background: none;
		border: none;
		color: #ebebf5da;
		font-size: 1.125em;
		cursor: pointer;
	}

    .ggsr_history-result {
        min-width: 3em;
    }
</style>
