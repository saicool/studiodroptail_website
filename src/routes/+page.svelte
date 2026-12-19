<script lang="ts">
	import { onMount } from 'svelte';
	import SiteMenu from '$lib/components/SiteMenu.svelte';
	import Banner from '$lib/components/Banner.svelte';

	let bannerOpen = $state(true);

	let menuOpen = $state(false);
	let scrollContainer: HTMLDivElement;

	function toggleMenu() {
		menuOpen = !menuOpen;
	}


	onMount(() => {
		// Same as delvisunlimited.it: the image column scrolls itself 1px every frame and never
		// pauses; the visitor can scroll on top of it (plain native scroll), and it loops forever.
		let animationId: number;

		function loop() {
			if (scrollContainer) {
				scrollContainer.scrollTop += 1;
				// Content is duplicated, so half the scrollHeight is one full set
				const half = scrollContainer.scrollHeight / 2;
				if (scrollContainer.scrollTop >= half) scrollContainer.scrollTop -= half;
			}
			animationId = requestAnimationFrame(loop);
		}

		function onScroll() {
			const half = scrollContainer.scrollHeight / 2;
			if (scrollContainer.scrollTop >= half) scrollContainer.scrollTop -= half;
			else if (scrollContainer.scrollTop <= 0) scrollContainer.scrollTop += half;
		}

		scrollContainer.addEventListener('scroll', onScroll);
		animationId = requestAnimationFrame(loop);

		return () => {
			cancelAnimationFrame(animationId);
			scrollContainer.removeEventListener('scroll', onScroll);
		};
	});

	// Each entry defines which column (0-3) the image appears in
	const images = [
		{ src: '/delfino_sl_piercarloquecchia2507024654-Modifica-2.jpg.svg', col: 2 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7119-Modifica 2.jpg.svg', col: 0 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7039-Modifica 2.jpg.svg', col: 2 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7298-Modifica 2.jpg.svg', col: 0 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7027-Modifica 2.jpg.svg', col: 3 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7356-Modifica 2.jpg.svg', col: 0 },
		{ src: '/delfino_sl_piercarloquecchia2507023546-Modifica 2.jpg.svg', col: 1 },
		{ src: '/piercarloquecchia_dsl__studio_DSC6303-Modifica.jpg.png', col: 3 },
		{ src: '/delfino_sl_piercarloquecchia2507022339-Modifica_2 2.jpg.svg', col: 1 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7456-Modifica.jpg.svg', col: 0 },
		{ src: '/delfino_sl_piercarloquecchia2507024654-Modifica-2 2.jpg.svg', col: 2 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7119-Modifica.jpg.svg', col: 0 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7039-Modifica.jpg.svg', col: 2 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7298-Modifica.jpg.svg', col: 0 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7027-Modifica.jpg.svg', col: 3 },
		{ src: '/piercarloquecchia_dsl__studio_DSC7356-Modifica.jpg.svg', col: 0 },
		{ src: '/delfino_sl_piercarloquecchia2507023546-Modifica.jpg.svg', col: 1 },
		{ src: '/piercarloquecchia_dsl__studio_DSC6303-Modifica.jpg.svg', col: 3 },
		{ src: '/delfino_sl_piercarloquecchia2507022339-Modifica_2.jpg.svg', col: 1 },
		{ src: '/delfino_sl_piercarloquecchia2507024654-Modifica-2.jpg.svg', col: 0 }
	];
</script>

<svelte:head>
	<title>STUDIO DROPTAIL</title>
</svelte:head>

<div class="page" class:with-banner={bannerOpen}>
	<div class="banner-slot"><Banner bind:open={bannerOpen} /></div>

	<header>
		<p class="header-text">Just hired a web designer........</p>
	</header>

	<div class="header">
		<button tabindex="0" onclick={() => (menuOpen = true)}>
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

	<div class="menu-container">
		<button class="menu-toggle" onclick={toggleMenu} aria-label="Toggle menu">
			<span class="hamburger" class:open={menuOpen}>
				<span></span>
				<span></span>
				<span></span>
			</span>
			<span class="menu-label">Menu</span>
		</button>
	</div>

</div>

<style>
	.page {
		position: relative;
		width: 100vw;
		height: 100vh;
		background: #fff;
		overflow: hidden;
	}

	header {
		display: flex;
		position: fixed;
		width: 100vw;
		align-items: center;
		justify-content: center;
		z-index: 3;
	}

	.header-text {
		margin-top: 2em;
		margin-bottom: 2em;
		font-family: 'Inter', sans-serif;
		font-weight: 600;
		font-size: 17px;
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

	/* Top banner (same as the other pages) pushes the header text and Menu down 20px */
	.banner-slot {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 4; /* above the images and logo, under the open menu */
	}
	.with-banner header,
	.with-banner .menu-container {
		transform: translateY(20px);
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

	.menu-container {
		position: fixed;
		top: 2rem;
		right: 2rem;
		z-index: 10;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.5rem;
	}

	.menu-toggle {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		background: rgba(255, 141, 40, 0.9);
		backdrop-filter: blur(10px);
		border: none;
		border-radius: 8px;
		padding: 0.6rem 1rem;
		cursor: pointer;
		color: #000;
		font-family: 'Inter', serif;
		font-size: 0.95rem;
		letter-spacing: 0.1em;
		transition: background 0.2s;
	}

	.menu-toggle:hover {
		background: #FF8D28;
	}

	.hamburger {
		display: flex;
		flex-direction: column;
		gap: 4px;
		width: 18px;
	}

	.hamburger span {
		display: block;
		height: 2px;
		width: 100%;
		background: #000;
		border-radius: 1px;
		transition: transform 0.3s, opacity 0.3s;
	}

	.hamburger.open span:nth-child(1) {
		transform: translateY(6px) rotate(45deg);
	}

	.hamburger.open span:nth-child(2) {
		opacity: 0;
	}

	.hamburger.open span:nth-child(3) {
		transform: translateY(-6px) rotate(-45deg);
	}

	.menu-label {
		text-transform: uppercase;
	}

</style>
