<script lang="ts">
	import { onMount } from 'svelte';
	import SiteMenu from '$lib/components/SiteMenu.svelte';
	import Banner from '$lib/components/Banner.svelte';
	import MenuButton from '$lib/components/MenuButton.svelte';


	let menuOpen = $state(false);
	let scrollContainer: HTMLDivElement;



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

<div class="page">
	<div class="banner-slot"><Banner /></div>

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
