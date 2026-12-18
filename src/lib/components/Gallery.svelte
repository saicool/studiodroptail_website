<script lang="ts">
	import { onMount } from 'svelte';
	import Swiper from 'swiper';
	import { Keyboard, Mousewheel, Navigation } from 'swiper/modules';
	import 'swiper/css';

	let { images, alt }: { images: string[]; alt: string } = $props();

	let container: HTMLDivElement;
	let prev: HTMLButtonElement;
	let next: HTMLButtonElement;

	// Slider modelled on the reference site: endless loop, one-second slide,
	// the next photo peeking in, arrows on the left and right edges, and
	// trackpad, mouse wheel, keyboard and swipe all move it.
	onMount(() => {
		const swiper = new Swiper(container, {
			modules: [Navigation, Keyboard, Mousewheel],
			slidesPerView: 'auto',
			spaceBetween: 0,
			loop: images.length > 2,
			speed: 1000,
			keyboard: { enabled: true },
			mousewheel: { forceToAxis: true },
			navigation: { prevEl: prev, nextEl: next }
		});
		return () => swiper.destroy();
	});
</script>

<section class="gallery" aria-label="Photos of {alt}">
	<div class="swiper" bind:this={container}>
		<div class="swiper-wrapper">
			{#each images as src, i}
				<div class="swiper-slide">
					<img {src} alt="{alt}, photo {i + 1} of {images.length}" loading={i < 2 ? 'eager' : 'lazy'} />
				</div>
			{/each}
		</div>
	</div>
	<button class="nav prev" bind:this={prev} aria-label="Previous photo"><span>←</span></button>
	<button class="nav next" bind:this={next} aria-label="Next photo"><span>→</span></button>
</section>

<style>
	.gallery {
		position: relative;
		height: calc(842 * var(--u));
	}
	.swiper {
		height: 100%;
	}
	.swiper-slide {
		/* Each photo keeps its own shape: same height, natural width, never cropped */
		width: auto;
		height: 100%;
		padding-left: calc(7.8 * var(--u));
	}
	.swiper-slide img {
		display: block;
		height: 100%;
		width: auto;
		user-select: none;
	}
	.nav {
		position: absolute;
		top: 15%;
		bottom: 15%;
		z-index: 2;
		width: calc(104 * var(--u));
		min-width: 48px;
		display: flex;
		align-items: center;
		justify-content: center;
		background: none;
		border: 0;
		cursor: pointer;
		font: 400 calc(38 * var(--u)) 'Inter', sans-serif;
		color: #000;
		opacity: 0;
		transition: opacity 0.2s;
	}
	.gallery:hover .nav,
	.nav:focus-visible {
		opacity: 1;
	}
	.nav span {
		background: rgba(255, 255, 255, 0.85);
		padding: 2px 10px;
	}
	.prev {
		left: 0;
	}
	.next {
		right: 0;
	}
	.nav:global(.swiper-button-disabled) {
		display: none;
	}
	@media (max-width: 900px) {
		.gallery {
			height: 66vw;
		}
		.swiper-slide {
			padding-left: 8px;
		}
		.nav {
			display: none;
		}
	}
</style>
