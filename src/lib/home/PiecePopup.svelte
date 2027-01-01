<!-- A homepage piece, opened. First only the piece itself, with "Close ×" for a mouse: a click anywhere
     closes it again. The × is made of thread. Scrolling pulls that thread out into the top edge of the
     piece's real page, which rises from below; from then on the mouse is a normal mouse. Once the page
     has risen it "lands": it is then simply the product page, and its logo leads back to the homepage.
     The piece's photo is not in here: it is the card itself, which the homepage draws larger. -->
<script lang="ts" module>
	import { preloadData } from '$app/navigation';
	import type { Component } from 'svelte';

	type Loaded = { gallery: string[];  Page: Component<any>; data: any; meta: string };
	const loads = new Map<string, Promise<Loaded | null>>();

	// The ×: two hand-made stitches, as on the studio's own labels. Each arches upwards, is thin where it
	// comes out of the cloth and thicker on the way. Start, middle and end of the arch, in a square from
	// -10 to 10, and where along it the stitch is thickest.
	const stitches = [
		{ x: [-9.2, 5.4, 9.2], y: [-9.4, -5, 9], thickest: 0.72 },
		{ x: [9.5, -2.6, -9.2], y: [-9.2, -4.6, 9.6], thickest: 0.55 }
	];
	/** The outline of a stitch. "left" is how much of it is there: 1 is all, less has lost its beginning. */
	function stitch({ x, y, thickest }: (typeof stitches)[number], left = 1) {
		if (left < 0.02) return '';
		const over: string[] = [], under: string[] = [];
		for (let i = 0; i <= 16; i++) {
			const along = i / 16;
			const t = 1 - left * (1 - along);
			const at = (p: number[]) => (1 - t) ** 2 * p[0] + 2 * t * (1 - t) * p[1] + t * t * p[2];
			const way = (p: number[]) => (1 - t) * (p[1] - p[0]) + t * (p[2] - p[1]);
			const dx = way(x), dy = way(y), long = Math.hypot(dx, dy) || 1;
			const swell = t < thickest ? t / thickest : (1 - t) / (1 - thickest);
			// A stitch that is being pulled out stays pointed at its shorter end
			const half = (0.6 + 1.3 * Math.sin((swell * Math.PI) / 2)) * Math.min(1, 0.3 + along * 5);
			const px = at(x), py = at(y);
			over.push(`${(px - (dy / long) * half).toFixed(2)} ${(py + (dx / long) * half).toFixed(2)}`);
			under.unshift(`${(px + (dy / long) * half).toFixed(2)} ${(py - (dx / long) * half).toFixed(2)}`);
		}
		return `M${[...over, ...under].join('L')}Z`;
	}
	const whole = stitches.map((s) => stitch(s)).join('');

	/** Fetches a piece's page ahead of time. null: that page doesn't exist yet. */
	export function loadPiece(href: string) {
		let load = loads.get(href);
		if (!load) {
			const isProduct = href.split('/').length > 2;
			load = Promise.all([
				preloadData(href),
				isProduct
					? import('../../routes/(catalogue)/[category]/[product]/+page.svelte')
					: import('../../routes/(catalogue)/[category]/+page.svelte')
			]).then(([result, module]) => {
				if (result.type !== 'loaded' || result.status !== 200) return null;
				const product = result.data.product;
				const gallery: string[] = product?.gallery ?? [product?.image, product?.hoverImage].filter(Boolean);
				for (const src of gallery) new Image().src = src.replace(/\.mp4$/, '.webp'); // ready for the row
				return {
					Page: module.default as Component<any>,
					data: result.data,
					gallery,
					meta: product ? [product.designer, product.artForm].filter(Boolean).join(', ') : ''
				};
			});
			loads.set(href, load);
			load.catch(() => loads.delete(href)); // e.g. no connection: try again next time
		}
		return load;
	}
</script>

