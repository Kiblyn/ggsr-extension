<script lang="ts">
    let { rating, size } : { rating: number, size: string } = $props();
    const RANKS = ["snail", "tortoise", "crab", "human", "hare", "gazelle", "cheetah", "eagle"];
    const modules = import.meta.glob<{ default: string }>('@/assets/ranks/*.png', { eager: true });

    export const RANK_ICONS = Object.fromEntries(RANKS.map((rank) => {
        const mod = modules[`/src/assets/ranks/${rank}.png`];
        return [rank, mod?.default ?? ''];
    }))
    const divBorders = [
        "https://www.geoguessr.com/images/resize:fit:256:0/gravity:ce/plain/avatarasseticon/0a2a1fe56d68c0cea214623e89822349.webp",
        "https://www.geoguessr.com/images/resize:fit:256:0/gravity:ce/plain/avatarasseticon/80a8f967e5cff644e30158770805eeb8.webp",
        "https://www.geoguessr.com/images/resize:fit:256:0/gravity:ce/plain/avatarasseticon/73c2474d23005aca3d9b4cdd96bd81f1.webp"
    ]
    let k = $derived(Math.max(Math.floor((rating - 300) / 100), 0));
    let rankIdx = $derived(Math.min(Math.floor(k / 3), RANKS.length - 1));
    let division = $derived(Math.min(k - 3*rankIdx, 2))

    let divBorder = $derived(divBorders[division]);

</script>

<div class="ggsr_rank-badge" style:width={size} style:height={size} style:margin={`calc(${size} / -8)`} style:min-width={size} style:min-height={size}>
    <img class="ggsr_rank-img" src={RANK_ICONS[RANKS[rankIdx]!]} alt="Rank"/>
    <img class="ggsr_div-border" src={divBorder} alt="Division Border"/>
</div>

<style>
.ggsr_rank-badge {
    display:grid;
    align-items: center;
    justify-items: center;
    left: 0;
}
.ggsr_rank-img {
    grid-area: 1 / 1;
    border-radius: 50%;
    border: 1px solid #ccc;
    width: 50%;
    height: 50%;
}
.ggsr_div-border {
    grid-area: 1 / 1;
    width: 100%;
    height: 100%;
}

</style>