<script lang="ts">
	import type { Product } from '$lib/data/catalogue';
	import { reveal } from '$lib/motion';
	// "order": its place in the row of cards that glide in when the page opens
	let { product, href, order = 0 }: { product: Product; href: string; order?: number } = $props();
</script>

<a class="card reveal" style="--order: {order}" {href} use:reveal>
	<div class="media">
		{#if product.image}
			<img class="main" src={product.image} alt={product.name} loading="lazy" />
			{#if product.hoverImage}
				<img class="hover" src={product.hoverImage} alt="" loading="lazy" />
			{/if}
		{/if}
	</div>
	<div class="caption">
		<span>{product.name}</span>
		{#if product.designer}<span>{product.designer}</span>{/if}
	</div>
</a>

<style>
	.card {
		display: flex;
		flex-direction: column;
		color: #000;
		text-decoration: none;
	}
	.media {
		position: relative;
		aspect-ratio: 458 / 573;
		background: #f3f3f3;
		overflow: hidden;
	}
	.media img {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		object-fit: cover;
		transition: opacity 0.4s ease;
	}
	.media:has(img) {
		background: #fff;
	}
	/* The main photo is shown whole (never cropped), centred in the same-size tile
	   with a little white space around it, so every card lines up. */
	.media .main {
		object-fit: contain;
		padding: 6%;
	}
	/* The hover photo is also shown whole, on white, so no part of a rug is ever cut */
	.media .hover {
		object-fit: contain;
		padding: 6%;
		background: #fff;
		opacity: 0;
	}
	/* Only with a real mouse: on phones a tap should open the product, not get stuck on the hover photo */
	@media (hover: hover) {
		.card:hover .hover {
			opacity: 1;
		}
	}
	.caption {
		display: flex;
		flex-direction: column;
		padding: calc(25.5 * var(--u)) 0 calc(26.5 * var(--u));
		font: 400 calc(23.4 * var(--u)) / calc(30.42 * var(--u)) 'Inter', sans-serif;
	}
	@media (max-width: 900px) {
		.media .main {
			padding: 3%;
		}
		.caption {
			padding: 12px 0 36px;
			font-size: 15px;
			line-height: 20px;
		}
	}
</style>
