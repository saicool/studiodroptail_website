<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
	import Rich from '$lib/components/Rich.svelte';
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
</script>

<svelte:window onclick={() => (open = null)} />

<svelte:head>
	<title>STUDIO DROPTAIL • {(category.titleLight + category.titleBold).replace(/\./g, '').trim()}</title>
</svelte:head>

<section class="hero">
	<h1>{category.titleLight}<strong>{category.titleBold}</strong></h1>
	<div class="intro">
		{#each category.intro as paragraph}
			<p><Rich text={paragraph} /></p>
		{/each}
	</div>
</section>

<section class="listing">
	{#if category.products.length > 1}
	<div class="filters">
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
				<ul class="dropdown">
					<li><button type="button" class:active={!selected[f.key]} onclick={() => choose(f.key, undefined)}>All</button></li>
					{#each options(f.key) as o}
						<li><button type="button" class:active={selected[f.key] === o} onclick={() => choose(f.key, o)}>{o}</button></li>
					{/each}
				</ul>
			{/if}
			</div>
		{/each}
	</div>

	{/if}

	{#if category.products.length === 1}
		<!-- A category with a single piece shows it large: two views side by side -->
		{@const piece = category.products[0]}
		<a class="feature" href="/{category.slug}/{productSlug(piece)}">
			<span class="views">
				{#each [piece.image, piece.hoverImage].filter(Boolean) as src, i}
					<img {src} alt={i ? '' : piece.name} />
				{/each}
			</span>
			<span class="feature-caption">
				<span class="feature-name">{piece.name}</span>
				{#if piece.designer}<span>{piece.designer}</span>{/if}
				{#if piece.artForm}<span class="kind">{piece.artForm}</span>{/if}
			</span>
		</a>
	{:else}
	<div class="grid" style:--columns={category.columns ?? 4}>
		{#each shown as product (product.number)}
			<ProductCard {product} href="/{category.slug}/{productSlug(product)}" />
		{/each}
	</div>
	{/if}
</section>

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
		grid-template-columns: repeat(var(--columns), 1fr);
		column-gap: calc(12.5 * var(--u));
	}

	.feature {
		display: block;
		color: #000;
		text-decoration: none;
	}
	/* Both photos share one height and are shown whole, the main one wider */
	.views {
		display: grid;
		grid-template-columns: 1.48fr 1fr;
		gap: calc(12.5 * var(--u));
	}
	.views img {
		display: block;
		width: 100%;
		height: calc(942 * var(--u));
		object-fit: contain;
	}
	.feature-caption {
		display: flex;
		flex-direction: column;
		padding: calc(25.5 * var(--u)) 0 calc(26.5 * var(--u));
		font: 400 calc(23.4 * var(--u)) / calc(30.42 * var(--u)) 'Inter', sans-serif;
	}
	.kind {
		color: rgba(0, 0, 0, 0.6);
	}
	.feature:hover .feature-name {
		text-decoration: underline;
	}

	@media (max-width: 900px) {
		.views {
			grid-template-columns: 1fr;
			gap: 10px;
		}
		.views img {
			height: auto;
		}
		.feature-caption {
			padding: 10px 0 18px;
			font-size: 14px;
			line-height: 19px;
		}
		h1 {
			padding: 24px 0 8px;
			font-size: 36px;
		}
		.intro {
			padding: 16px 0;
			font-size: 18px;
			line-height: 25px;
		}
		.intro p + p {
			margin-top: 18px;
		}
		.listing {
			padding-top: 16px;
		}
		.filters {
			font-size: 16px;
			line-height: 24px;
			margin-bottom: 16px;
		}
		.filter-label {
			width: auto;
			margin-right: 16px;
		}
		.filter {
			margin-right: 16px;
			gap: 6px;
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
			width: 12px;
		}
		.grid {
			grid-template-columns: repeat(2, 1fr);
			column-gap: 10px;
		}
	}
</style>
