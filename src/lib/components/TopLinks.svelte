<script lang="ts">
	// The line on either side of the logo, the same on every page and over the open menu:
	// Sound on the left, About, Menu, Order on the right. (Contact is on the homepage only.)
	import PageLinks from './PageLinks.svelte';
	import SoundButton from './SoundButton.svelte';
	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<div class="top-links">
	<span class="sound"><SoundButton /></span>
	<PageLinks bind:open />
</div>

<style>
	.top-links {
		/* Same design-pixel unit as the header (Figma is 1920px wide) */
		--u: clamp(0.62px, calc(100vw / 1920), 1px);
		position: fixed;
		/* 20px banner + middle of the logo row (logo top 59 + half its 27px height) */
		top: calc(20px + 72.5 * var(--u));
		/* In line with the writing and the photos on the page */
		left: calc(25 * var(--u));
		right: calc(25 * var(--u));
		transform: translateY(-50%);
		z-index: 60;
		display: flex;
		justify-content: space-between;
		color: #000;
		/* The homepage's text line */
		font: 450 min(16.8px, 1.2vw) / 1.1 'Inter', sans-serif;
		letter-spacing: 0.01em;
		pointer-events: none;
	}
	.top-links > :global(*) {
		pointer-events: auto;
	}
	/* Phones: the header row is 64px tall under the banner, with the logo on the left */
	@media (max-width: 900px) {
		.top-links {
			top: 52px;
			left: auto;
			right: 16px;
			font-size: 14px;
		}
		.sound {
			display: none;
		}
	}
</style>
