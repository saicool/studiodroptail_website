<script lang="ts">
	import { onMount } from 'svelte';

	let menuOpen = $state(false);
	let categoryPageOpen = $state(false);
	let scrollContainer: HTMLDivElement;
	let hoveredCategory = $state<number | null>(null);

	function toggleMenu() {
		menuOpen = !menuOpen;
	}

	function openCategoryPage() {
		categoryPageOpen = true;
	}

	function closeCategoryPage() {
		categoryPageOpen = false;
	}

	const categories = [
		{ name: 'ARTISANAL ', bold: 'RUGS', collections: 4, products: 11, image: '/rug_category_hover.jpg', href: '/artisanal-rugs' },
		{ name: '', bold: 'ART', suffix: ' & SCULPTURES', collections: 4, products: 10, image: '/arts_and_sculptures_img.jpg' },
		{ name: 'FINE ', bold: 'FURNITURE', collections: 2, products: 5, image: '/fine_furniture_category_2.jpg' },
		{ name: '', bold: 'TEXT', suffix: 'ILES', collections: 0, products: 1, image: '/textiles_category.jpg' },
		{ name: '', bold: 'CULTUR', suffix: 'AL CRAFTS', collections: 1, products: 2, image: '/cultural_craft_category.jpeg' },
		{ name: '', bold: 'LIGHTS', collections: 1, products: 3, image: null }
	] as { name: string; bold: string; suffix?: string; collections: number; products: number; image: string | null; href?: string }[];

	onMount(() => {
		const speed = 0.5; // pixels per frame (~30px/sec at 60fps)
		let animationId: number;
		let userScrolling = false;
		let resumeTimeout: ReturnType<typeof setTimeout>;
		let scrollAccumulator = 0;

		function autoScroll() {
			if (!userScrolling && scrollContainer) {
				// Accumulate fractional pixels and apply only whole-pixel
				// increments — Safari ignores sub-pixel scrollTop values
				scrollAccumulator += speed;
				if (scrollAccumulator >= 1) {
					const px = Math.floor(scrollAccumulator);
					scrollContainer.scrollTop += px;
					scrollAccumulator -= px;
				}
			}
			if (scrollContainer) {
				// Content is duplicated, so half the scrollHeight is one full set
				const halfScroll = scrollContainer.scrollHeight / 2;
				if (scrollContainer.scrollTop >= halfScroll) {
					scrollContainer.scrollTop -= halfScroll;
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

		function onScroll() {
			const halfScroll = scrollContainer.scrollHeight / 2;
			if (scrollContainer.scrollTop >= halfScroll) {
				scrollContainer.scrollTop -= halfScroll;
			} else if (scrollContainer.scrollTop <= 0) {
				scrollContainer.scrollTop += halfScroll;
			}
		}

		scrollContainer.addEventListener('wheel', onUserScroll);
		scrollContainer.addEventListener('touchstart', onUserScroll);
		scrollContainer.addEventListener('pointerdown', onUserScroll);
		scrollContainer.addEventListener('scroll', onScroll);

		animationId = requestAnimationFrame(autoScroll);

		return () => {
			cancelAnimationFrame(animationId);
			clearTimeout(resumeTimeout);
			scrollContainer.removeEventListener('wheel', onUserScroll);
			scrollContainer.removeEventListener('touchstart', onUserScroll);
			scrollContainer.removeEventListener('pointerdown', onUserScroll);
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

<div class="page">
	<header>
		<p class="header-text">Just hired a web designer........</p>
	</header>

	<div class="header">
		<button tabindex="0" onclick={openCategoryPage}>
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

	{#if categoryPageOpen}
		<div class="category-overlay" transition:fade>
			<div class="category-content">
				<p class="category-top-label">₹$ MONEY MAKING PAGE $£</p>
				<div class="category-list">
					{#each categories as cat, i}
						<div
							class="category-row"
							class:hovered={hoveredCategory === i}
							onmouseenter={(e) => { e.stopPropagation(); hoveredCategory = i; }}
							onmouseleave={(e) => { e.stopPropagation(); hoveredCategory = null; }}
							role="listitem"
						>
							{#if cat.image && hoveredCategory === i}
								<div class="category-image-popup">
									<img src={cat.image} alt={cat.bold} />
								</div>
							{/if}
							<svelte:element this={cat.href ? 'a' : 'span'} href={cat.href} class="category-name-wrapper">
								<span class="category-name">
									{#if cat.name}{cat.name}{/if}<span class="category-bold">{cat.bold}</span>{#if cat.suffix}{cat.suffix}{/if}
								</span>
								<span class="category-meta">
									({cat.collections} {cat.collections === 1 ? 'COLLECTION' : 'COLLECTIONS'},<br/>{cat.products} {cat.products === 1 ? 'PRODUCT' : 'PRODUCTS'})
								</span>
							</svelte:element>
						</div>
					{/each}
				</div>
			</div>
			<button class="category-home-btn" onclick={closeCategoryPage} aria-label="Go home">
				<img src="/brand/logo-inline.svg" alt="Studio Droptail" />
			</button>
		</div>
	{/if}

	{#if menuOpen}
		<div class="menu-overlay" transition:fade>
			<div class="menu-overlay-content">
				<h2 class="menu-heading">404 :( CURIOSITY FOUND.</h2>
				<h2 class="menu-heading">MENU NOT YET.</h2>

				<p class="menu-subtext">DINT WE JUST SAY WE HIRED A WEB DESIGNER ?</p>

				<p class="menu-subtext">OUR HANDS ARE BUSY MAKING ART, NOT MENUS.</p>
				<p class="menu-subtext">COME BACK SOON - WE'LL FEED YOU PROPERLY THEN.</p>

				<button class="menu-back" onclick={toggleMenu}>
					<img src="/brand/logo-inline.svg" alt="Studio Droptail" class="menu-back-img" />
				</button>
			</div>
		</div>
	{/if}
</div>

<script lang="ts" module>
	import { fade } from 'svelte/transition';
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

	.menu-overlay {
		position: fixed;
		inset: 0;
		z-index: 5;
		background: #c0392b;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.menu-overlay-content {
		text-align: center;
		color: #fff;
		padding: 2rem;
	}

	.menu-heading {
		font-family: 'Inter', sans-serif;
		font-weight: 700;
		font-size: clamp(2rem, 5vw, 4rem);
		line-height: 1.2;
		margin: 0;
		text-transform: uppercase;
	}

	.menu-subtext {
		font-family: 'Inter', sans-serif;
		font-weight: 400;
		font-size: clamp(0.75rem, 1.5vw, 1rem);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		margin: 0.5rem 0;
		color: rgba(255, 255, 255, 0.9);
	}

	.menu-subtext:nth-of-type(1) {
		margin-top: 2.5rem;
		margin-bottom: 2rem;
	}

	.menu-back {
		display: inline-block;
		margin-top: 3rem;
		background: none;
		border: none;
		padding: 0;
		cursor: pointer;
		transition: opacity 0.2s;
	}

	.menu-back:hover {
		opacity: 0.7;
	}

	.menu-back-img {
		width: clamp(200px, 30vw, 450px);
		height: auto;
		display: block;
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

	/* Category overlay */
	.category-overlay {
		position: fixed;
		inset: 0;
		z-index: 5;
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.category-content {
		text-align: center;
		padding: 2rem;
		max-width: 900px;
		width: 100%;
		transform: translate(0, -3%);
	}

	.category-top-label {
		font-family: 'Inter', sans-serif;
		font-weight: 700;
		font-size: 0.75rem;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		color: #000;
		margin-bottom: 2.5rem;
	}

	.category-list {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.15rem;
	}

	.category-row {
		position: relative;
		display: flex;
		justify-content: center;
		width: 100%;
	}

	a.category-name-wrapper {
		color: inherit;
		text-decoration: none;
		cursor: pointer;
	}

	.category-row.hovered .category-name {
		-webkit-text-stroke: 1.5px #001f5b;
		color: #001f5b;
	}

	.category-row.hovered .category-meta {
		color: #001f5b;
	}

	.category-row.hovered .category-name-wrapper,
	.category-row.hovered .category-meta {
		z-index: 2;
	}

	.category-image-popup {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		z-index: 1;
		pointer-events: none;
		width: clamp(280px, 35vw, 480px);
		height: auto;
	}

	.category-image-popup img {
		width: 100%;
		height: auto;
		display: block;
		object-fit: cover;
		border-radius: 4px;
	}

	.category-name-wrapper {
		position: relative;
		font-family: 'Inter', sans-serif;
		font-weight: 400;
		font-size: clamp(2rem, 5.5vw, 4.5rem);
		line-height: 1.15;
		color: #000;
		text-transform: uppercase;
		letter-spacing: -0.02em;
		white-space: nowrap;
		transition: color 0.15s, -webkit-text-stroke 0.15s;
	}

	.category-bold {
		font-weight: 700;
	}

	.category-meta {
		position: absolute;
		left: 100%;
		margin-left: 4rem;
		top: 0;
		font-family: 'Inter', sans-serif;
		font-weight: 400;
		font-size: clamp(0.5rem, 0.9vw, 0.7rem);
		color: #000;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		line-height: 1.4;
		text-align: left;
		white-space: nowrap;
		margin-top: 1.2em;
		transition: color 0.2s;
	}

	.category-home-btn {
		position: fixed;
		bottom: 4rem;
		left: 2rem;
		background: none;
		border: none;
		padding: 0;
		cursor: pointer;
		transition: opacity 0.2s;
	}

	.category-home-btn:hover {
		opacity: 0.6;
	}

	.category-home-btn img {
		width: clamp(120px, 20vw, 800px);
		height: auto;
		display: block;
	}
</style>
