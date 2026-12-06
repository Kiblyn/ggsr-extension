 <script lang="ts">
    import Rating from "./Rating.svelte";
    let { result, message, info, oncontinue, rating, ratingChange, skipToResults } = $props();
</script>

<svelte:window onkeydowncapture={(e) => {e.preventDefault(); e.stopPropagation();}}/>

<div class="ggsr_end_overlay">
    <div class="ggsr_end_overlay_background ggsr_end_overlay_{result}_background"></div>
    <div class="ggsr_end_overlay_content">
        <div class="ggsr_end_overlay_message">
            <p class="ggsr_end_overlay_message_main">{message}</p>
            <p class="ggsr_end_overlay_message_info">{info}</p>
        </div>
        <div class="ggsr_end_overlay_rating_container">
            <Rating rating={rating} ratingChange={ratingChange} />
        </div>
        <div class="ggsr_end_overlay_buttons">
            <button
                class="ggsr_button"
                onclick={oncontinue}><p class="ggsr_button_text">CONTINUE</p></button
            >
            <button class="ggsr_button" onclick={skipToResults}>
                <p class="ggsr_button_text">RESULTS</p>
            </button>
        </div>
    </div>
</div>

<style>
    .ggsr_end_overlay_rating_container {
        width:fit-content;
        height: fit-content;
        padding: 0.5em 1em;
        display: flex;
        align-items: center;
        justify-content: center;
        background-color: rgba(0, 0, 0, 0.3);
        margin-bottom: 5em;
        border-radius: 1em;
    }
    .ggsr_end_overlay_background {
        width: 100%;
        height: 100%;
        position: absolute;
        opacity: 0.9;
        z-index: -1;
    }
    .ggsr_button {
        background-color: var(--ds-color-black-80);
        color: var(--ds-color-white-100);
        border: none;
        border-radius: 1rem;
        cursor: pointer;
        font-weight: 700;
        line-height: 1;
        width: 10em;
        height: 3em;
        transition: background-color 0.3s ease;
        container-type: size;
    }
    .ggsr_button_text {
        font-size: 50cqh;
        line-height: 1;
    }
    .ggsr_button:hover {
        background-color: var(--ds-color-black-100);
    }
    .ggsr_end_overlay {
        z-index: 10000;
        display: flex;
        position: absolute;
        align-items: center;
        justify-content: center;
        height: 100%;
        opacity: 1;
        width: 100%;
        user-select: none;
    }
    .ggsr_end_overlay_win_background {
        background: linear-gradient(
            30deg,
            var(--ds-color-green-80),
            var(--ds-color-purple-100)
        );
    }
    .ggsr_end_overlay_lose_background {
        background: linear-gradient(
            30deg,
            var(--ds-color-red-80),
            var(--ds-color-purple-100)
        );
    }
    .ggsr_end_overlay_draw_background {
        background: linear-gradient(
            30deg,
            var(--ds-color-yellow-80),
            var(--ds-color-purple-100)
        );
    }
    .ggsr_end_overlay_content {
        width: 100%;
        height: 75%;
        position: absolute;
        align-items: center;
        display: flex;
        justify-content: center;
        flex-direction: column;
        text-shadow: 0 0 10px rgba(0, 0, 0, 0.5);
    }
    .ggsr_end_overlay_message {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        justify-content: center;
        align-items: center;
        container-type: size;
    }
    .ggsr_end_overlay_message_main {
        font-size: 50cqh;
        line-height: 1;
        font-weight: 700;
        user-select: none;
    }
    .ggsr_end_overlay_message_info {
        font-size: 10cqh;
        line-height: 1;
        font-weight: 700;
    }
    .ggsr_end_overlay_buttons {
        width: 100%;
        height: 20%;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 8em;
    }
</style>