<script lang="ts">
	import { flushSync, onMount } from 'svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import type { Company } from './path';
	import { createPhotoRow, type Piece } from './photoRow';
	import SiteFooter from '$lib/components/SiteFooter.svelte';

	type Props = {
		label: string;
		href: string;
		piece: Piece;
		/** The photos that stand around it */
		company: Company;
		/** False when the piece has no page yet */
		hasPage: boolean;
		/** Colour of the thread */
		thread: string;
		/** False while it is closing */
		open: boolean;
		/** Where the mouse was when the piece was clicked */
		start: { x: number; y: number };
		onclose: () => void;
		scroller?: HTMLElement;
		/** The piece's page fills the screen, and what came before it is gone */
		landed?: boolean;
		/** The piece is drawn in here, not on the homepage */
		carries?: boolean;
		/** Closing, but not yet ready for the piece to go back */
		busy?: boolean;
	};
	let { label, href, piece: card, company, hasPage, thread, open, start, onclose, scroller = $bindable(), landed = $bindable(false), carries = $bindable(false), busy = $bindable(false) }: Props = $props();

	const inRow = $derived(company !== 'alone');

	/** How far to scroll, in screens, before the visitor counts as staying */
	const STAY = 0.38;

	let piece: Loaded | null = $state(null);
	let failed = $state(false);
	let staying = $state(false);
	let mouse = $state(false); // a real mouse, which gets the "Close ×"; a finger gets it in the corner

	let placed = $state(false); // the photos have reached the gallery, which now shows its own
	let rowCanvas: HTMLCanvasElement | undefined = $state();
	let glance: HTMLElement;
	let more: HTMLElement | undefined = $state();
	let art: SVGSVGElement;
	let word: SVGGElement;
	const crosses: SVGPathElement[] = $state([]);
	let tails: SVGPathElement[] = $state([]);
	let edges: SVGPathElement[] = $state([]);

	const load = () =>
		loadPiece(href).then(
			(p) => ((piece = p), (failed = !p)),
			() => (failed = true)
		);

	let lastTop = 0;
	let down = true; // which way the visitor last scrolled
	let touching = false;
	let rest: ReturnType<typeof setTimeout> | undefined;
	function onScroll() {
		if (!scroller || landed) return;
		const top = scroller.scrollTop;
		staying = top > scroller.clientHeight * STAY;
		if (top !== lastTop) down = top > lastTop;
		lastTop = top;
		wait();
	}
	function wait() {
		clearTimeout(rest);
		rest = setTimeout(settle, 140);
	}
	// When the scrolling comes to rest, a page that is on its way finishes its way, up or back down
	function settle() {
		if (!scroller || landed || touching || !open || !piece || !staying) return;
		const height = scroller.clientHeight;
		const top = scroller.scrollTop;
		if (top < height - 1) {
			const behavior = matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth';
			return scroller.scrollTo({ top: down ? height : 0, behavior });
		}
		flushSync(() => (landed = true));
		scroller.scrollTop = top - height;
	}
	function onTouch(e: TouchEvent) {
		touching = e.touches.length > 0;
		if (!touching && !landed) wait();
	}

	// While "Close ×" shows, a click anywhere closes, whatever is under it
	function onClick(e: MouseEvent) {
		if ((staying || landed) && open) return;
		e.preventDefault();
		e.stopPropagation();
		if (open) onclose();
	}
	function onKey(e: KeyboardEvent) {
		if (e.key === 'Escape' && open && !landed) onclose();
	}

	onMount(() => {
		if (hasPage) load();
		const before = document.activeElement as HTMLElement | null;
		scroller?.focus({ preventScroll: true });
		mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

		// The mouse, the thread hanging behind it, and where the thread meets the page's edge
		const at = { ...start };
		const hand = { ...start };
		let sway = start.x, foot = start.x;
		let pulled = 0, shown = 0;
		let last = performance.now(), frame = 0;
		const part = (v: number, from: number, to: number) => Math.min(1, Math.max(0, (v - from) / (to - from)));
		const move = (e: PointerEvent) => {
			if (e.pointerType !== 'mouse') return;
			at.x = e.clientX;
			at.y = e.clientY;
		};
		window.addEventListener('pointermove', move);

		let row: ReturnType<typeof createPhotoRow> | undefined;
		function draw(now: number) {
			frame = requestAnimationFrame(draw);
			const ms = Math.min(50, now - last);
			last = now;
			art.style.display = landed ? 'none' : '';
			if (landed) {
				row?.rest();
				if (carries) carries = false;
				if (busy) busy = false;
				return;
			}
			const after = (time: number) => (calm ? 1 : 1 - Math.exp(-ms / time));
			const width = window.innerWidth;
			const height = scroller?.clientHeight ?? 1;
			const scrolled = scroller?.scrollTop ?? 0;

			// The photos around the piece, once the page and its list of photos are here
			if (inRow && piece && rowCanvas && scroller) {
				if (row === undefined) row = createPhotoRow(rowCanvas, card, piece.gallery);
				const stage = { width, height, logoTop: 0, phone: width <= 900, total: 1 };
				const state = row?.draw(ms, stage, open, Math.min(1, scrolled / height), scroller, calm);
				placed = !row || (open && scrolled > height - 1.5);
				if (state && state.carrying !== carries) carries = state.carrying;
				if (state && state.busy !== busy) busy = state.busy;
			}

			hand.x += (at.x - hand.x) * after(45);
			hand.y += (at.y - hand.y) * after(45);
			sway += (hand.x - sway) * after(170);
			foot += ((mouse ? hand.x : width / 2) - foot) * after(420);
			pulled += (Math.min(1, scrolled / (height * STAY)) - pulled) * after(70);
			if (pulled > 0.995) pulled = 1;
			if (pulled < 0.002) pulled = 0;
			shown += ((open ? 1 : 0) - shown) * after(open ? 130 : 60);

			glance.style.setProperty('--gone', String(part(pulled, 0, 0.45)));
			more?.style.setProperty('--gone', String(part(pulled, 0, 0.3)));
			art.style.opacity = open ? '1' : String(shown);
			const x = hand.x, y = hand.y;
			for (const part of [word, crosses[1]]) part.setAttribute('transform', `translate(${x} ${y})`);
			[...word.querySelectorAll('tspan')].forEach((letter, i) => {
				letter.style.opacity = String(part(shown, 0.1 + i * 0.12, 0.4 + i * 0.12) * (1 - part(pulled, i * 0.09, 0.18 + i * 0.09)));
			});
			// The two strokes of the × leave one after the other, towards the end where the thread hangs
			const left1 = part(shown, 0.3, 0.7) * (1 - part(pulled, 0.05, 0.5));
			const left2 = part(shown, 0.55, 0.95) * (1 - part(pulled, 0.45, 0.92));
			const d = stitch(stitches[0], left1) + stitch(stitches[1], left2);
			for (const cross of crosses) cross.setAttribute('d', d);

			// From the ×, the thread runs down to the page's edge and spreads along it both ways
			const edge = height - scrolled - 1;
			const x0 = x - 9.2, y0 = y + 9.4;
			const reach = part(pulled, 0, 0.3);
			const loose = part(pulled, 0.86, 1);
			const top = y0 + (edge - y0) * loose;
			const from = `M${x0} ${top}`;
			const idle = `${from}q${(sway - x) * 0.3 - 2} 9 ${(sway - x) * 0.55 + 3} ${15 * shown}`; // a short loose end
			const drop = edge - top;
			const full = `${from}C${x0 + (sway - x) * 0.4} ${top + drop * 0.4} ${sway + (sway - x) * 1.2} ${top + drop * 0.75} ${foot} ${edge}`;
			const spread = part(pulled, 0.28, 0.96);
			const eased = spread * spread * (3 - 2 * spread);
			for (const tail of tails) {
				tail.setAttribute('d', pulled ? full : idle);
				tail.style.visibility = mouse && loose < 1 ? 'visible' : 'hidden';
				tail.style.strokeDasharray = pulled ? `${0.02 + reach} 2` : 'none';
			}
			for (const line of edges) {
				line.setAttribute('d', `M${foot * (1 - eased)} ${edge}H${foot + (width - foot) * eased}`);
				line.style.visibility = spread > 0 && edge > -4 ? 'visible' : 'hidden';
			}
		}
		frame = requestAnimationFrame(draw);

		return () => {
			cancelAnimationFrame(frame);
			clearTimeout(rest);
			row?.destroy();
			window.removeEventListener('pointermove', move);
			before?.focus?.({ preventScroll: true });
		};
	});
