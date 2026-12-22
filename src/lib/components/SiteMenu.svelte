<script lang="ts">
	import { onMount } from 'svelte';
	import { fade } from 'svelte/transition';
	import PhoneDetails from './PhoneDetails.svelte';
	import { afterNavigate } from '$app/navigation';
	import { art } from '$lib/data/art';
	import { rugs } from '$lib/data/rugs';

	// Counts come straight from the product lists, so they stay right when pieces are added.
	// "Collections" = number of different designers; all pieces with no designer together count as one.
	const collectionsIn = (list: { designer: string }[]) =>
		new Set(list.map((p) => p.designer.trim().toLowerCase())).size;

	// The site menu (category list). Opens from the homepage logo and from every Menu button.
	let { open = $bindable(false) }: { open?: boolean } = $props();
	let hoveredCategory = $state<number | null>(null);

	// Picking a page in the menu always closes the menu, even when you are already on that page
	afterNavigate(() => {
		open = false;
		hoveredCategory = null;
	});

	// Phones: the page behind the open menu stays still
	$effect(() => {
		if (!open || !window.matchMedia('(max-width: 900px)').matches) return;
		document.documentElement.style.overflow = 'hidden';
		return () => (document.documentElement.style.overflow = '');
	});

	// Hover photos are 4:5 copies in static/menu, up to 960px wide (they show at a quarter of the screen width).
	const categories = [
		{ name: 'ARTISANAL ', bold: 'RUGS', collections: collectionsIn(rugs), products: rugs.length, image: '/menu/rugs.webp', href: '/artisanal-rugs' },
		{ name: '', bold: 'ART', suffix: ' & SCULPTURES', collections: collectionsIn(art), products: art.length, image: '/menu/art.webp', href: '/art-and-sculptures' },
		{ name: 'FINE ', bold: 'FURNITURE', collections: 0, products: 0, image: '/menu/furniture.webp', href: '/fine-furniture' },
		{ name: '', bold: 'TEXT', suffix: 'ILES', collections: 0, products: 0, image: '/menu/textiles.webp', href: '/textiles' },
		{ name: '', bold: 'CULTUR', suffix: 'AL CRAFTS', collections: 0, products: 0, image: '/menu/crafts.webp', href: '/cultural-crafts' },
		{ name: '', bold: 'LIGHTS', collections: 0, products: 0, image: null, href: '/lights' }
	] as { name: string; bold: string; suffix?: string; collections: number; products: number; image: string | null; href: string }[];

	// Hover photos are for computers with a mouse only; phones never show or download them
	const canHover = () => window.matchMedia('(hover: hover) and (min-width: 901px)').matches;

	// A 16px version of each photo, shown blurred until the real one is there (as on cc-tapis.com)
	const blurred: Record<string, string> = {
		'/menu/rugs.webp': 'data:image/webp;base64,UklGRq4AAABXRUJQVlA4IKIAAADwAwCdASoQABQAPtFUo0uoJKMhsAgBABoJbACdAB6QT7ICRxFRBqIAAP7Tyw6XR3Z94/c6Sx1/E8k3KPbhejafEk1Fdmp9gyQogBGXeNpB1bYSfXMkENbiSxQA5HR3dlTAkycO9o32pV8Mv6/VhXN1ZVRj+xNwS09peP7l5T6gZi4ymbtooynHINDu35KhBHIymSLoDJ73G3Ub7yGH8odSAAA=',
		'/menu/art.webp': 'data:image/webp;base64,UklGRoIAAABXRUJQVlA4IHYAAABwBACdASoQABQAPtFUo0uoJKMhsAgBABoJZQC7AYuu4I30j3WHPnFbzX7cAAD+9hB5iGoY9MDkMxMlWdRl2G2mS38cM15cv0PE6HNGxp6u8l3hQqGPbcEQDrMIL/MzC5WV9NmfnaZ+jd5BPjqh/dMwsuW7gAAA',
		'/menu/furniture.webp': 'data:image/webp;base64,UklGRoIAAABXRUJQVlA4IHYAAADwAwCdASoQABQAPtFWo0uoJKMhsAgBABoJaQAD5GoNyq8E7e6dYigAAP7eiGJJ6Uqldm0YsUovWlAxAFlyrXzh504PeOhK/g/vhkxv9Z2+9GKbyrVq8fCPxe6DVcaaNWOno9DD/7z/byk0LIyHgWvfipHU5AAA',
		'/menu/textiles.webp': 'data:image/webp;base64,UklGRo4AAABXRUJQVlA4IIIAAAAwBACdASoQABQAPtFUo0uoJKMhsAgBABoJQBOmUABR1KTQvx75wnOtKgAA/d7pwRlvISMa4sWbOjcUDrOzxs+uAfpcg5SXyH/ssMF0m+DYDTAiqCGCNMYJeOGzJ2XJYYEtfL7ZH4k0bELmPSVM8Wx9M3UBsPSuU3eYfOMiqYFUwAAA',
		'/menu/crafts.webp': 'data:image/webp;base64,UklGRqwAAABXRUJQVlA4IKAAAACwBACdASoQABQAPtFUo0uoJKMhsAgBABoJbACdL1yVhi5jPx+vSzmHKCBh/EAAAPKM1Ld4xCqxsAYNsKU1yIWUChwcRPyH9k3D79Tcq36dJFIfcCRZowslxa1UduC61PihJ6r7c6bnNKVteSq5z8XB4X6Gll9ujFHt/L51NCDrvlj7sVrZk1sJconSR3nyDpVOafSRXhOT5kt2pIo15AAA'
	};
	let loaded = $state<Record<string, boolean>>({});

	// Fetch them once the page itself has finished loading, so each one shows the moment you point at it
	let preloaded: HTMLImageElement[] = [];
	onMount(() => {
		if (!canHover()) return;
		const preload = () => {
			preloaded = categories.flatMap(({ image }) => {
				if (!image) return [];
				const img = new Image();
				img.src = image;
				img.decode().catch(() => {});
				return [img];
			});
		};
		if (document.readyState === 'complete') return preload();
		window.addEventListener('load', preload, { once: true });
		return () => window.removeEventListener('load', preload);
	});
