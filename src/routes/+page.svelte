<script lang="ts">
	import { onMount } from 'svelte';

	let menuOpen = $state(false);
	let scrollContainer: HTMLDivElement;

	function toggleMenu() {
		menuOpen = !menuOpen;
	}

	onMount(() => {
		const speed = 0.5; // pixels per frame (~30px/sec at 60fps)
		let animationId: number;
		let userScrolling = false;
		let resumeTimeout: ReturnType<typeof setTimeout>;

		function autoScroll() {
			if (!userScrolling && scrollContainer) {
				scrollContainer.scrollTop += speed;

				// Loop back to top when reaching the bottom
				if (scrollContainer.scrollTop >= scrollContainer.scrollHeight - scrollContainer.clientHeight) {
					scrollContainer.scrollTop = 0;
				}
			}
			animationId = requestAnimationFrame(autoScroll);
		}

		function onUserScroll() {
			userScrolling = true;
			clearTimeout(resumeTimeout);
			resumeTimeout = setTimeout(() => {
				userScrolling = false;
			}, 1000); // Resume auto-scroll 3s after user stops
		}

		scrollContainer.addEventListener('wheel', onUserScroll);
		scrollContainer.addEventListener('touchstart', onUserScroll);
		scrollContainer.addEventListener('pointerdown', onUserScroll);

		animationId = requestAnimationFrame(autoScroll);

		return () => {
			cancelAnimationFrame(animationId);
			clearTimeout(resumeTimeout);
			scrollContainer.removeEventListener('wheel', onUserScroll);
			scrollContainer.removeEventListener('touchstart', onUserScroll);
			scrollContainer.removeEventListener('pointerdown', onUserScroll);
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

<div class="page">
	<header class="header">
		<img src="Heading 1.svg" alt="Studio Droptail" loading="eager"/>
	</header>

	<div class="grid-scroll" bind:this={scrollContainer}>
		{#each images as image, i}
			<div class="grid-row" style="--col: {image.col}">
				<div class="image-cell">
					<div class="image-wrapper">
						<img class="blend-image" src={image.src} alt="" loading="lazy"/>
					</div>
				</div>
			</div>
		{/each}
	</div>

	<div class="menu-container">
		<button class="menu-toggle" onclick={toggleMenu} aria-label="Toggle menu">
			<span class="hamburger" class:open={menuOpen}>
				<span></span>
				<span></span>
				<span></span>
			</span>
			<span class="menu-label">Menu</span>
		</button>
		{#if menuOpen}
			<nav class="menu-items" transition:slide>
				<a href="/contact" class="menu-link">Contact Us</a>
				<a href="/about" class="menu-link">About</a>
			</nav>
		{/if}
	</div>
</div>

<script lang="ts" module>
	import { slide } from 'svelte/transition';
</script>

<style>
	.page {
		position: relative;
		width: 100vw;
		height: 100vh;
		background: #fff;
		overflow: hidden;
	}

	header {
		position: fixed;
		inset: 0;
		z-index: 2;
		display: flex;
		align-items: center;
		justify-content: center;
		pointer-events: none;
		mix-blend-mode: difference;
	}

	h1 {
		filter: invert(1);
		pointer-events: none;
		font-family: 'Inter', sans-serif;
		font-weight: 900;
		font-size: 6em;
	}

	.logo {
		width: clamp(200px, 40vw, 500px);
		height: auto;
		display: block;
	}

	.grid-scroll {
		position: relative;
		z-index: 1;
		width: 100%;
		height: 100vh;
		overflow-y: auto;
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
		pointer-events: none;
	}

	.image-cell {
		grid-column: calc(var(--col) + 1);
		pointer-events: none;
	}

	.image-wrapper {
		position: relative;
		overflow: hidden;
	}

	.blend-image {
		position: relative;
		width: 100%;
		height: auto;
		object-fit: cover;
		display: block;
		pointer-events: none;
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

	.menu-items {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		background: rgba(255, 141, 40, 0.9);
		backdrop-filter: blur(10px);
		border-radius: 8px;
		padding: 0.5rem 0;
		min-width: 160px;
	}

	.menu-link {
		color: #fff;
		text-decoration: none;
		font-size: 1rem;
		font-weight: 400;
		letter-spacing: 0.08em;
		padding: 0.6rem 1.2rem;
		transition: background 0.2s;
	}

	.menu-link:hover {
		background: rgba(255, 255, 255, 0.1);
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
