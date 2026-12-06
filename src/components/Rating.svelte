<script lang="ts">
    import RankBadge from "./RankBadge.svelte";

    let { rating, ratingChange } = $props();
</script>
<div class="ggsr_rating_container">
    <RankBadge rating={rating} size="8em"/>
    <div class="ggsr_rating">{rating}</div>
    <div class="ggsr_rating_change" class:ggsr_positive={ratingChange > 0} class:ggsr_negative={ratingChange < 0}>{ratingChange >= 0 ? '+' : ''}{ratingChange}</div>
</div>
<style>
    .ggsr_rating_container {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.25em;
        margin: -0.25em;
    }
    .ggsr_rating {
        font-size: 4em;
        font-weight: 700;
    }
    .ggsr_rating_change {
        font-size: 1.5em;
        font-weight: 700;
        translate: 0 -50%;
    }
    .ggsr_positive {
        color: rgb(0, 200, 0);
    }
    .ggsr_negative {
        color: rgb(255, 32, 32);
    }
</style>