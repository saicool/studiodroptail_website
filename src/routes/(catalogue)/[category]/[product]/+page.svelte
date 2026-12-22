<script lang="ts">
	import Gallery from '$lib/components/Gallery.svelte';
	import ProductCard from '$lib/components/ProductCard.svelte';
	import { productSlug } from '$lib/data/catalogue';
	import { reveal } from '$lib/motion';
	import { crafts } from '$lib/data/crafts';

	let { data } = $props();
	const { category, product, related } = $derived(data);
	const story = $derived(product.story || (product.artForm && crafts[product.artForm]) || category.story);
	const gallery = $derived(
		product.gallery ?? ([product.image, product.hoverImage].filter(Boolean) as string[])
	);
</script>

<svelte:head>
	<title>STUDIO DROPTAIL • {product.name.toUpperCase()}</title>
</svelte:head>

<!-- Everything starts afresh on each product, so going from one to the next glides in too -->
{#key product.number}
<Gallery images={gallery} alt={product.name} />

<section class="info reveal" use:reveal>
	<h1>{product.name}</h1>
	{#if product.designer}<p class="designer">{product.designer}</p>{/if}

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
		{#if product.colour}
			<dt>Colour:</dt>
			<dd>{product.colour}</dd>
		{/if}
		<dt>Price:</dt>
		<dd>Upon request, please contact <a href="mailto:info@studiodroptail.com?subject={encodeURIComponent(product.name)}">info@studiodroptail.com</a></dd>
		<dt>Technical sheet:</dt>
		<dd>
			{#if product.technicalSheet}<a href={product.technicalSheet} target="_blank" rel="noopener">Download</a>{:else}<a href="mailto:info@studiodroptail.com?subject={encodeURIComponent('Technical sheet: ' + product.name)}">Upon request</a>{/if}
		</dd>
	</dl>
</section>

{#if story}
	<section class="story reveal" use:reveal class:last={!related.length}>
		<figure>
			<div class="story-media">
				{#if story.image}<img src={story.image} alt={story.caption} loading="lazy" />{/if}
			</div>
			<figcaption>{story.caption}</figcaption>
		</figure>
		<div class="story-text">
			{#if 'tagline' in story && story.tagline}<p class="tagline">{story.tagline}</p>{/if}
			<p>{story.text}</p>
		</div>
	</section>
{/if}

{#if related.length}
	<section class="related">
		<h2 class="reveal" use:reveal>Related products</h2>
		<div class="grid">
			{#each related as p, i}
				<ProductCard product={p} href="/{category.slug}/{productSlug(p)}" order={i} />
			{/each}
		</div>
	</section>
{/if}
{/key}

<style>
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
		grid-template-columns: minmax(0, calc(807 * var(--u))) minmax(0, calc(831 * var(--u)));
		column-gap: calc(89 * var(--u));
		/* Text is centred vertically against the photo (the caption hangs below it) */
		align-items: center;
		padding: calc(30 * var(--u)) var(--pad) calc(56.5 * var(--u)) calc(92 * var(--u));
	}
	/* No related products below: leave room for the photo caption before the newsletter */
	.story.last {
		margin-bottom: calc(110 * var(--u));
	}
	figure {
		position: relative;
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
		position: absolute;
		top: 100%;
		left: 0;
		padding-top: calc(25.5 * var(--u));
		font: 400 calc(23.4 * var(--u)) / calc(30.42 * var(--u)) 'Inter', sans-serif;
	}
	.story .tagline {
		margin-bottom: calc(30 * var(--u));
		font: 400 calc(23.4 * var(--u)) / calc(30.42 * var(--u)) 'Inter', sans-serif;
	}
	.story p {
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

	/* Phones: text sizes and rhythm follow the product pages of delvisunlimited.it */
	@media (max-width: 900px) {
		.info {
			padding: 24px var(--pad) 72px;
		}
		h1,
		.designer {
			font-size: 24px;
			line-height: 29px;
		}
		.description {
			max-width: 640px;
			padding-top: 24px;
			font-size: 16px;
			line-height: 22px;
		}
		.specs {
			grid-template-columns: 36% 1fr;
			margin-top: 40px;
			font-size: 14px;
			line-height: 18px;
		}
		dt,
		dd {
			padding: 5px 0;
		}
		dt.tall {
			padding-bottom: 5px;
		}
		dd {
			white-space: normal;
		}
		.story {
			grid-template-columns: 1fr;
			row-gap: 28px;
			padding: 0 var(--pad) 72px;
		}
		.story.last {
			margin-bottom: 0;
		}
		figcaption {
			position: static;
			padding-top: 12px;
			font-size: 13px;
			line-height: 16px;
		}
		.story .tagline {
			margin-bottom: 12px;
			font-size: 20px;
			line-height: 25px;
		}
		.story p {
			max-width: 640px;
			font-size: 16px;
			line-height: 22px;
		}
		.related {
			padding: 0 var(--pad) 36px;
		}
		h2 {
			margin-bottom: 20px;
			font-size: 20px;
			line-height: 25px;
		}
		.grid {
			grid-template-columns: repeat(2, 1fr);
			column-gap: 8px;
		}
	}
</style>
