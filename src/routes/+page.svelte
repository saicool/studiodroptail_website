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
		// Like delvisunlimited.it: the image column scrolls itself, 60px a second on every
		// screen (counting frames made it race on fast 120Hz screens), and loops forever.
		// The visitor can scroll on top of it from anywhere on the page.
		//
		// The mouse wheel is handled here instead of by the browser. A mouse wheel asks the
		// browser for a smooth, animated scroll, and our own movement cancelled that
		// animation every frame, so on many computers an external mouse did nothing (trackpads
		// were fine). Handling it ourselves also lets the wheel work over the big logo.
		let animationId: number;
		let pos = scrollContainer.scrollTop; // exact position (scrollTop gets rounded on scaled screens)
		let applied = scrollContainer.scrollTop;
		let pending = 0; // wheel distance still to travel, eased in over a few frames
		let holding = false; // a finger is on the photos: they stay under it
		let userUntil = 0; // and after letting go, its own momentum runs out first
		let fling = 0; // speed (px per ms) left from a swipe on the big logo
		let drift = 1; // the auto-scroll starts again gently: 0 is still, 1 is full speed
		let last = performance.now();

		const half = () => scrollContainer.scrollHeight / 2;

		function loop(now: number) {
			const dt = Math.min(100, Math.max(0, now - last));
			last = now;
			const actual = scrollContainer.scrollTop;
			if (Math.abs(actual - applied) > 1.5) {
				// Moved by touch / keyboard: follow it and let it finish its own momentum
				pos = actual;
				userUntil = now + 150;
			}
			if (holding || now < userUntil) {
				pos = actual;
				drift = 0;
			} else {
				drift = Math.min(1, drift + dt / 800);
				const step = pending * (1 - Math.exp(-dt / 100));
				pending -= step;
				if (Math.abs(pending) < 0.5) pending = 0;
				pos += 0.06 * dt * drift + step + fling * dt;
				fling *= Math.exp(-dt / 325);
				if (Math.abs(fling) < 0.01) fling = 0;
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
		// and glides on after the finger lets go, just like a swipe on the images.
		let lastY: number | null = null;
		let lastTime = 0;
		let speed = 0;
		function onTouchStart(e: TouchEvent) {
			holding = scrollContainer.contains(e.target as Node);
			lastY = holding ? null : e.touches[0].clientY;
			lastTime = e.timeStamp;
			speed = 0;
			fling = 0;
		}
		function onTouchMove(e: TouchEvent) {
			if (lastY === null || menuOpen) return;
			e.preventDefault();
			const y = e.touches[0].clientY;
			pending += lastY - y;
			speed = 0.6 * ((lastY - y) / Math.max(1, e.timeStamp - lastTime)) + 0.4 * speed;
			lastY = y;
			lastTime = e.timeStamp;
		}
		function onTouchEnd(e: TouchEvent) {
			if (e.touches.length) return;
			// No glide if the finger had come to rest before it let go
			if (lastY !== null && e.timeStamp - lastTime < 60) fling = Math.max(-4, Math.min(4, speed));
			if (holding) userUntil = performance.now() + 150;
			holding = false;
			lastY = null;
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
		window.addEventListener('touchend', onTouchEnd);
		window.addEventListener('touchcancel', onTouchEnd);
		animationId = requestAnimationFrame(loop);

		return () => {
			cancelAnimationFrame(animationId);
			scrollContainer.removeEventListener('scroll', onScroll);
			window.removeEventListener('wheel', onWheel);
			window.removeEventListener('touchstart', onTouchStart);
			window.removeEventListener('touchmove', onTouchMove);
			window.removeEventListener('touchend', onTouchEnd);
			window.removeEventListener('touchcancel', onTouchEnd);
		};
	});

	// Each photo is saved twice in static/home: 1200px wide, and 600px ("-600") for small screens.
	// "height" is its height at 1200px wide, so its space is reserved before it loads.
	// "col" is the column (0-3) it appears in.
	const images = [
		{ src: '/home/01', height: 1797, col: 2 },
		{ src: '/home/02', height: 799, col: 0 },
		{ src: '/home/03', height: 1797, col: 2 },
		{ src: '/home/04', height: 1797, col: 0 },
		{ src: '/home/05', height: 800, col: 3 },
		{ src: '/home/06', height: 1763, col: 0 },
		{ src: '/home/07', height: 1797, col: 1 },
		{ src: '/home/08', height: 1797, col: 3 },
		{ src: '/home/09', height: 1797, col: 1 },
		{ src: '/home/10', height: 2020, col: 0 },
		{ src: '/home/11', height: 1797, col: 2 },
		{ src: '/home/12', height: 799, col: 0 },
		{ src: '/home/13', height: 1797, col: 2 },
		{ src: '/home/14', height: 1797, col: 0 },
		{ src: '/home/15', height: 799, col: 3 },
		{ src: '/home/16', height: 1797, col: 0 },
		{ src: '/home/17', height: 1807, col: 1 },
		{ src: '/home/18', height: 1797, col: 3 },
		{ src: '/home/19', height: 1797, col: 1 },
		{ src: '/home/20', height: 1797, col: 0 }
	];
</script>

<svelte:head>
	<title>STUDIO DROPTAIL</title>
</svelte:head>

<div class="page" class:leaving>
	<div class="banner-slot"><Banner /></div>

	<div class="header">
		<button tabindex="0" onclick={openAbout} aria-label="About Studio Droptail">
			<img class="sdt-big-logo" src="/Heading 1.svg" width="1536" height="503" alt="Studio Droptail" loading="eager"/>
		</button>
	</div>

	<div class="grid-scroll sdt-rise" bind:this={scrollContainer}>
		{#each [...images, ...images] as image, i}
			<div class="grid-row" style="--col: {image.col}">
				<div class="image-cell">
					<div class="image-wrapper">
						<img
							class="blend-image"
							src="{image.src}.webp"
							srcset="{image.src}-600.webp 600w, {image.src}.webp 1200w"
							sizes="(max-width: 900px) 34vw, 25vw"
							width="1200"
							height={image.height}
							alt=""
							loading="lazy"
							decoding="async"
						/>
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

	/* Phones, like delvisunlimited.it: photos a third of the screen wide, drifting from side to
	   side, with the big logo at the bottom and no footer */
	@media (max-width: 900px) {
		.page,
		.grid-scroll {
			height: 100vh;
			height: 100dvh; /* the part of the screen the browser bars leave free */
		}
		.header {
			align-items: flex-end;
			justify-content: flex-start;
			padding-bottom: 20px; /* same as the logo on the About page */
		}
		.header button img {
			width: min(100vw, 110vh);
		}
		.grid-scroll {
			padding: 0;
		}
		.grid-row {
			display: block;
			margin-bottom: 32px;
		}
		.image-cell {
			width: 34vw;
			margin-left: calc(8vw + var(--col) * 16.6vw);
		}
	}
</style>
