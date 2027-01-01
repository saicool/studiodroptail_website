<script lang="ts">
	// "Order", laid out and moving like the order page of Dirty Hands: three words on three shelves,
	// a short text, and our pieces, cut out, to put on the shelves (see lib/order/shelves.ts).
	// One screen, without a footer, as there. Orders come by email: nothing is collected on the page.
	import { onMount } from 'svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import { firstPiece, orderPieces } from '$lib/data/order';
	import { createShelves } from '$lib/order/shelves';

	// Words between ** are bold, as all over the site
	const title = ['Made', 'to', '**Order**'];
	const text = [
		'Some pieces are found. **Others are imagined for you.** Studio Droptail creates **entirely bespoke** rugs, art, furniture and objects, each drawn for a single place and made by hand, in a scale, form, material and colour of its own.',
		'**The collection** is another place to begin. Choose a work as it is, or let us reinterpret it for your space.',
		'We work alongside **architects and interior designers** around the world, from the singular piece to the complete **contract project.** For other houses, we create under **white label:** our hands, your name.',
		'**Tell us what you are imagining.**'
	].map((paragraph) =>
		paragraph.split('**').flatMap((part, i) => part.trim().split(' ').map((word) => ({ word, bold: i % 2 === 1 }))).filter(({ word }) => word)
	);
	const plain = (word: string) => word.replaceAll('**', '');

	let root: HTMLElement;
	onMount(() => createShelves(root, orderPieces, matchMedia('(prefers-reduced-motion: reduce)').matches));
</script>

<svelte:head>
	<title>STUDIO DROPTAIL • ORDER</title>
	<meta
		name="description"
		content="Bespoke rugs, art, furniture and objects made by hand. Studio Droptail works with architects and interior designers around the world, on contract projects and as a white label maker."
	/>
</svelte:head>

