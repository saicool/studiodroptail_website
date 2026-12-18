<script lang="ts">
	import ProductCard from '$lib/components/ProductCard.svelte';
	import { productSlug } from '$lib/data/catalogue';

	let { data } = $props();
	const { category, product, related } = $derived(data);
	const gallery = $derived(
		product.gallery ?? ([product.image, product.hoverImage].filter(Boolean) as string[])
	);
	const slides = $derived(gallery.length ? gallery : [null, null]);
</script>

<svelte:head>
	<title>{product.name} by {product.designer} | Studio Drop Tail</title>
</svelte:head>

<section class="gallery" aria-label="Gallery">
	{#each slides as src, i}
		<div class="slide">
			{#if src}<img {src} alt="{product.name}, photo {i + 1}" loading={i === 0 ? 'eager' : 'lazy'} />{/if}
		</div>
	{/each}
</section>

<section class="info">
	<h1>{product.name}</h1>
	<p class="designer">By {product.designer}</p>

	{#if product.description}
		<p class="description">{product.description}</p>
	{/if}

	<dl class="specs">
		{#if product.artForm}
			<dt>Art form:</dt>
			<dd><a href="/{category.slug}">{product.artForm}</a></dd>
		{/if}
		{#if product.edition}
			<dt>Edition:</dt>
			<dd>{product.edition}</dd>
		{/if}
		{#if product.year}
			<dt>Year:</dt>
			<dd>{product.year}</dd>
		{/if}
		{#if product.size}
			<dt class="tall">Size:</dt>
			<dd>{#each product.size as line, i}{#if i}<br />{/if}{line}{/each}</dd>
		{/if}
		{#if product.material}
			<dt>Material:</dt>
			<dd>{product.material}</dd>
		{/if}
		<dt>Price:</dt>
		<dd>Upon request, please contact <a href="mailto:info@studiodroptail.com?subject={encodeURIComponent(product.name)}">info@studiodroptail.com</a></dd>
		<dt>Technical sheet:</dt>
		<dd>
			{#if product.technicalSheet}<a href={product.technicalSheet} download>Download</a>{:else}<a href="mailto:info@studiodroptail.com?subject={encodeURIComponent('Technical sheet: ' + product.name)}">Download</a>{/if}
		</dd>
	</dl>
</section>

{#if category.story}
	<section class="story">
		<figure>
			<div class="story-media">
				{#if category.story.image}<img src={category.story.image} alt="" loading="lazy" />{/if}
			</div>
			<figcaption>{category.story.caption}</figcaption>
		</figure>
		<p>{category.story.text}</p>
	</section>
{/if}

{#if related.length}
	<section class="related">
		<h2>Related products</h2>
		<div class="grid">
			{#each related as p}
				<ProductCard product={p} href="/{category.slug}/{productSlug(p)}" />
			{/each}
		</div>
	</section>
{/if}

<style>
	.gallery {
		display: flex;
		overflow-x: auto;
		scroll-snap-type: x mandatory;
		scrollbar-width: none;
	}
	.gallery::-webkit-scrollbar {
		display: none;
	}
	.slide {
		flex: none;
		width: calc(1261 * var(--u));
		height: calc(842 * var(--u));
		margin-left: calc(7.8 * var(--u));
		padding: 1px;
		background: #fff;
		scroll-snap-align: start;
	}
	.slide img {
		display: block;
		width: 100%;
		height: 100%;
		object-fit: cover;
	}
	.slide:not(:has(img)) {
		background: #f3f3f3;
		background-clip: content-box;
	}

	.info {
		padding: calc(18.5 * var(--u)) var(--pad) calc(78 * var(--u));
	}
	h1,
	.designer {
		font: 400 calc(62.4 * var(--u)) / calc(68.64 * var(--u)) 'Inter', sans-serif;
	}
	.designer {
		font-weight: 600;
		font-size: calc(61.9 * var(--u));
	}
	.description {
		max-width: calc(1248 * var(--u));
		padding-top: calc(46.7 * var(--u));
		font: 400 calc(38.2 * var(--u)) / calc(47.97 * var(--u)) 'Inter', sans-serif;
	}
	.specs {
		display: grid;
		grid-template-columns: calc(275 * var(--u)) minmax(0, calc(602 * var(--u)));
		margin-top: calc(48 * var(--u));
		font: 400 calc(23.4 * var(--u)) / calc(28.78 * var(--u)) 'Inter', sans-serif;
	}
	dt,
	dd {
		padding: calc(7.8 * var(--u)) 0;
	}
	dt {
		text-transform: uppercase;
	}
	dt.tall {
		padding-bottom: calc(37.4 * var(--u));
	}
	dd {
		white-space: nowrap;
	}
	dd a {
		color: #000;
		text-decoration: underline;
	}

	.story {
		display: grid;
		grid-template-columns: calc(807 * var(--u)) calc(831 * var(--u));
		column-gap: calc(156 * var(--u));
		padding: calc(113 * var(--u)) var(--pad) 0 calc(118 * var(--u));
	}
	.story-media {
		aspect-ratio: 807 / 573;
		background: #f3f3f3;
	}
	.story-media img {
		width: 100%;
		height: 100%;
		object-fit: cover;
		display: block;
	}
	figcaption {
		padding-top: calc(25.5 * var(--u));
		font: 400 calc(23.4 * var(--u)) / calc(30.42 * var(--u)) 'Inter', sans-serif;
	}
	.story p {
		padding-top: calc(113 * var(--u));
		font: 400 calc(38.2 * var(--u)) / calc(47.97 * var(--u)) 'Inter', sans-serif;
	}

	.related {
		padding: calc(79 * var(--u)) var(--pad) calc(80 * var(--u));
	}
	h2 {
		margin-bottom: calc(46.8 * var(--u));
		font: 400 calc(39 * var(--u)) / calc(47.97 * var(--u)) 'Inter', sans-serif;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		column-gap: calc(12.5 * var(--u));
	}

	@media (max-width: 900px) {
		.slide {
			width: 88vw;
			height: 66vw;
			margin-left: 8px;
		}
		h1,
		.designer {
			font-size: 30px;
			line-height: 34px;
		}
		.description,
		.story p {
			font-size: 17px;
			line-height: 24px;
			padding-top: 16px;
		}
		dd {
			white-space: normal;
		}
		.specs {
			grid-template-columns: 120px 1fr;
			font-size: 13px;
			line-height: 17px;
		}
		.story {
			grid-template-columns: 1fr;
			padding: 32px var(--pad) 0;
		}
		figcaption {
			font-size: 13px;
		}
		h2 {
			font-size: 22px;
			line-height: 28px;
		}
		.grid {
			grid-template-columns: repeat(2, 1fr);
			column-gap: 10px;
		}
	}
</style>
