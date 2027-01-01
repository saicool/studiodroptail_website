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
		/* 20px banner + the bottom of the logo's letters (its top 59 + its 27px height): the words
		   stand on the same line as the logo. Their own foot is 0.9 of their size below the top. */
		top: calc(20px + 86 * var(--u) - 0.9em);
		/* In line with the writing and the photos on the page */
		left: calc(25 * var(--u));
		right: calc(25 * var(--u));
		z-index: 60;
		display: flex;
		justify-content: space-between;
		color: #000;
		font: 450 var(--line-size) / 1.1 var(--line-font); /* as on the homepage */
		pointer-events: none;
	}
	.top-links > :global(*) {
		pointer-events: auto;
	}
	/* Phones: the header row is 64px tall under the banner, with the logo on the left */
	@media (max-width: 900px) {
		.top-links {
			top: calc(52px - 0.55em);
			left: auto;
			right: 16px;
			gap: 13px;
		}
		.sound :global(svg) {
			display: none; /* only the word: the logo is on the left here */
		}
	}
	@media (max-width: 374px) {
		.top-links {
			gap: 10px;
		}
	}
</style>
