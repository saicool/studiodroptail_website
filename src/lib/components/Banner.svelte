<script lang="ts" module>
	// When the text started moving. Every page has its own banner, and they share this so the text
	// runs on from page to page instead of jumping back to its start.
	let started: CSSNumberish | null = null;
</script>

<script lang="ts">
	import { onMount } from 'svelte';

	let track: HTMLDivElement;
	onMount(() => {
		const [moving] = track.getAnimations?.() ?? [];
		if (!moving) return;
		if (started !== null) moving.startTime = started;
		return () => (started = moving.startTime);
	});

	// Top banner strip (Figma): scrolling blue text bar, always shown on every page.
	const banner = 'Rugs, art & objects made by hand\u00a0\u00a0·\u00a0\u00a0Designed around the world\u00a0\u00a0·\u00a0\u00a0';
</script>

<div class="banner">
	<div class="marquee" aria-hidden="true">
		<div class="track" bind:this={track}>
			<span>{banner.repeat(6)}</span><span>{banner.repeat(6)}</span>
		</div>
	</div>
</div>

<style>
	.banner {
		display: flex;
		font-family: 'Inter', sans-serif;
		height: 20px;
		background: #6a7ccf;
		overflow: hidden;
	}
	.marquee {
		flex: 1;
		overflow: hidden;
		display: flex;
		align-items: center;
	}
	.track {
		display: flex;
		white-space: nowrap;
		animation: marquee 60s linear infinite;
	}
	.track span {
		font-size: 11.8px;
		font-weight: 500;
		line-height: 12px;
		text-transform: uppercase;
		color: #000;
	}
	@keyframes marquee {
		to {
			transform: translateX(-50%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.track {
			animation: none;
		}
	}
</style>
