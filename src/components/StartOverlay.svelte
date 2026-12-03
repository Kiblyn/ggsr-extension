<script lang="ts">
    let { opponentIcon, opponentName, countDown } = $props();
</script>
<div class="ggsr_start_screen">
    <div class="ggsr_start_header">
        <div class="ggsr_title">GGSR DUELS</div>
        <div class="ggsr_opponent-info">
            Your opponent is <img class="opponent-icon" src="{opponentIcon}" alt=""/>{opponentName}
        </div>
    </div>
    <div class="ggsr_timer">
        {countDown === 0 ? 'GOOD LUCK!' : countDown ?? ''}
    </div>
</div>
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
        font-size: 10em;
        font-weight:800;
        text-shadow: 2px 2px 4px rgba(0, 0, 0, 0.5);
    }
    .ggsr_timer {
        font-size: 10em;
        font-weight: 600;
        text-align: center;
    }
    .ggsr_opponent-info {
        font-size: 2em;
        text-align: center;
        margin-top: 1em;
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