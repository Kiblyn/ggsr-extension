<script lang="ts">
    import ggsrIcon  from "@/assets/ggsr_logo.svg"
    let { size, textSize } = $props(); 
</script>
<div class="logo">
    <div class="logo-ggsr" style="width: {size}; height: auto;">
        <img alt="" src={ggsrIcon} style="width: 100%; height: 100%"/>
    </div>
    <div class="logo-duels" style="font-size: {textSize};">DUELS</div>
</div>
<style>
	.logo-duels {
		font-weight: bold;
		margin-left: 0.2em;
		font-style: italic;
		letter-spacing: 0.05em;
		-webkit-text-stroke: .25em #4a23999d;
		paint-order: stroke fill;
        text-shadow: .2em .25em .25em #4a23999d,
                     0 1px 0 rgba(24, 24, 77, 0.941);
	}
	.logo {
		margin: 0.5em;
		line-height: 0.9;
		text-align: center;
		display: flex;
		align-items: center;
		user-select: none;
	}
</style>    