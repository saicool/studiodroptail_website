<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
	import Rich from '$lib/components/Rich.svelte';
	import { tick } from 'svelte';
	import { dropdown, panel, reveal } from '$lib/motion';
	import { productSlug } from '$lib/data/catalogue';

	let { data } = $props();
	const category = $derived(data.category);

	type Key = 'edition' | 'artForm' | 'designer';
	const filters: { label: string; key: Key }[] = [
		{ label: 'Edition', key: 'edition' },
		{ label: 'Categories', key: 'artForm' },
		{ label: 'Designer', key: 'designer' }
	];

	let open = $state<Key | null>(null);
	let selected = $state<Partial<Record<Key, string>>>({});

	const options = (key: Key) =>
		[...new Set(category.products.map((p) => p[key]).filter(Boolean) as string[])].sort();

	const shown = $derived(
		category.products.filter((p) =>
			(Object.entries(selected) as [Key, string][]).every(([k, v]) => !v || p[k] === v)
		)
	);

	function choose(key: Key, value: string | undefined) {
		selected = { ...selected, [key]: value };
		open = null;
	}

	// Phones: one Filter button opens a full-screen panel with all three filters
	let sheetOpen = $state(false);
	let sheet: HTMLDivElement | undefined = $state();
	let sheetButton: HTMLButtonElement;
	const active = $derived(Object.values(selected).filter(Boolean).length);
	const pieces = $derived(`${shown.length} ${shown.length === 1 ? 'piece' : 'pieces'}`);

	async function openSheet() {
		sheetOpen = true;
		await tick();
		sheet?.focus();
	}
	async function closeSheet() {
		sheetOpen = false;
		await tick();
		sheetButton.focus({ preventScroll: true });
		// A shorter list can leave you far below it, so go back to its start
		if (sheetButton.getBoundingClientRect().top < 84) sheetButton.scrollIntoView({ behavior: 'smooth' });
	}
	$effect(() => {
		if (!sheetOpen) return;
		document.documentElement.style.overflow = 'hidden';
		return () => (document.documentElement.style.overflow = '');
	});
</script>

<svelte:window
	onclick={() => (open = null)}
	onkeydown={(e) => sheetOpen && e.key === 'Escape' && closeSheet()}
/>

<svelte:head>
	<title>STUDIO DROPTAIL • {(category.titleLight + category.titleBold).replace(/\./g, '').trim()}</title>
</svelte:head>