<div class="site order" bind:this={root}>
	<SiteHeader />

	<main>
		<h1 class="shelves" aria-label={title.map(plain).join(' ')}>
			{#each title as word, i}
				<span class="shelf" style:--i={i} aria-hidden="true">
					<span class="word" class:bold={word !== plain(word)}><span>{plain(word)}</span></span>
					<svg preserveAspectRatio="none"><path d="M0 12H3000" /></svg>
				</span>
			{/each}
		</h1>

		<div class="text">
			{#each text as words, p}
				<p style:--i={p}>
					{#each words as { word, bold }, i}{i ? ' ' : ''}<svelte:element this={bold ? 'b' : 'span'} class="w">{word}</svelte:element>{/each}
				</p>
			{/each}
		</div>

		<div class="foot">
			<a class="mail" href="mailto:info@studiodroptail.com?subject=Order"><b>info@</b>studiodroptail.com</a>
			<button class="waiting" aria-label="Put this piece on a shelf">
				<img src={firstPiece.src} width={firstPiece.width} height={firstPiece.height} alt="" draggable="false" />
			</button>
		</div>
	</main>

	<div class="stage" aria-hidden="true"></div>
</div>

<style>
	.order {
		--u: clamp(0.62px, calc(100vw / 1920), 1px); /* the header's */
		--v: min(100vw / 1400, 100vh / 820); /* this page's: for a screen 1400 wide, smaller on a low one so that all of it shows */
		position: relative;
		display: flex;
		flex-direction: column;
		min-height: 100vh;
		min-height: 100svh;
		overflow: clip;
		color: #000;
		background: #fff;
		font: 450 clamp(13px, 19 * var(--v), 19px) / 1.2 var(--line-font);
		-webkit-user-select: none;
		user-select: none; /* the pieces are pulled through the text */
	}
	main {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	/* Three bands between ruled lines, with a word in each */
	.shelves {
		position: relative;
		margin: 0 calc(20 * var(--v));
		font: 400 calc(66 * var(--v)) / 1 var(--line-font);
		letter-spacing: -0.02em;
		text-transform: uppercase;
	}
	.shelf {
		position: relative;
		display: block;
		height: calc(74 * var(--v));
	}
	.shelves::before {
		content: '';
		position: absolute;
		inset: 0 0 auto;
		border-top: 1px solid #d9d9d9;
		animation: draw 1.1s var(--glide) backwards;
	}
	svg {
		position: absolute;
		left: 0;
		bottom: -11.5px;
		width: 100%;
		height: 24px;
		overflow: visible;
		animation: draw 1.1s var(--glide) calc(0.1s + 0.1s * var(--i)) backwards;
	}
	path {
		fill: none;
		stroke: #d9d9d9;
	}
	/* The lines draw out from the middle */
	@keyframes draw {
		from {
			transform: scaleX(0);
		}
	}
	.shelf :global(.word) {
		position: absolute;
		top: 50%;
		left: calc(50% - 220 * var(--v));
		margin-top: -0.5em;
		white-space: nowrap;
	}
	.shelf:nth-child(2) :global(.word) {
		left: auto;
		right: calc(50% - 220 * var(--v));
	}
	/* The words open out from the middle of the page to their places, one after another */
	.shelf :global(.word > span) {
		display: block;
		animation: open 1.3s var(--glide) calc(0.15s + 0.12s * var(--i)) backwards;
	}
	.shelf:nth-child(2) :global(.word > span) {
		--from: -9vw;
	}
	@keyframes open {
		from {
			opacity: 0;
			transform: translateX(var(--from, 12vw));
		}
	}

	.shelf :global(.bold),
	.order b {
		font-weight: 700;
	}

	.text {
		width: calc(440 * var(--v));
		margin: auto auto 0;
		padding-top: calc(40 * var(--v));
	}
	.text p {
		text-indent: calc(40 * var(--v));
		animation: rise 0.9s var(--glide) calc(0.25s + 0.09s * var(--i)) backwards;
	}
	.text p + p {
		margin-top: 1.05em;
	}
	@keyframes rise {
		from {
			opacity: 0;
			transform: translateY(30px);
		}
	}
	.w {
		display: inline-block;
		text-indent: 0;
	}

	.foot {
		display: flex;
		justify-content: center;
		padding: calc(34 * var(--v)) 0 calc(20 * var(--v));
		animation: rise 0.8s var(--glide) 0.7s backwards;
	}
	.mail {
		position: relative;
		z-index: 3;
		color: inherit;
		text-decoration: none;
		line-height: 1.1;
	}
	/* The line is always there; pointed at, it slowly goes */
	.mail::after {
		content: '';
		position: absolute;
		inset: auto 0 -0.12em;
		height: 1px;
		background: currentColor;
		transform-origin: 100% 50%;
		transition: transform 0.9s cubic-bezier(0.4, 0, 0.2, 1);
	}
	@media (hover: hover) {
		.mail:hover::after {
			transform: scaleX(0);
		}
	}

	.stage {
		position: absolute;
		inset: 0;
		z-index: 55; /* over the header, so that nothing is cut off on its way to the top shelf */
		pointer-events: none;
	}
	.order:has(:global(.category-overlay)) .stage {
		z-index: 2; /* but under the open menu */
	}
	.stage :global(.piece) {
		position: absolute;
		top: 0;
		left: 0;
		max-width: none;
		will-change: transform;
		animation: colour 0.5s ease;
	}
	.stage :global(.dark) {
		filter: brightness(0);
		animation: none;
	}
	@keyframes colour {
		from {
			filter: brightness(0);
		}
	}

	.waiting {
		display: none;
		background: none;
		border: 0;
		touch-action: none;
		cursor: pointer;
		-webkit-touch-callout: none;
	}
	.waiting img {
		display: block;
		max-width: 100%;
		width: auto;
		height: 100%;
		object-fit: contain;
		filter: brightness(0);
	}
	@media (hover: none) {
		.waiting {
			display: flex;
			position: absolute;
			right: calc(20 * var(--v));
			bottom: calc(20 * var(--v));
			height: calc(66 * var(--v));
		}
	}

	@media (max-width: 900px) {
		.order {
			--u: 1px;
			font-size: var(--line-size);
			line-height: 19px;
		}
		.shelves {
			margin: 9px 0 0;
			font-size: min(14vw, 84px);
			touch-action: pan-y pinch-zoom;
		}
		.shelf {
			height: min(17vw, 102px);
		}
		.shelf :global(.word) {
			left: 14px;
		}
		.shelf:nth-child(2) :global(.word) {
			right: 16px;
		}
		.text {
			width: auto;
			max-width: 560px;
			margin: 0;
			padding: 24px 16px 0;
		}
		.text p {
			text-indent: 0;
		}
		.text p + p {
			margin-top: 19px;
		}
		.foot {
			align-items: flex-end;
			justify-content: space-between;
			padding: 16px 16px calc(28px + env(safe-area-inset-bottom));
		}
		.mail::before {
			content: '';
			position: absolute;
			inset: -14px -8px;
		}
		.waiting {
			display: flex;
			position: relative;
			right: auto;
			bottom: auto;
			justify-content: flex-end;
			align-items: flex-end;
			width: 14vw;
			max-width: 84px;
			height: 14vw;
			max-height: 84px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.order *,
		.shelves::before,
		.stage :global(.piece) {
			animation: none !important;
		}
	}
</style>