</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (open = false)} />

	{#if open}
		<div class="category-overlay" transition:fade>
			<div class="category-content">
				<p class="category-top-label">₹$ MONEY MAKING PAGE $£</p>
				<div class="category-list">
					{#each categories as cat, i}
						<div
							class="category-row"
							class:hovered={hoveredCategory === i}
							role="listitem"
						>
							{#if cat.image && hoveredCategory === i}
								<div class="category-image-popup">
									<img src={cat.image} alt="" onload={() => (loaded[cat.image!] = true)} />
									{#if !loaded[cat.image]}
										<div class="category-image-blur" out:fade={{ duration: 300 }}><img src={blurred[cat.image]} alt="" /></div>
									{/if}
								</div>
							{/if}
							<a
								href={cat.href}
								class="category-name-wrapper"
								onpointerenter={(e) => { if (e.pointerType === 'mouse' && canHover()) hoveredCategory = i; }}
								onpointerleave={() => (hoveredCategory = null)}
							>
								<span class="category-name">
									{#if cat.name}{cat.name}{/if}<span class="category-bold">{cat.bold}</span>{#if cat.suffix}{cat.suffix}{/if}
								</span>
								<span class="category-meta">
									({cat.collections} {cat.collections === 1 ? 'COLLECTION' : 'COLLECTIONS'},<br/>{' '}{cat.products} {cat.products === 1 ? 'PRODUCT' : 'PRODUCTS'})
								</span>
							</a>
						</div>
					{/each}
				</div>
				<!-- Phones only: on a computer the About page opens from the homepage logo -->
				<div class="menu-links">
					<a href="/about">About &amp; contacts</a>
					<a href="https://www.instagram.com/studiodroptail/" target="_blank" rel="noopener noreferrer">Instagram</a>
				</div>
				<div class="menu-details"><PhoneDetails /></div>
			</div>
			<!-- Same logo, same place as the header on the product pages -->
			<a class="menu-logo" href="/" aria-label="Studio Droptail home" onclick={() => (open = false)}>
				<picture>
					<source media="(max-width: 900px)" srcset="/brand/logo-stacked.svg" />
					<img src="/brand/logo-inline.svg" alt="Studio Droptail" width="310" height="27" />
				</picture>
			</a>
		</div>
	{/if}

<style>
	/* Category overlay */
	.category-overlay {
		/* Same design-pixel unit as the product pages (Figma is 1920px wide) */
		--u: clamp(0.62px, calc(100vw / 1920), 1px);
		position: fixed;
		/* Starts under the 20px banner, which stays visible */
		inset: 20px 0 0 0;
		/* Centre the list in the space between the logo and the footer */
		padding-top: calc(96 * var(--u));
		padding-bottom: 46px; /* clear the footer */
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

	/* Hover copied from the name list on cc-tapis.com/designers: at once, with no fade, the name turns
	   blue and a 4:5 photo a quarter of the screen wide appears behind it, over the other names.
	   The counts keep their colour and don't react. */
	.category-row.hovered .category-name {
		color: #0005f5;
	}

	.category-row.hovered .category-name-wrapper {
		z-index: 2;
	}

	.category-image-popup {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
		z-index: 1;
		pointer-events: none;
		width: 25vw;
		aspect-ratio: 4 / 5;
		overflow: hidden;
	}

	.category-image-popup img {
		width: 100%;
		height: 100%;
		display: block;
		object-fit: cover;
	}

	.category-image-blur {
		position: absolute;
		inset: 0;
	}
	.category-image-blur img {
		filter: blur(12px);
		transform: scale(1.2);
	}

	.category-name-wrapper {
		position: relative;
		font-family: 'Inter', sans-serif;
		font-weight: 400;
		--name-size: clamp(2rem, 5.5vw, 4.5rem);
		font-size: var(--name-size);
		line-height: 1.15;
		color: #000;
		text-transform: uppercase;
		letter-spacing: -0.02em;
		white-space: nowrap;
	}

	.category-bold {
		font-weight: 700;
	}

	.category-meta {
		position: absolute;
		/* Right beside the name, level with the top of its capitals, as on cc-tapis.com/designers.
		   (0.02em makes up for the name's tight letter spacing; the rest is where Inter's capitals start.) */
		left: calc(100% + 4px + 0.02 * var(--name-size));
		top: calc(0.2115 * var(--name-size));
		font-family: 'Inter', sans-serif;
		font-weight: 400;
		font-size: clamp(0.5rem, 0.9vw, 0.7rem);
		color: #000;
		text-transform: uppercase;
		letter-spacing: 0.05em;
		line-height: 1.2;
		text-align: left;
		white-space: nowrap;
		margin-top: -0.2365em;
		pointer-events: none;
	}

	.menu-links {
		display: none;
	}

	.menu-logo {
		position: absolute;
		left: 50%;
		top: calc(59 * var(--u));
		transform: translateX(-50%);
		display: block;
		line-height: 0;
	}
	.menu-logo img {
		width: calc(310 * var(--u));
		height: auto;
	}

	@media (max-width: 900px) {
		.category-overlay {
			--u: 1px;
			display: block;
			padding: 64px 0 0;
		}
		/* Phones: one left-aligned list, each count under its name; scrolls if the screen is short */
		.category-content {
			display: flex;
			flex-direction: column;
			height: 100%;
			max-width: none;
			padding: 28px 16px 20px;
			text-align: left;
			overflow-y: auto;
			overscroll-behavior: contain;
		}
		.category-top-label {
			margin-bottom: 24px;
			font-size: 11px;
		}
		.category-list {
			align-items: stretch;
			gap: 0;
		}
		.category-row {
			justify-content: flex-start;
		}
		.category-name-wrapper {
			display: block;
			width: 100%;
			padding: 9px 0;
			font-size: clamp(28px, 9.2vw, 52px);
			line-height: 1.05;
		}
		.category-meta {
			position: static;
			display: block;
			margin: 5px 0 0;
			font-size: 11px;
			line-height: 1.4;
		}
		.category-meta br {
			display: none;
		}
		.menu-links {
			display: flex;
			flex-wrap: wrap;
			gap: 4px 28px;
			margin-top: 24px;
			font: 400 16px / 20px 'Inter', sans-serif;
		}
		.menu-details {
			margin-top: auto; /* at the bottom of the screen when there is room */
			padding-top: 32px;
		}
		.menu-links a {
			padding: 12px 0;
			color: #000;
			text-underline-offset: 0.2em;
		}
		.menu-logo {
			left: 16px;
			top: 32px;
			transform: translateY(-50%);
		}
		.menu-logo img {
			width: 134px;
			height: 37px;
		}
	}
</style>
