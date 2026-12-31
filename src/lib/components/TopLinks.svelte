<script lang="ts">
	// The links in the logo row, in the same place on every page and over the open menu:
	// About, Menu, Order where the homepage has them, and Contact in the right corner.
	import PageLinks from './PageLinks.svelte';
	import ContactLink from './ContactLink.svelte';
	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<div class="top-links">
	<PageLinks bind:open />
	<span class="contact"><ContactLink /></span>
</div>

<style>
	.top-links {
		/* Same design-pixel unit as the header (Figma is 1920px wide) */
		--u: clamp(0.62px, calc(100vw / 1920), 1px);
		position: fixed;
		/* 20px banner + middle of the logo row (logo top 59 + half its 27px height) */
		top: calc(20px + 72.5 * var(--u));
		left: 67.2vw;
		right: 1.42vw;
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
	/* Phones: the header row is 64px tall under the banner. Contact is in the menu there */
	@media (max-width: 900px) {
		.top-links {
			top: 52px;
			left: auto;
			right: 16px;
			font-size: 14px;
		}
		.contact {
			display: none;
		}
	}
</style>
