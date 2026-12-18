<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
	import Rich from '$lib/components/Rich.svelte';
	import { productSlug } from '$lib/data/catalogue';

	let { data } = $props();
	const category = $derived(data.category);

	const filters = ['Edition', 'Categories', 'Designer'];
</script>

<svelte:head>
	<title>{category.titleLight.replace('.', '')}{category.titleBold.replace('.', '')} | Studio Drop Tail</title>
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
	<div class="filters">
		<span class="filter-label">Filter:</span>
		{#each filters as f}
			<button class="filter" type="button">
				{f}
				<svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M14.58 1.01a.78.78 0 0 0-1.1 0L7.8 6.69 2.1 1a.78.78 0 1 0-1.1 1.1l6.23 6.24a.78.78 0 0 0 1.1 0l6.24-6.24a.78.78 0 0 0 0-1.1Z" fill="#000" fill-opacity=".75" /></svg>
			</button>
		{/each}
	</div>

	<div class="grid">
		{#each category.products as product}
			<ProductCard {product} href="/{category.slug}/{productSlug(product)}" />
		{/each}
	</div>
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
	.filter svg {
		width: calc(16 * var(--u));
		height: auto;
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		column-gap: calc(12.5 * var(--u));
	}

	@media (max-width: 900px) {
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
		.filter svg {
			width: 12px;
		}
		.grid {
			grid-template-columns: repeat(2, 1fr);
			column-gap: 10px;
		}
	}
</style>