</script>

<svelte:window onkeydowncapture={onKey} />

<svelte:head>
	{#if !piece}<title>STUDIO DROPTAIL • {label.toUpperCase()}</title>{/if}
</svelte:head>

<!-- White + "difference", like the homepage's logo: black on white, and readable over the piece -->
<div class="glance" class:open class:landed class:above={inRow} bind:this={glance}>
	<h2 aria-label={label}>{#each label.split(' ') as w, i}<span class="mask"><span style:--i={i}>{w}</span></span>{' '}{/each}</h2>
	{#if piece?.meta}<p>{piece.meta}</p>{/if}
	{#if !hasPage || failed}<p>Still on the workbench. This page, not yet.</p>{/if}
</div>

<!-- svelte-ignore a11y_no_noninteractive_element_interactions, a11y_click_events_have_key_events -->
<div
	class="popup"
	class:open
	class:staying={staying || landed}
	class:landed
	class:in-row={inRow}
	class:placed={placed || landed}
	class:mouse
	role="dialog"
	aria-modal="true"
	aria-label={label}
	tabindex="-1"
	style:--thread={thread}
	bind:this={scroller}
	onscroll={onScroll}
	ontouchstart={onTouch}
	ontouchend={onTouch}
	ontouchcancel={onTouch}
	onclickcapture={onClick}
>
	<div class="first">
		<button class="corner" onclick={onclose}>Close <svg viewBox="-11 -11 22 22" aria-hidden="true"><path d={whole} /></svg></button>
		{#if piece}<span class="more" aria-hidden="true" bind:this={more}>Scroll to explore<i></i></span>{/if}
	</div>
	{#if piece}
		<div class="sheet">
			<SiteHeader />
			<piece.Page data={piece.data} />
			<SiteFooter />
		</div>
	{/if}
</div>

{#if inRow}<canvas class="row" class:hidden={placed || landed} bind:this={rowCanvas} aria-hidden="true"></canvas>{/if}

<svg class="art" bind:this={art} style:--thread={thread} aria-hidden="true">
	<!-- Each thread is drawn with a white rim that keeps it visible on any photo, and with its twist -->
	<path class="cross rim" class:gone={!mouse} bind:this={crosses[1]} />
	{#each ['rim', 'yarn', 'twist'] as look, i}
		<path class={look} bind:this={edges[i]} />
		{#if look !== 'twist'}<path class={look} pathLength="1" bind:this={tails[i]} />{/if}
	{/each}
	<g bind:this={word} class:gone={!mouse}>
		<text x="-64" y="5">{#each 'Close' as letter}<tspan>{letter}</tspan>{/each}</text>
		<path class="cross" bind:this={crosses[0]} />
	</g>
</svg>

<style>
	.glance {
		position: absolute;
		inset: 0;
		z-index: 2;
		color: #fff;
		mix-blend-mode: difference;
		pointer-events: none;
		opacity: 0;
		transition: opacity 0.25s;
	}
	.glance.open {
		opacity: calc(1 - var(--gone, 0));
	}
	/* Over the row of photos, which is itself over the rising page */
	.glance.above {
		z-index: 4;
	}
	.glance.landed {
		visibility: hidden;
	}
	.row {
		position: absolute;
		inset: 0;
		z-index: 3;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	.row.hidden {
		visibility: hidden;
	}
	/* The gallery's own photos wait until the ones from the row have arrived in their places */
	.in-row :global(.gallery) {
		animation: none !important;
		opacity: 1 !important;
	}
	.in-row:not(.placed) :global(.gallery .swiper-slide:not([data-at-home])) {
		opacity: 0;
	}
	h2 {
		position: absolute;
		top: 1.1vw;
		left: 1.3vw;
		font-size: min(6.4vw, 15vh);
		font-weight: 500;
		line-height: 1.12;
		letter-spacing: -0.045em;
	}
	/* The words rise into view one after the other */
	.mask {
		display: inline-block;
		overflow: hidden;
		padding: 0 0.05em 0.08em 0;
	}
	.mask > span {
		display: inline-block;
		animation: word-up 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) calc(0.3s + var(--i) * 90ms) backwards;
	}
	@keyframes word-up {
		from {
			transform: translateY(110%);
		}
	}
	.glance p {
		position: absolute;
		left: 1.42vw;
		bottom: 1.42vw;
		font-size: var(--text);
		font-weight: 450;
		line-height: 1.2;
		animation: come 0.6s ease 0.6s backwards;
	}
	@keyframes come {
		from {
			opacity: 0;
		}
	}

	.popup {
		position: absolute;
		inset: 0;
		z-index: 3;
		overflow: hidden auto;
		overscroll-behavior: contain;
		overflow-anchor: none;
		scrollbar-width: none;
		touch-action: pan-y pinch-zoom;
		outline: none;
	}
	.popup::-webkit-scrollbar {
		display: none;
	}
	.popup:not(.open) {
		pointer-events: none;
	}
	.popup.mouse:not(.staying),
	.popup.mouse:not(.staying) :global(*) {
		cursor: none !important;
	}
	.first {
		position: relative;
		height: 100%;
		transition: opacity 0.2s;
	}
	.popup:not(.open) .first {
		opacity: 0;
	}

	/* A little thread that keeps running down to what is below */
	.more {
		position: absolute;
		left: 50%;
		bottom: 0;
		padding-bottom: 46px;
		transform: translateX(-50%);
		font-size: var(--text);
		font-weight: 450;
		line-height: 1.2;
		white-space: nowrap;
		opacity: calc(1 - var(--gone, 0));
		animation: come 0.6s ease 0.9s backwards;
	}
	.more i {
		position: absolute;
		left: 50%;
		bottom: 0;
		width: 2px;
		height: 38px;
		margin-left: -1px;
		background: var(--thread);
		animation: run-down 2.4s cubic-bezier(0.6, 0, 0.2, 1) infinite;
	}
	@keyframes run-down {
		0% {
			clip-path: inset(0 0 100%);
		}
		45%,
		55% {
			clip-path: inset(0);
		}
		100% {
			clip-path: inset(100% 0 0);
		}
	}

	/* The piece's own page. Same units as routes/(catalogue)/+layout.svelte. */
	.sheet {
		--u: clamp(0.62px, calc(100vw / 1920), 1px);
		--pad: calc(25 * var(--u));
		position: relative;
		min-height: 100%;
		background: #fff;
		color: #000;
		user-select: text;
		-webkit-user-select: text;
		transition:
			opacity 0.3s ease,
			transform 0.45s cubic-bezier(0.5, 0, 0.8, 0.4);
	}
	.sheet :global(strong) {
		font-weight: 600;
	}
	.popup:not(.open) .sheet {
		opacity: 0;
	}
	.popup:not(.open, .landed) .sheet {
		transform: translateY(14vh);
	}
	/* Where the pulled-out thread comes to lie; off the screen once the page has risen */
	.staying:not(.landed) .sheet::before {
		content: '';
		position: absolute;
		inset: -2px 0 auto;
		height: 2px;
		background: var(--thread);
	}
	/* The links at the top are fixed to the screen. While the page is rising they have to rise with it. */
	.popup:not(.landed) :global(.header-group:not(:has(.category-overlay))) {
		transform: translate(0);
	}
	.landed.open {
		background: #fff;
	}
	.landed .first {
		display: none;
	}
	.corner {
		padding: 10px 0 10px 20px;
		background: none;
		border: 0;
		color: inherit;
		font: inherit;
		font-size: var(--text);
		font-weight: 450;
		cursor: pointer;
	}
	.corner svg {
		width: 1.15em;
		height: 1.15em;
		margin-left: 0.15em;
		vertical-align: -0.2em;
		transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.corner:hover svg {
		transform: rotate(90deg);
	}
	.corner {
		position: absolute;
		top: 8px;
		right: 1.42vw;
	}
	/* A mouse carries its own "Close ×"; this one is then only for the keyboard */
	.mouse .corner:not(:focus-visible) {
		opacity: 0;
	}

	.art {
		position: absolute;
		inset: 0;
		z-index: 4;
		width: 100%;
		height: 100%;
		pointer-events: none;
		fill: none;
		stroke-linecap: round;
	}
	.rim {
		stroke: #fff;
		stroke-width: 5;
	}
	.yarn {
		stroke: var(--thread);
		stroke-width: 2.2;
	}
	.twist {
		stroke: rgba(255, 255, 255, 0.45);
		stroke-width: 1;
		stroke-dasharray: 2 4;
	}
	.cross,
	.corner path {
		fill: var(--thread);
		stroke: var(--thread);
		stroke-width: 0.7; /* rounds the ends */
		stroke-linejoin: round;
	}
	.cross.rim {
		stroke: #fff;
		stroke-width: 4;
	}
	text {
		fill: #000;
		stroke: #fff;
		stroke-width: 4;
		stroke-linejoin: round;
		paint-order: stroke;
		font-size: 16.8px;
		font-weight: 450;
	}
	.gone {
		display: none;
	}

	@media (max-width: 900px) {
		h2 {
			top: 56px;
			left: 14px;
			font-size: 11.4vw;
		}
		.glance p {
			left: 16px;
			bottom: 86px;
		}
		.sheet {
			--u: 1px;
			--pad: 16px;
		}
		.corner {
			right: 16px;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.mask > span,
		.glance p,
		.more,
		.more i {
			animation: none;
		}
	}
</style>
