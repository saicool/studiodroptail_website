<script lang="ts">
	// About, Menu, Order: the same three words on every page, in place of a menu button. The page
	// you are on is grey, as on Dirty Hands. While the menu is open, "Menu" says "Close".
	import { page } from '$app/state';
	import SoundButton from './SoundButton.svelte';
	import { glide } from '$lib/motion';
	let { open = $bindable(false) }: { open?: boolean } = $props();
	const here = (path: string) => (!open && page.url.pathname === path ? 'page' : undefined);
</script>

<nav class="page-links" aria-label="Main">
	<!-- On computers it has its own place, on the left -->
	<span class="sound"><SoundButton plain /></span>
	<a href="/about" aria-current={here('/about')}>About</a>
	<button onclick={() => glide(() => (open = !open))} aria-expanded={open}><span class:off={open}>Menu</span><span class:off={!open}>Close</span></button>
	<!-- Not made yet: opens the "not yet" (404) page -->
	<a href="/order" aria-current={here('/order')}>Order</a>
</nav>

<style>
	.page-links {
		display: flex;
		gap: 0.84em;
		white-space: nowrap;
	}
	.sound {
		display: none;
	}
	a,
	button {
		position: relative;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: none;
		background: none;
		border: none;
		cursor: pointer;
		transition: opacity 0.2s ease;
	}
	[aria-current] {
		opacity: 0.45;
	}
	/* Both words take their place, so that nothing moves when they change */
	button {
		display: inline-grid;
		justify-items: start;
	}
	button span {
		grid-area: 1 / 1;
	}
	.off {
		visibility: hidden;
	}
	/* Pointed at: a line draws in under the word from left to right, and back out again, as on Dirty Hands */
	a::after,
	button::after {
		content: '';
		position: absolute;
		inset: auto 0 -0.12em;
		height: 1px;
		background: currentColor;
		transform: scaleX(0);
		transform-origin: 0 50%;
		transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	:is(a, button):focus-visible::after {
		transform: none;
	}
	@media (hover: hover) {
		:is(a, button):hover::after {
			transform: none;
		}
	}
	@media (max-width: 900px) {
		.page-links {
			gap: 13px;
		}
		.sound {
			display: block;
		}
		/* Room for a finger around each word */
		a::before,
		button::before {
			content: '';
			position: absolute;
			inset: -14px -7px;
		}
	}
	/* The narrowest phones */
	@media (max-width: 374px) {
		.page-links {
			gap: 10px;
		}
	}
</style>