<section class="hero reveal reveal-fade" use:reveal>
	<h1>{category.titleLight}<strong>{category.titleBold}</strong></h1>
	<div class="intro">
		{#each category.intro as paragraph}
			<p><Rich text={paragraph} /></p>
		{/each}
	</div>
</section>

<section class="listing">
	<div class="filters reveal reveal-fade" use:reveal>
		<span class="filter-label">Filter:</span>
		{#each filters as f}
			<div class="filter-wrap">
			<button
				class="filter"
				type="button"
				aria-expanded={open === f.key}
				onclick={(e) => {
					e.stopPropagation();
					open = open === f.key ? null : f.key;
				}}
			>
				{selected[f.key] ?? f.label}
				<svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M14.58 1.01a.78.78 0 0 0-1.1 0L7.8 6.69 2.1 1a.78.78 0 1 0-1.1 1.1l6.23 6.24a.78.78 0 0 0 1.1 0l6.24-6.24a.78.78 0 0 0 0-1.1Z" fill="#000" fill-opacity=".75" /></svg>
			</button>
			{#if open === f.key}
				<ul class="dropdown" transition:dropdown>
					<li><button type="button" class:active={!selected[f.key]} onclick={() => choose(f.key, undefined)}>All</button></li>
					{#each options(f.key) as o}
						<li><button type="button" class:active={selected[f.key] === o} onclick={() => choose(f.key, o)}>{o}</button></li>
					{/each}
				</ul>
			{/if}
			</div>
		{/each}
	</div>

	<div class="filter-bar reveal reveal-fade" use:reveal>
		<button type="button" aria-haspopup="dialog" onclick={openSheet} bind:this={sheetButton}>Filter{active ? ` (${active})` : ''}</button>
		<span>{pieces}</span>
	</div>

	<div class="grid">
		<!-- A new choice of filter lets the whole grid glide in again -->
		{#key selected}
			{#each shown as product, i (product.number)}
				<ProductCard {product} href="/{category.slug}/{productSlug(product)}" order={Math.min(i, 7)} />
			{/each}
		{/key}
	</div>
</section>

{#if sheetOpen}
	<div class="sheet" role="dialog" aria-modal="true" aria-label="Filter" tabindex="-1" bind:this={sheet} transition:panel>
		<div class="sheet-top">
			<h2>Filter</h2>
			<button type="button" onclick={closeSheet}>Close</button>
		</div>
		<div class="sheet-groups">
			{#each filters as f}
				{#if options(f.key).length}
					<section>
						<h3>{f.label}</h3>
						<button type="button" class:active={!selected[f.key]} aria-pressed={!selected[f.key]} onclick={() => choose(f.key, undefined)}>All</button>
						{#each options(f.key) as o}
							<button type="button" class:active={selected[f.key] === o} aria-pressed={selected[f.key] === o} onclick={() => choose(f.key, o)}>{o}</button>
						{/each}
					</section>
				{/if}
			{/each}
		</div>
		<div class="sheet-bottom">
			<button type="button" onclick={() => (selected = {})}>Clear</button>
			<button type="button" class="show" onclick={closeSheet}>Show {pieces}</button>
		</div>
	</div>
{/if}

<style>
	.hero {
		padding: 0 var(--pad);
	}
	h1 {
		padding: calc(39 * var(--u)) 0;
		font: 400 calc(67.6 * var(--u)) / 1 'Inter', sans-serif;
		letter-spacing: 0;
	}
	h1 strong {
		font-weight: 700;
	}
	.intro {
		max-width: calc(1247 * var(--u));
		padding: calc(76.9 * var(--u)) 0 calc(31.2 * var(--u));
		font: 400 calc(38.8 * var(--u)) / calc(48 * var(--u)) 'Inter', sans-serif;
	}
	.intro p + p {
		margin-top: calc(48 * var(--u));
	}

	.listing {
		padding: calc(51.6 * var(--u)) var(--pad) 36px;
	}
	.filters {
		display: flex;
		align-items: center;
		min-height: calc(56 * var(--u));
		margin-bottom: calc(46.8 * var(--u));
		font: 400 calc(21.3 * var(--u)) / calc(32.76 * var(--u)) 'Mansalva', cursive;
		letter-spacing: calc(0.624 * var(--u));
	}
	.filter-label {
		width: calc(88 * var(--u));
	}
	.filter {
		display: inline-flex;
		align-items: center;
		gap: calc(12 * var(--u));
		margin-right: calc(55 * var(--u));
		background: none;
		border: 0;
		cursor: pointer;
		font: inherit;
		letter-spacing: inherit;
		color: #000;
	}
	.filter-wrap {
		position: relative;
	}
	.dropdown {
		position: absolute;
		top: 100%;
		left: 0;
		z-index: 10;
		min-width: 100%;
		list-style: none;
		padding: 8px 0;
		background: #fff;
		border: 1px solid #000;
		white-space: nowrap;
	}
	.dropdown button {
		display: block;
		width: 100%;
		padding: 2px 14px;
		text-align: left;
		background: none;
		border: 0;
		cursor: pointer;
		font: inherit;
		letter-spacing: inherit;
		color: #000;
	}
	.dropdown button:hover,
	.dropdown button.active {
		text-decoration: underline;
	}
	.filter svg {
		width: calc(16 * var(--u));
		height: auto;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		column-gap: calc(12.5 * var(--u));
	}

	/* The one-button filter and its panel are for phones only */
	.filter-bar,
	.sheet {
		display: none;
	}

	/* Phones, like delvisunlimited.it: shorter intro, one Filter button, bigger products */
	@media (max-width: 900px) {
		h1 {
			padding: 28px 0 0;
			font-size: clamp(27px, 8.7vw, 56px);
			line-height: 1.05;
			white-space: nowrap;
		}
		.intro {
			max-width: 640px;
			padding: 24px 0 0;
			font-size: 16px;
			line-height: 22px;
		}
		.intro p + p {
			margin-top: 12px;
		}
		.listing {
			padding-top: 28px;
		}
		.filters {
			display: none;
		}
		.filter-bar {
			display: flex;
			align-items: center;
			justify-content: space-between;
			margin-bottom: 12px;
			font: 400 16px / 24px 'Mansalva', cursive;
			letter-spacing: 0.03em;
		}
		.filter-bar button {
			scroll-margin-top: 96px;
			padding: 10px 24px 10px 0;
			background: none;
			border: 0;
			font: inherit;
			letter-spacing: inherit;
			color: #000;
			text-decoration: underline;
			text-underline-offset: 0.25em;
		}
		.grid {
			grid-template-columns: repeat(2, 1fr);
			column-gap: 8px;
		}
		.sheet {
			position: fixed;
			inset: 0;
			z-index: 90; /* above the header and Menu button */
			display: flex;
			flex-direction: column;
			background: #fff;
			outline: none;
		}
		.sheet button {
			background: none;
			border: 0;
			border-radius: 0;
			color: #000;
			cursor: pointer;
		}
		.sheet-top {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 20px 16px 12px;
		}
		.sheet-top h2 {
			font: 400 32px / 40px 'Inter', sans-serif;
		}
		.sheet-top button {
			padding: 12px 0 12px 24px;
			font: 400 16px / 20px 'Inter', sans-serif;
		}
		.sheet-groups {
			flex: 1;
			overflow-y: auto;
			overscroll-behavior: contain;
			padding: 8px 16px 24px;
		}
		.sheet-groups section + section {
			margin-top: 28px;
		}
		.sheet-groups h3 {
			margin-bottom: 6px;
			font: 400 14px / 20px 'Inter', sans-serif;
			text-transform: uppercase;
			color: rgba(0, 0, 0, 0.6);
		}
		.sheet-groups button {
			display: block;
			width: 100%;
			padding: 10px 0;
			text-align: left;
			font: 400 18px / 24px 'Inter', sans-serif;
		}
		.sheet-groups button.active {
			font-weight: 600;
			text-decoration: underline;
			text-underline-offset: 0.2em;
		}
		.sheet-bottom {
			display: flex;
			gap: 8px;
			padding: 12px 16px max(16px, env(safe-area-inset-bottom));
			border-top: 1px solid #000;
		}
		.sheet-bottom button {
			flex: 1;
			min-height: 48px;
			border: 1px solid #000;
			font: 400 16px / 20px 'Inter', sans-serif;
		}
		.sheet-bottom button.show {
			background: #000;
			color: #fff;
		}
	}
</style>
