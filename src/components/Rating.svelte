<script lang="ts">
    let { rating, ratingChange } = $props();
    let rankIcon = "https://www.geoguessr.com/images/resize:fit:192:0/gravity:ce/plain/media/sha256/bc6ce964a05d787acff538418714bc154e4aa36ff8e5d46de75e3cc96b413219.webp";
</script>
<div class="ggsr_rating_container">
    <div class="ggsr_rank_icon">
        <img src={rankIcon} alt="Rank" />
    </div>
    <div class="ggsr_rating">{rating}</div>
    <div class="ggsr_rating_change" class:ggsr_positive={ratingChange > 0} class:ggsr_negative={ratingChange < 0}>{ratingChange > 0 ? '+' : ''}{ratingChange}</div>
</div>
<style>
    .ggsr_rating_container {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.25em;
    }
    .ggsr_rank_icon {
        width: 5em;
        height: 5em;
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
    .ggsr_rank_icon img {
        width: 100%;
        height: 100%;
        object-fit: cover;
    }
</style>