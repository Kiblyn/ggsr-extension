<script lang="ts">
    import Menu from "./Menu.svelte";
    import ggsrIcon  from "@/assets/ggsr_logo.svg"
    let menuActive = $state(false);

    let menuEl = $state<HTMLElement>();

    function onPointerDown(e: PointerEvent) {
        if (menuActive && menuEl && !e.composedPath().includes(menuEl)) {
            menuActive = false;
        }
    }
</script>

<button onclick={() => menuActive = true} class="logo-ggsr">
    <img alt="" src={ggsrIcon} style="width: 100%; height: 100%"/>
</button>

<svelte:window onpointerdowncapture={onPointerDown} onkeydowncapture={(e) => { if (e.key === "Escape") menuActive = false;}}/>

{#if menuActive}
<div class="ggsr_menu_overlay">
    <div class="ggsr_menu_container" bind:this={menuEl}>
        <Menu/>
    </div>
</div>
{/if}

<style>
    .ggsr_menu_overlay {
        position: absolute;
        top: 0;
        left: 0;
        width: 100dvw;
        height: 100dvh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: rgba(0, 0, 0, 0.5);
        z-index: 10000;
    }
    .ggsr_menu_container {
        position: relative;
        width:24em;
        height:32em;
    }
	.logo-ggsr {
        width: 3em;
        height: 3em;
        cursor: pointer;
		line-height: 0.88;
		display: flex;
		align-items: center;
		user-select: none;
        justify-content: center;
        margin-right: 15px;
        transition: opacity 0.3s ease;
        opacity: 0.95;
        color: white;
	}
    .logo-ggsr:hover {
        opacity: 1;
        background: rgba(106, 39, 130, 0.25);
        border-radius: 50%;
        box-shadow: 0 0 15px rgba(106, 39, 130, 0.49);
    }
</style>