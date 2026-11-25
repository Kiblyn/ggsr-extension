<script lang="ts">
    import Menu from "./Menu.svelte";
    let menuActive = $state(false);

    let menuEl = $state<HTMLElement>();

    function onPointerDown(e: PointerEvent) {
        if (menuActive && menuEl && !e.composedPath().includes(menuEl)) {
            menuActive = false;
        }
    }
</script>

<button onclick={() => menuActive = true} class="logo-ggsr">
    GG<br>SR
</button>

<svelte:window onpointerdowncapture={onPointerDown}/>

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
        width:18em;
        height:32em;
    }
	.logo-ggsr {
        cursor: pointer;
		line-height: 0.88;
		text-align: center;
		display: flex;
		align-items: center;
		font-size: 1.25em;
		user-select: none;
		font-weight: 900;
        justify-content: center;
        margin-right: 15px;
		-webkit-text-stroke: .25em red;
		paint-order: stroke fill;
        transition: opacity 0.3s ease;
        opacity: 0.95;
        color: white;
	}
    .logo-ggsr:hover {
        opacity: 1;
        box-shadow: 0 0 15px rgba(106, 39, 130, 0.49);
    }
</style>