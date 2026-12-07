<script lang="ts">
	import type { PlayerData } from '@/lib/message';
    import RankBadge from './RankBadge.svelte';
    let { leaderboard, onExit } : { leaderboard: PlayerData[] | null, onExit: () => void } = $props();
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

<div class="ggsr_leaderboard">
    {#if leaderboard}
        <ul class="ggsr_leaderboard-list">
            {#each leaderboard as player, i}
                <li class="ggsr_leaderboard-item">
                    {i + 1}.
                    <RankBadge rating={player.rating ?? 1200} size="3.65em"/>
                    <img src={playerIcon(player)} alt="[icon]" class="ggsr_leaderboard-icon"/>
                    <img class="ggsr_flag" src={`https://cdn.jsdelivr.net/gh/hampusborgos/country-flags@HEAD/svg/${countryCode(player)}.svg`} alt="[flag]"/>
                    {player.name}
                </li>
            {/each}
        </ul>
    {/if}
    <button class="ggsr_exit-leaderboard" onclick={onExit}>❌</button>
</div>

<style>
    .ggsr_flag {
        height: 1em;
        aspect-ratio: 1.3 / 1;
        width: auto;
        border: none;
        border-radius: 0.25em;
    }
	.ggsr_leaderboard {
		position: relative;
		padding: 0.5em;
        margin-left: 0.5em;
		border-radius: 1em;
        height: 100%;
        width: 100%;
		color: #ebebf5da;
	}
	.ggsr_leaderboard-list {
		list-style: none;
		padding: 0;
        margin-top: 1em;
        overflow: scroll;
        max-height:calc(100% - 2em);
        scrollbar-width: thin;
        overflow-x: hidden;
        overflow-y: auto;
        scrollbar-gutter: stable;
        scrollbar-color: rgba(255, 255, 255, 0.2) transparent;
    }
    .ggsr_leaderboard-list::-webkit-scrollbar {
        width: 8px;
        height: 0;
    }
    .ggsr_leaderboard-list::-webkit-scrollbar-thumb {
        background-color: rgba(255, 255, 255, 0.2);
        border-radius: 4px;
    }
	.ggsr_leaderboard-item {
		display: flex;
		align-items: center;
		gap: 0.3em;
		padding: 0.5em 0;
		border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        font-variant-numeric: tabular-nums;
	}
	.ggsr_leaderboard-icon {
		height: 2em;
		width: 2em;
		border-radius: 100%;
	}
	.ggsr_exit-leaderboard {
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

</style>
