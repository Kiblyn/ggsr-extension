<script lang="ts">
    import { readGame } from "@/lib/storage";
    import type { GameJSON } from "@/lib/game";
    import { sendMessage } from '@/lib/message';
    let { seedToken }: { seedToken: string } = $props();
    const START_DELAY = 0.5;
    
    let game = $state<GameJSON | null>(null);
    
    onMount(async () => {
        game = await readGame(seedToken);
    });

    let now =  $state((performance.timeOrigin + performance.now()) / 1000);
    let startTime = $derived(game?.startTime);
    let remaining = $derived(startTime ? Math.max(0, startTime - now - START_DELAY) : null);
    let expired = $state(false);

    $effect(() => {
        const interval = setInterval(() => {
            now = (performance.timeOrigin + performance.now()) / 1000;
        }, 20);
        return () => clearInterval(interval);
    });

    $effect(() => {
        if (!expired && remaining === 0) {
            expired = true;
            sendMessage('timerEnded', seedToken);
        }
    });

    let opponentInfo = $derived(game?.opponentInfo ?? undefined);
    let opponentName = $derived(opponentInfo?.name ?? "");
    let opponentIcon = $derived(
        opponentInfo?.icon
            ? `https://www.geoguessr.com/images/resize:fit:64:0/gravity:ce/plain/${opponentInfo?.icon}`
            : "",
    );
</script>

{#if remaining !== null}
<div class="ggsr_start_screen">
    <div class="ggsr_start_header">
        <div class="ggsr_title">GGSR DUELS</div>
        <div class="ggsr_opponent-info">
            Your opponent is <img class="opponent-icon" src="{opponentIcon}" alt=""/>{opponentName}
        </div>
    </div>
    <div class="ggsr_timer">
        {expired ? 'GO' : Math.ceil(remaining)}
    </div>
</div>
{/if}

<style>
.ggsr_start_header {
    display: flex;
    top: 2em;
    justify-content: center;
    align-items: center;
    flex-direction: column;
    position:absolute;
}
.ggsr_title {
    font-size: 8em;
    font-weight:800;
    text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
}
.ggsr_timer {
    font-size: 10em;
    text-align: center;
}
.opponent-icon {
    width: 2em;
    height: 2em;
    vertical-align: middle;
    border-radius: 100%;
    margin-right: 0.2em;
    margin-left: 0.5em;
}
.ggsr_start_screen {
    position: absolute;
    z-index: 100;
    background: linear-gradient( 180deg, var(--ds-color-purple-100) 0%, var(--ds-color-black-100) 100% );
    width: 100%;
    height: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    flex-direction: column;
}
</style>