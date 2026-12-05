<script lang="ts">
    import "flag-icons/css/flag-icons.min.css";
    import RankBadge from "./RankBadge.svelte";
    import type { PlayerData } from "@/lib/message"
    let { opponentInfo, countDown, mapName }: { opponentInfo?: PlayerData; countDown: number | null; mapName?: string } = $props();
    let opponentIcon = $derived(
        opponentInfo?.icon
            ? `https://www.geoguessr.com/images/resize:fit:64:0/gravity:ce/plain/${opponentInfo?.icon}`
            : "",
    );

    let activeSeeds = $state([true, true, true]);
</script>
<div class="ggsr_start_screen">
    <div class="ggsr_start_header">
        <div class="ggsr_title">GGSR DUELS</div>
        <div class="ggsr_game-info">
            <div class="ggsr_opponent-info">
                VS<RankBadge rating={opponentInfo?.rating ?? 1000} size="4em"/><img class="ggsr_opponent-icon" src="{opponentIcon}" alt=""/>{opponentInfo?.name}
            </div>
            <div class="ggsr_map-info">
                {mapName}
            </div>
        </div>
    </div>
    <div class="ggsr_timer {countDown === 0 ? "ggsr_timer_over" : "ggsr_timer_active"}">
        {countDown === 0 ? 'GOOD LUCK!' : countDown ?? ''}
    </div>
    <!-- <div class="ggsr_ban_seed">BAN A SEED</div>
    <div class="ggsr_seeds">
        <div class="ggsr_seed_container">
            <div class="ggsr_opponent-icon-container"><img class="ggsr_opponent-icon" src="{opponentIcon}" alt=""/></div>
            <button title="Seed 1" class="ggsr_seed {activeSeeds[0] ? 'ggsr_active' : 'ggsr_banned'}" onclick={() => activeSeeds[0] = false}>
                <span class="fi fi-fr"></span>
                <span class="fi fi-de"></span>
                <span class="fi fi-id"></span>
                <span class="fi fi-dk"></span>
                <span class="fi fi-mx"></span>
            </button>
        </div>
        <button title="Seed 2" class="ggsr_seed {activeSeeds[1] ? 'ggsr_active' : 'ggsr_banned'}" onclick={() => activeSeeds[1] = false}>
            <span class="fi fi-fr"></span>
            <span class="fi fi-cr"></span>
            <span class="fi fi-id"></span>
            <span class="fi fi-pa"></span>
            <span class="fi fi-mx"></span>
        </button>
        <button title="Seed 3" class="ggsr_seed {activeSeeds[2] ? 'ggsr_active' : 'ggsr_banned'}" onclick={() => activeSeeds[2] = false}>
            <span class="fi fi-bd"></span>
            <span class="fi fi-de"></span>
            <span class="fi fi-in"></span>
            <span class="fi fi-ee"></span>
            <span class="fi fi-mx"></span>
        </button>
    </div> -->
</div>
<style>
    /* .ggsr_seed_container {
        display: inline-flex;
        align-items: center;
    }
    .ggsr_seed_container img {
        height: calc(100% - 3em);
        width: auto;
        translate: -150% 0.5em;
        transition: transform 0.6s ease, translate 0.6s ease;
    }
    .ggsr_opponent-icon-container {
        width: 0;
        height: 100%;
    }
    .ggsr_seeds {
        height: 20em;
        align-items: center;
        justify-content: center;
        flex-direction: column;
        width: 20em;
        display: flex;
    }
    .ggsr_ban_seed {
        font-size: 2em;
        font-weight: 600;
        text-align: center;
    }
    .ggsr_banned {
        pointer-events: none;
        opacity: 0.5;
        border: 2px solid rgba(0, 0, 0, 0.5);
        background-color: rgba(0, 0, 0, 0.193);
        box-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
    }
    .ggsr_active {
        border: 2px solid rgba(151, 205, 251, 0.5);
        background-color: rgba(176, 218, 252, 0.101);
    }
    .ggsr_seed {
        display: flex;
        justify-content: center;
        width: fit-content;
        gap: 0.5em;
        padding: 0.5em 1em;
        height: 4em;
        margin-bottom: 2em;
        border-radius: 0.5em;
        transition: height 0.6s ease, gap 0.6s ease, background-color 0.6s ease, border 0.6s ease, box-shadow 0.6s ease;
    }
    .ggsr_seed:hover {
        height:5em;
        gap: 0.75em;
        border: 2px solid rgba(251, 94, 94, 0.5);
        background-color: rgba(251, 94, 94, 0.193);
        box-shadow: 0 0 10px rgba(251, 94, 94, 0.5);
    }
    .ggsr_seed span {
        border-radius: 0.5em;
        height: 100%;
        width: auto;
        aspect-ratio: 1.3 / 1;
    } */
    .ggsr_game-info {
        width:100%;
        display: inline-flex;
        align-items: center;
        justify-content: space-between;
        padding: 0 2em;
        font-size: 1.25em;
        text-align: center;
        margin-top: 0.25em;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
    }
    .ggsr_start_header {
        display: flex;
        top: 3em;
        justify-content: center;
        align-items: center;
        flex-direction: column;
        position:absolute;
    }
    .ggsr_title {
        font-size: 8em;
        font-weight:800;
        line-height: 1.1;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
    }
    .ggsr_timer {
        font-weight: 600;
        text-align: center;
    }
    .ggsr_timer_active {
        font-size: 10em;
    }
    .ggsr_timer_over {
        font-size: 7.5em;
    }
    .ggsr_opponent-info {
        max-width: 50%;
        display: inline-flex;
        align-items: center;
    }
    .ggsr_map-info {
        max-width: 40%;
    }
    .ggsr_opponent-icon {
        width: 2em;
        height: 2em;
        vertical-align: middle;
        border-radius: 100%;
        margin-right: 0.2em;
    }
    .ggsr_start_screen {
        position: absolute;
        z-index: 100;
        background: linear-gradient( 0deg, var(--ds-color-blue-80) 0%, var(--ds-color-purple-90) 100% );
        width: 100%;
        height: 100%;
        display: flex;
        justify-content: center;
        align-items: center;
        flex-direction: column;
    }
</style>