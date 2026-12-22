<script lang="ts">
	import { page } from '$app/state';
	import PhoneDetails from '$lib/components/PhoneDetails.svelte';
	let { children } = $props();
	// Catalogue pages (rugs, art, products) bring their own footer from the new design
	// The About page also brings its own (newsletter) footer
	// Error pages (404 etc.) always use this homepage footer
	const isCatalogue = $derived(
		!page.error &&
			((page.route.id?.startsWith('/(catalogue)') || page.route.id === '/about') ?? false)
	);
</script>

{@render children()}

{#if !isCatalogue}
<footer class="footer">
	<div class="footer-left">
		<span>Studio Droptail. VAT ID FI35616665</span>
		<a href="/privacy-policy">Privacy policy</a>
		<span>Punavuorenkatu 16, 00150 Helsinki</span>
		<a href="mailto:info@Studiodroptail.com">E: info@Studiodroptail.com</a>
		<a href="tel:+393206991646">T: +39 3206991646</a>
	</div>
	<div class="footer-right">
		<span class="copyright">Three decades of craft, since 1994</span>
	</div>
	<PhoneDetails />
</footer>
{/if}

<style>
	@font-face {
		font-family: 'Mansalva';
		src: url('/MansalvaRegular.ttf') format('truetype');
		font-weight: normal;
		font-style: normal;
		font-display: swap;
	}

	:global(*) {
		margin: 0;
		padding: 0;
		box-sizing: border-box;
	}

	:global(html, body) {
		width: 100%;
		height: 100%;
		/* "clip" (not "hidden") so the page itself scrolls, not the body box.
		   That lets every page open at the very top when you click through. */
		overflow-x: clip;
		font-family: 'Cormorant Garamond', serif;
	}

	/* Hide the page scrollbar on every page (the homepage already has none).
	   On Windows a visible scrollbar makes the page narrower on long pages only,
	   which nudged the centred logo and the Menu button between pages. */
	:global(html) {
		scrollbar-width: none;
	}
	:global(html::-webkit-scrollbar) {
		display: none;
	}

	.footer {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: 100;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.8rem 2rem;
		color: #000;
		font-family: 'Mansalva', serif;
		font-size: 0.85rem;
		letter-spacing: 0.04em;
		flex-wrap: wrap;
	}

	.footer-left {
		display: flex;
		justify-content: flex-start;
		gap: 1.5rem;
	}

	.footer a {
		color: #000;
		text-decoration: none;
		transition: opacity 0.2s;
	}

	.footer a:hover {
		opacity: 0.7;
	}

	.footer .copyright {
		align-self: right;
	}

	/* Phones: the same small lines as on every other page */
	@media (max-width: 900px) {
		.footer {
			display: block;
			/* Sits on the bottom of the page and scrolls with it, so it can't cover the text on short screens */
			position: relative;
			height: 150px;
			margin-top: -150px;
			padding: 0 16px 20px;
			letter-spacing: 0;
		}
		.footer-left,
		.footer-right {
			display: none;
		}
		/* Like delvisunlimited.it: no footer on the homepage, only photos and the big logo.
		   The details are at the bottom of the menu instead, so they are hidden behind it too. */
		:global(html:has(.grid-scroll)) .footer,
		:global(html:has(.category-overlay)) .footer {
			display: none;
		}
	}
</style>
