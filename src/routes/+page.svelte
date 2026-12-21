<script lang="ts">
	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import SiteMenu from '$lib/components/SiteMenu.svelte';
	import Banner from '$lib/components/Banner.svelte';
	import MenuButton from '$lib/components/MenuButton.svelte';


	let menuOpen = $state(false);
	let leaving = $state(false);

	// Logo click: the images fade away, the logo stays exactly where it is, and the About page
	// takes over with the same logo in the same place (it then glides up to the About text).
	function openAbout() {
		if (leaving) return;
		leaving = true;
		setTimeout(() => goto('/about'), 650);
	}
	let scrollContainer: HTMLDivElement;



	onMount(() => {
		// Like delvisunlimited.it: the image column scrolls itself 1px every frame, never pauses,
		// and loops forever. The visitor can scroll on top of it from anywhere on the page.
		//
		// The mouse wheel is handled here instead of by the browser. A mouse wheel asks the
		// browser for a smooth, animated scroll, and our 1px-per-frame movement cancelled that
		// animation every frame, so on many computers an external mouse did nothing (trackpads
		// were fine). Handling it ourselves also lets the wheel work over the big logo.
		let animationId: number;
		let pos = scrollContainer.scrollTop; // exact position (scrollTop gets rounded on scaled screens)
		let applied = scrollContainer.scrollTop;
		let pending = 0; // wheel distance still to travel, eased in over a few frames
		let userUntil = 0; // pause the auto-scroll while a finger is scrolling natively

		const half = () => scrollContainer.scrollHeight / 2;

		function loop(now: number) {
			const actual = scrollContainer.scrollTop;
			if (Math.abs(actual - applied) > 1.5) {
				// Moved by touch / keyboard: follow it and let it finish its own momentum
				pos = actual;
				userUntil = now + 150;
			}
			if (now >= userUntil) {
				const step = pending * 0.15;
				pending -= step;
				if (Math.abs(pending) < 0.5) pending = 0;
				pos += 1 + step;
				const h = half();
				if (pos >= h) pos -= h;
				else if (pos < 0) pos += h;
				scrollContainer.scrollTop = pos;
			}
			applied = scrollContainer.scrollTop;
			animationId = requestAnimationFrame(loop);
		}

		function onWheel(e: WheelEvent) {
			if (menuOpen) return;
			e.preventDefault();
			let d = e.deltaY;
			if (e.deltaMode === 1) d *= 16; // lines
			else if (e.deltaMode === 2) d *= window.innerHeight; // pages
			pending += d;
		}

		// A swipe that starts on the big logo (not on the images) still scrolls the images
		let lastY: number | null = null;
		function onTouchStart(e: TouchEvent) {
			lastY = scrollContainer.contains(e.target as Node) ? null : e.touches[0].clientY;
		}
		function onTouchMove(e: TouchEvent) {
			if (lastY === null || menuOpen) return;
			e.preventDefault();
			const y = e.touches[0].clientY;
			pending += lastY - y;
			lastY = y;
		}

		function onScroll() {
			const h = half();
			if (scrollContainer.scrollTop >= h) scrollContainer.scrollTop -= h;
			else if (scrollContainer.scrollTop <= 0) scrollContainer.scrollTop += h;
		}

		scrollContainer.addEventListener('scroll', onScroll);
		window.addEventListener('wheel', onWheel, { passive: false });
		window.addEventListener('touchstart', onTouchStart, { passive: true });
		window.addEventListener('touchmove', onTouchMove, { passive: false });
		animationId = requestAnimationFrame(loop);

		return () => {
			cancelAnimationFrame(animationId);
			scrollContainer.removeEventListener('scroll', onScroll);
			window.removeEventListener('wheel', onWheel);
			window.removeEventListener('touchstart', onTouchStart);
			window.removeEventListener('touchmove', onTouchMove);
		};
	});

	// Each entry defines which column (0-3) the image appears in
	const images = [
		{ src: '/gallery/delfino-sl-piercarloquecchia2507024654-modifica-2.webp', col: 2 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7119-modifica-2.webp', col: 0 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7039-modifica-2.webp', col: 2 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7298-modifica-2.webp', col: 0 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7027-modifica-2.webp', col: 3 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7356-modifica-2.webp', col: 0 },
		{ src: '/gallery/delfino-sl-piercarloquecchia2507023546-modifica-2.webp', col: 1 },
		{ src: '/piercarloquecchia_dsl__studio_DSC6303-Modifica.jpg.png', col: 3 },
		{ src: '/gallery/delfino-sl-piercarloquecchia2507022339-modifica-2-2.webp', col: 1 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7456-modifica.webp', col: 0 },
		{ src: '/gallery/delfino-sl-piercarloquecchia2507024654-modifica-2-2.webp', col: 2 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7119-modifica.webp', col: 0 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7039-modifica.webp', col: 2 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7298-modifica.webp', col: 0 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7027-modifica.webp', col: 3 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc7356-modifica.webp', col: 0 },
		{ src: '/gallery/delfino-sl-piercarloquecchia2507023546-modifica.webp', col: 1 },
		{ src: '/gallery/piercarloquecchia-dsl--studio-dsc6303-modifica.webp', col: 3 },
		{ src: '/gallery/delfino-sl-piercarloquecchia2507022339-modifica-2.webp', col: 1 },
		{ src: '/gallery/delfino-sl-piercarloquecchia2507024654-modifica-2.webp', col: 0 }
	];
</script>

<svelte:head>
	<title>STUDIO DROPTAIL</title>
</svelte:head>

<div class="page" class:leaving>
	<div class="banner-slot"><Banner /></div>

	<div class="header">
		<button tabindex="0" onclick={openAbout} aria-label="About Studio Droptail">
			<img src="Heading 1.svg" alt="Studio Droptail" loading="eager"/>
		</button>
	</div>

	<div class="grid-scroll" bind:this={scrollContainer}>
		{#each [...images, ...images] as image, i}
			<div class="grid-row" style="--col: {image.col}">
				<div class="image-cell">
					<div class="image-wrapper">
						<img class="blend-image" src={image.src} alt="" loading="lazy"/>
					</div>
				</div>
			</div>
		{/each}
	</div>

	<SiteMenu bind:open={menuOpen} />

	<MenuButton bind:open={menuOpen} />

</div>

<style>
	.page {
		position: relative;
		width: 100vw;
		height: 100vh;
		background: #fff;
		overflow: hidden;
	}

	.header {
		position: fixed;
		inset: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		pointer-events: none;
		mix-blend-mode: difference;
	}

	.header button {
		pointer-events: auto;
		cursor: pointer;
		background: none;
		border: none;
		padding: 0;
	}

	.header button img {
		width: 100vw;
		height: auto;
		display: block;
	}

	/* Figma: the big logo sits right above the footer (not centred) on desktop */
	@media (min-width: 900px) {
		.header {
			align-items: flex-end;
			padding-bottom: 46px;
		}
	}

	/* Top banner (same as the other pages) pushes the Menu button down 20px */
	.banner-slot {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 4; /* above the images and logo, under the open menu */
	}

	/* Fade the images (and the small footer) out when leaving for the About page */
	.grid-scroll {
		transition: opacity 600ms cubic-bezier(0.075, 0.82, 0.165, 1);
	}
	.leaving .grid-scroll {
		opacity: 0;
	}
	:global(html:has(.page.leaving) .footer) {
		opacity: 0;
		transition: opacity 600ms;
	}

	.grid-scroll {
		position: relative;
		z-index: 1;
		width: 100%;
		height: 100vh;
		overflow-y: auto;
		-webkit-overflow-scrolling: touch;
		padding: 2rem;
		scrollbar-width: none;
	}

	.grid-scroll::-webkit-scrollbar {
		display: none;
	}

	.grid-row {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: 1rem;
		margin-bottom: 2rem;
	}

	.image-cell {
		grid-column: calc(var(--col) + 1);
	}

	.image-wrapper {
		position: relative;
		overflow: hidden;
		background: none;
		border: none;
		padding: 0;
		cursor: default;
		display: block;
		width: 100%;
	}

	.blend-image {
		position: relative;
		width: 100%;
		height: auto;
		object-fit: cover;
		display: block;
	}










</style>
