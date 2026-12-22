<script lang="ts">
	import { onMount, tick } from 'svelte';
	import Swiper from 'swiper';
	import { Keyboard, Mousewheel, Navigation } from 'swiper/modules';
	import 'swiper/css';
	import { reveal, soft } from '$lib/motion';
	import photoSizes from 'virtual:photo-sizes';

	let { images, alt }: { images: string[]; alt: string } = $props();

	// A gallery entry ending in .mp4 is a video: it plays silently on a loop,
	// with a still from its first frame (same name, .webp) shown while it loads.
	const isVideo = (src: string) => src.endsWith('.mp4');
	const poster = (src: string) => src.replace(/\.mp4$/, '.webp');

	// The slider loops when there are more than two photos. As on the reference site, the photos are
	// then in the row twice, so there is always one ready on both sides, even on very wide screens.
	const loop = $derived(images.length > 2);
	const slides = $derived(loop ? [...images, ...images] : images);

	let container: HTMLDivElement;
	let prev: HTMLButtonElement;
	let next: HTMLButtonElement;
	let modal: HTMLDivElement | undefined = $state();
	let openAt: number | null = $state(null);
	let mounted = $state(false); // once the page is up, fetch all photos so none appears mid-slide
	let current = $state(1); // shown as "1 / 6" on phones only

	// Clicking a photo opens a full-screen view (as on the reference site):
	// all photos stacked on white, scrolled to the one clicked, each shown whole.
	async function openModal(index: number) {
		openAt = index;
		document.documentElement.style.overflow = 'hidden';
		await tick();
		modal?.querySelectorAll('img, video')[index]?.scrollIntoView({ block: 'center' });
		modal?.focus();
	}
	function closeModal() {
		openAt = null;
		document.documentElement.style.overflow = '';
	}

	// Slider modelled on the reference site: endless loop, one-second slide,
	// the next photo peeking in. Dragging, swiping, the trackpad, the arrow keys and a click
	// near the left or right edge all move it; no arrows are drawn on the photos.
	onMount(() => {
		mounted = true;
		const swiper = new Swiper(container, {
			modules: [Navigation, Keyboard, Mousewheel],
			slidesPerView: 'auto',
			spaceBetween: 0,
			loop,
			speed: 1000,
			keyboard: { enabled: true },
			mousewheel: { forceToAxis: true },
			navigation: { prevEl: prev, nextEl: next },
			// These two let a drag start on the edge buttons as well as on the photos
			touchEventsTarget: 'container',
			focusableElements: 'input, select, textarea',
			on: {
				realIndexChange: (s) => void (current = (s.realIndex % images.length) + 1)
			}
		});
		// The browser's own click, not Swiper's: on phones Swiper reports the tap a moment before the
		// browser does, so the browser's click then landed on the opened photo and closed it again.
		// (Swiper already blocks the click that follows a swipe.)
		const onClick = (e: MouseEvent) => {
			const slide = (e.target as HTMLElement).closest<HTMLElement>('.swiper-slide');
			if (slide) openModal(Number(slide.dataset.index));
		};
		container.addEventListener('click', onClick);
		return () => {
			container.removeEventListener('click', onClick);
			swiper.destroy();
			closeModal();
		};
	});
</script>

<section class="gallery reveal reveal-fade" use:reveal aria-label="Photos of {alt}">
	<div class="swiper" bind:this={container}>
		<div class="swiper-wrapper">
			{#each slides as src, n}
				{@const i = n % images.length}
				{@const copy = n >= images.length}
				<div class="swiper-slide" data-index={i} aria-hidden={copy || undefined}>
					{#if isVideo(src)}
						<video {src} poster={poster(src)} width="720" height="1280" autoplay muted loop playsinline preload="metadata" aria-label="{alt}, video"></video>
					{:else}
						<img
							{src}
							alt={copy ? '' : `${alt}, photo ${i + 1} of ${images.length}`}
							width={photoSizes[src]?.[0]}
							height={photoSizes[src]?.[1]}
							loading={mounted || n < 2 ? 'eager' : 'lazy'}
							draggable="false"
						/>
					{/if}
				</div>
			{/each}
		</div>
		<!-- Unseen: they only make the edges clickable. Inside the slider, so a drag can start on them too. -->
		<button class="nav prev" bind:this={prev} aria-label="Previous photo"></button>
		<button class="nav next" bind:this={next} aria-label="Next photo"></button>
	</div>
	{#if images.length > 1}<p class="count" aria-hidden="true">{current} / {images.length}</p>{/if}
</section>

<svelte:window onkeydown={(e) => openAt !== null && e.key === 'Escape' && closeModal()} />

{#if openAt !== null}
	<div class="modal" role="dialog" aria-modal="true" aria-label="Photos of {alt}" tabindex="-1" bind:this={modal} transition:soft={{ duration: 250 }}>
		<button class="close" onclick={closeModal} aria-label="Close">
			<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M1 1l16 16M17 1L1 17" stroke="#000" stroke-width="1.2" /></svg>
		</button>
		{#each images as src, i}
			<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
			{#if isVideo(src)}
				<video {src} poster={poster(src)} width="720" height="1280" autoplay muted loop playsinline aria-label="{alt}, video" onclick={closeModal}></video>
			{:else}
				<img {src} alt="{alt}, photo {i + 1} of {images.length}" onclick={closeModal} />
			{/if}
		{/each}
	</div>
{/if}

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
	.swiper-slide img,
	.swiper-slide video {
		display: block;
		cursor: zoom-in;
		height: 100%;
		width: auto;
		user-select: none;
	}
	.count {
		display: none;
	}
	.nav {
		position: absolute;
		top: 15%;
		bottom: 15%;
		z-index: 2;
		width: calc(104 * var(--u));
		min-width: 48px;
		padding: 0;
		background: none;
		border: 0;
		cursor: ew-resize;
	}
	.nav:focus-visible {
		outline: 2px solid #000;
		outline-offset: -6px;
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
	.modal {
		position: fixed;
		inset: 0;
		z-index: 100;
		overflow-y: auto;
		background: #fff;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 18px;
		padding: 18px 0;
		outline: none;
	}
	.modal img,
	.modal video {
		display: block;
		flex: none;
		max-width: 83vw;
		max-height: calc(100vh - 36px);
		width: auto;
		height: auto;
		cursor: zoom-out;
	}
	.close {
		position: fixed;
		top: 26px;
		right: 58px;
		width: 44px;
		height: 44px;
		border-radius: 50%;
		border: 1px solid rgba(0, 0, 0, 0.15);
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
		cursor: pointer;
		z-index: 1;
	}
	.close:hover {
		transform: scale(1.07);
	}
	@media (max-width: 900px) {
		.modal img,
		.modal video {
			max-width: 100vw;
		}
		.close {
			top: 12px;
			right: 12px;
		}
		/* Phones: one large photo at a time with the next one peeking in, never cropped */
		.gallery {
			height: auto;
		}
		.swiper {
			height: min(104vw, 70vh);
		}
		.swiper-slide {
			padding-left: 8px;
		}
		.swiper-slide img,
		.swiper-slide video {
			max-width: calc(100vw - 48px);
			object-fit: contain;
		}
		.count {
			display: block;
			padding: 10px 16px 0;
			font: 400 13px / 16px 'Inter', sans-serif;
			font-variant-numeric: tabular-nums;
		}
		.nav {
			display: none;
		}
	}
</style>
