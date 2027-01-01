<script lang="ts">
	import { onNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import SiteBrush from '$lib/components/SiteBrush.svelte';
	import PhoneDetails from '$lib/components/PhoneDetails.svelte';
	import { glideTo, leaveForHome } from '$lib/motion';
	import { preloadHome } from '$lib/data/home';
	import { groundOf } from '$lib/data/sounds';
	import { listen, sound } from '$lib/sound.svelte';
	import { onMount } from 'svelte';
	let { children } = $props();

	// One soft movement between all pages (see lib/motion.ts). A phone's back swipe has its own.
	onNavigate((navigation) => {
		const { from, to, type } = navigation;
		if (from?.url.pathname === to?.url.pathname || (from?.route.id === '/' && to?.route.id === '/')) return;
		if (type === 'popstate' && matchMedia('(hover: none)').matches) return;
		sound.opening();
		const gliding = glideTo(navigation.complete);
		if (gliding) return gliding;
		// Older browsers: a fade on the way to the homepage
		if (to?.route.id !== '/' || type === 'popstate') return;
		return leaveForHome();
	});

	onMount(listen);
	$effect(() => sound.at(groundOf(page.error ? null : page.route.id, page.params.category)));

	// Once a page has settled, fetch what the homepage opens with, so the logo works without a wait
	onMount(() => {
		if (page.route.id === '/') return;
		const timer = setTimeout(preloadHome, 3000);
		return () => clearTimeout(timer);
	});

	// Catalogue pages (rugs, art, products) bring their own footer from the new design
	// The About page also brings its own (newsletter) footer
	// Error pages (404 etc.) always use this homepage footer
	// The homepage and the Order page have no footer
	const isHome = $derived(!page.error && page.route.id === '/');
	const isOrder = $derived(!page.error && page.route.id === '/order');
	const isCatalogue = $derived(
		!page.error &&
			((page.route.id?.startsWith('/(catalogue)') || page.route.id === '/about') ?? false)
	);
</script>

<svelte:head>
	<link rel="preload" href="/fonts/jost-latin.woff2" as="font" type="font/woff2" crossorigin="anonymous" />
</svelte:head>

{@render children()}
<SiteBrush />

{#if !isCatalogue && !isHome && !isOrder}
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
	/* The line with Sound, About, Menu, Order: round letters like the logo's (chosen by the owner) */
	@font-face {
		font-family: 'Jost';
		src: url('/fonts/jost-latin.woff2') format('woff2');
		font-weight: 100 900;
		font-style: normal;
		font-display: swap;
	}
	:global(:root) {
		--line-font: 'Jost', 'Inter', sans-serif;
		--line-size: min(19px, 1.357vw);
	}
	@media (max-width: 900px) {
		:global(:root) {
			--line-size: 15.5px;
		}
	}
	@media (max-width: 374px) {
		:global(:root) {
			--line-size: 13.5px;
		}
	}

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

	/* White also under the brush, which turns what is below it into its negative */
	:global(html) {
		background: #fff;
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
	   which nudged the centred logo and the links between pages. */
	:global(html) {
		scrollbar-width: none;
	}
	:global(html::-webkit-scrollbar) {
		display: none;
	}

	/* Content glides in as pages open and as you scroll (see src/lib/motion.ts) */
	:global(.reveal) {
		animation: reveal-rise 0.6s cubic-bezier(0, 0, 0.3, 1) backwards;
		animation-delay: calc(var(--order, 0) * 75ms);
	}
	:global(.reveal-fade) {
		animation-name: reveal-fade;
	}
	:global(.reveal-wait) {
		animation: none;
		opacity: 0.01;
	}
	@keyframes -global-reveal-rise {
		from {
			opacity: 0.01;
			transform: translateY(20px);
		}
	}
	@keyframes -global-reveal-fade {
		from {
			opacity: 0.01;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		:global(.reveal) {
			animation: none;
		}
	}

	/* The movement between pages and to and from the menu (glide() in lib/motion.ts) */
	:global(:root) {
		--glide: cubic-bezier(0.2, 0.8, 0.2, 1); /* quick to start, very soft to land, as on Dirty Hands */
	}
	:global(::view-transition) {
		background: #fff;
		pointer-events: none;
	}
	:global(::view-transition-group(*)) {
		animation-duration: 0.9s;
		animation-timing-function: cubic-bezier(0.65, 0, 0.1, 1);
	}
	:global(::view-transition-old(root)) {
		animation: glide-out 0.35s ease both;
	}
	:global(::view-transition-new(root)) {
		animation: glide-in 0.9s var(--glide) 0.12s both;
	}
	@keyframes -global-glide-out {
		to {
			opacity: 0;
		}
	}
	@keyframes -global-glide-in {
		from {
			opacity: 0;
			transform: translateY(36px);
		}
	}
	/* These stay, or glide to their new place, while the page changes under them */
	:global(.page-links) {
		view-transition-name: links;
	}
	:global(.sound-button span) {
		view-transition-name: sound;
	}
	:global(:is(.header-group .logo, .menu-logo)) {
		view-transition-name: logo;
	}
	:global(.banner) {
		view-transition-name: banner;
	}
	/* The big logo of the homepage and of the top of the About page */
	:global(:is(.home-scene .header, .hero-logo) img) {
		view-transition-name: big-logo;
	}
	/* Each of them only once: what lies under the menu, or under an opened piece, doesn't count */
	:global(.header-group:has(.category-overlay) .logo),
	:global(.home-scene:is(.menu-open, :has(.popup)) .bar *),
	:global(html.scrolled .hero-logo img),
	:global(.home-scene.menu-open .header img),
	:global(.home-scene:has(.popup) :is(.header img, .menu-tools *)) {
		view-transition-name: none;
	}
	/* Present before and after: no fading in place. (The banner's text runs on.) */
	:global(::view-transition-old(banner)) {
		display: none;
	}
	:global(::view-transition-old(banner):only-child) {
		display: block;
	}
	:global(::view-transition-new(banner)) {
		animation: none;
	}
	:global(::view-transition-new(banner):only-child) {
		animation: glide-appear 0.6s ease 0.2s both;
	}
	@keyframes -global-glide-appear {
		from {
			opacity: 0;
		}
	}
	:global(::view-transition-old(*):only-child) {
		animation-duration: 0.35s;
	}
	:global(::view-transition-new(*):only-child) {
		animation-duration: 0.6s;
		animation-delay: 0.2s;
		animation-fill-mode: both;
	}
	/* Page parts have risen with the page already */
	:global(html.glides .reveal:not(.arrives)) {
		animation: none;
	}

	/* Older browsers, going to the homepage: everything but the banner fades to white */
	:global(html.going-home :is(.site > main, .site > .hero, .footer, .header-group :is(.logo, .top-links), .category-overlay > *, .error-page > main)) {
		opacity: 0;
		transition: opacity 0.35s ease;
	}
	:global(html.going-home .error-page) {
		background: #fff;
		transition: background 0.35s ease;
	}
	:global(html.going-home.keep-logo .site > .hero) {
		opacity: 1;
	}

	/* Taps: a gentle dim under the finger instead of the browser's grey flash, and no double-tap delay */
	:global(a, button) {
		-webkit-tap-highlight-color: transparent;
		touch-action: manipulation;
	}
	@media (hover: none) {
		:global(a, button) {
			transition: opacity 0.2s ease;
		}
		:global(a:active, button:active) {
			opacity: 0.6;
			transition-duration: 0s;
		}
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
		/* The details are at the bottom of the phone menu instead, so they are hidden behind it */
		:global(html:has(.category-overlay)) .footer {
			display: none;
		}
	}
</style>
