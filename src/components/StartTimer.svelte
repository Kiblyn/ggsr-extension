<script lang="ts">
    import { sendMessage } from '@/lib/message';
    let { startTime, seedToken }: { startTime: number, seedToken: string } = $props();
    const START_DELAY = 1;
    let now =  $state((performance.timeOrigin + performance.now()) / 1000);
    let remaining = $derived(startTime - now - START_DELAY);
    let expired = $derived(remaining <= 0);

    $effect(() => {
        const interval = setInterval(() => {
            now = (performance.timeOrigin + performance.now()) / 1000;
        }, 20);
        return () => clearInterval(interval);
    });

    $effect(() => {
        if (expired) {
            sendMessage('timerEnded', seedToken);
        }
    });
</script>

<div class="timer">
    {expired ? 'GO' : Math.ceil(remaining)}
</div>

<style>
.timer {
    font-size: 10em;
}
</style>