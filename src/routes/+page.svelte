<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type { Snapshot } from './$types';
	import { goto, pushState } from '$app/navigation';
	import { page } from '$app/state';
	import SiteMenu from '$lib/components/SiteMenu.svelte';
	import Banner from '$lib/components/Banner.svelte';
	import MenuButton from '$lib/components/MenuButton.svelte';
	import { homeCards, homeLogo, homeSound, photoRow } from '$lib/data/home';
	import PiecePopup, { loadPiece } from '$lib/home/PiecePopup.svelte';
	import { boxOf, createCards } from '$lib/home/cards';
	import { createBrush, toRgb } from '$lib/home/brush';
	import { SCREENS, cardsAt, frontCard, navAt, openCard, pagesAt, rowMetrics, type Company, type Stage } from '$lib/home/path';

	let menuOpen = $state(false);
	let leaving = $state(false);
	let atRow = $state(true); // the six pieces are standing in their row
	let noGl = $state(false); // very old browsers: the plain row, without the ring
	let sound = $state(false);

	let brushCanvas: HTMLCanvasElement;
	let cardCanvas: HTMLCanvasElement;
	let logo: HTMLImageElement;
	let nav: HTMLElement;
	let pages: HTMLElement;
	let contact: HTMLElement;
	let atTop = $state(false); // the text line has arrived at the top, which is when Contact joins it
	let line: HTMLElement;
	let audio: HTMLAudioElement | undefined = $state();
	const links: HTMLAnchorElement[] = $state([]);
	let hovered = -1;

	// A clicked piece opens over the homepage, with its own address, so that the Back button closes it
	// and the address can be shared. Which one is open is kept in the browser's history (page.state).
	const piece = $derived(page.state.piece ?? -1);
	let popup = $state(-1); // the piece on show; it stays a moment longer than "piece", to close
	let popupStart = $state.raw({ x: 0, y: 0 });
	let popupScroller: HTMLElement | undefined = $state();
	let popupLanded = $state(false); // the piece's page fills the screen
	$effect(() => {
		if (piece >= 0) popup = piece;
	});
	let popupCarries = $state(false); // the popup draws the piece now, on its way to the gallery
	let popupBusy = $state(false); // the popup still has photos to put away before the piece goes back
	// Collections have no photos of their own to show
	const companyOf = (i: number): Company =>
		!photoRow || homeCards[i].href.split('/').length < 3 ? 'alone' : homeCards[i].beside ? 'three' : 'row';
	function openPiece(e: MouseEvent, i: number) {
		if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return; // a new tab
		e.preventDefault();
		if (popup >= 0 || leaving) return;
		popupStart = e.detail ? { x: e.clientX, y: e.clientY } : { x: window.innerWidth / 2, y: window.innerHeight * 0.8 };
		hovered = -1;
		pushState(homeCards[i].soon ? '' : homeCards[i].href, { piece: i });
	}
	const closePiece = () => piece >= 0 && history.back();

	// Coming back from another page: the same moment of the homepage, and the same place in an open piece
	let place = { get: () => 0, set: (_: number) => {} };
	export const snapshot: Snapshot<{ pos: number; landed: boolean; scrolled: number }> = {
		capture: () => ({ pos: place.get(), landed: popupLanded, scrolled: popupScroller?.scrollTop ?? 0 }),
		restore: async ({ pos, landed, scrolled }) => {
			place.set(pos);
			if (piece < 0 || !landed) return;
			await loadPiece(homeCards[piece].href).catch(() => {});
			popupLanded = true;
			await tick();
			await tick();
			popupScroller?.scrollTo(0, scrolled);
		}
	};

	// Logo click: the pieces fade away, the logo stays exactly where it is, and the About page
	// takes over with the same logo in the same place (it then glides up to the About text).
	// Only the letters are the link, because the white around them is for painting.
	function openAbout(e: MouseEvent) {
		if (leaving || (e.detail && !onLetters(e))) return;
		leaving = true;
		growLogo(false);
		setTimeout(() => goto('/about'), 650);
	}

	// The About page opens with this logo across the whole screen. Between the two pages it grows or
	// shrinks into place instead of jumping.
	function growLogo(backwards: boolean) {
		if (matchMedia('(max-width: 900px), (prefers-reduced-motion: reduce)').matches) return;
		const { left, top, width, height } = logoBox();
		const scale = window.innerWidth / width;
		const about = `translate(${-left}px, ${window.innerHeight - 46 - height * scale - top}px) scale(${scale})`;
		logo.style.transformOrigin = '0 0';
		logo.animate([{ transform: 'none' }, { transform: about }], {
			duration: backwards ? 900 : 640,
			easing: backwards ? 'cubic-bezier(0.8, 0, 0.4, 1)' : 'cubic-bezier(0.6, 0, 0.15, 1)',
			direction: backwards ? 'reverse' : 'normal',
			fill: backwards ? 'none' : 'forwards'
		});
	}
	/** Where the logo stands, whatever its movement */
	function logoBox() {
		const button = logo.parentElement!;
		return { left: button.offsetLeft, top: button.offsetTop, width: logo.offsetWidth, height: logo.offsetHeight };
	}

	let letters: CanvasRenderingContext2D | null = null;
	function onLetters(e: MouseEvent) {
		if (!letters) {
			const copy = document.createElement('canvas');
			copy.width = 768;
			copy.height = 252;
			letters = copy.getContext('2d', { willReadFrequently: true });
			letters?.drawImage(logo, 0, 0, 768, 252);
		}
		const box = logo.getBoundingClientRect();
		const k = 768 / box.width;
		// Anything drawn within a few pixels counts, so thin letters are easy to hit
		const near = letters?.getImageData((e.clientX - box.left) * k - 5, (e.clientY - box.top) * k - 5, 10, 10).data;
		return !near || near.some((v, i) => i % 4 === 3 && v > 40);
	}

	// The sound is added at the very end: put its file name in lib/data/home.ts
	function toggleSound() {
		sound = !sound;
		if (!audio) return;
		if (sound) audio.play().catch(() => (sound = false));
		else audio.pause();
	}

	onMount(() => {
		const shapes = homeCards.map((c) => c.shape);
		const paints = homeCards.map((c) => c.colours.map(toRgb));
		const ink = ['#343233', '#4b4948', '#252425', '#5c5a58'].map(toRgb); // charcoal
		const brush = createBrush(brushCanvas);
		const curve = homeCards.map(() => 0); // how far each card has curved under the mouse
		let stage: Stage = { width: 1, height: 1, logoTop: 1, phone: false };
		let boxes = homeCards.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
		let words: DOMRect[] = [];
		let goal = 0; // where the visitor has scrolled to, in px; it never ends, the page loops
		let pos = 0; // what is on the screen, gliding after it
		let changed = true;
		let carried = false;
		let opened = 0; // how far the clicked piece has come forward, 0 to 1
		let frame = 0;
		let last = performance.now();
		const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
		place = {
			get: () => pos,
			set: (v) => {
				goal = pos = v;
				changed = true;
			}
		};

		const cards = createCards(cardCanvas, homeCards.map((c) => c.src), () => (changed = true));
		noGl = !cards;

		function measure() {
			const width = window.innerWidth;
			const height = cardCanvas.clientHeight;
			const share = pos / (stage.height * SCREENS); // stay at the same moment when the window changes
			const big = logoBox();
			// The letters start 70px down in "Heading 1.svg", which is 1536 wide
			stage = { width, height, logoTop: big.top + (big.width * 68) / 1536, phone: width <= 900 };
			if (stage.height > 1 && share) goal = pos = share * stage.height * SCREENS;
			words = [new DOMRect(big.left, stage.logoTop, big.width * 0.97, big.top + big.height - stage.logoTop)];
			changed = true;
		}

		// The colours of whatever is nearest: a piece, or black next to the logo and the text line
		function coloursAt(x: number, y: number) {
			let best = Infinity;
			let found = ink;
			const try_ = (b: { x: number; y: number; w: number; h: number }, colours: typeof ink, behind = 0) => {
				const d = Math.hypot(Math.max(b.x - x, 0, x - b.x - b.w), Math.max(b.y - y, 0, y - b.y - b.h)) + behind;
				if (d < best) {
					best = d;
					found = colours;
				}
			};
			// In front first, so that where pieces overlap the visible one gives the colour
			order.forEach((i) => try_(boxes[i], paints[i]));
			// Writing has to be clearly nearer than a piece, or most of the page would paint black
			for (const r of words) try_({ x: r.x, y: r.y, w: r.width, h: r.height }, ink, 24);
			return found;
		}
		let order = homeCards.map((_, i) => i);

		function loop(now: number) {
			frame = requestAnimationFrame(loop);
			const ms = Math.min(50, Math.max(1, now - last));
			last = now;
			if (menuOpen) return;

			const wanted = piece >= 0 ? 1 : 0;
			if (opened !== wanted && (wanted || !popupBusy)) {
				const step = calm ? 1 : ms / (wanted ? 1000 : 750);
				opened = wanted ? Math.min(1, opened + step) : Math.max(0, opened - step);
				if (!opened) {
					popup = -1;
					popupLanded = popupCarries = popupBusy = false;
				}
				changed = true;
			}

			if (popupCarries !== carried) {
				carried = popupCarries;
				changed = true;
			}

			const gap = goal - pos;
			if (Math.abs(gap) > 0.2) {
				pos += gap * (calm ? 1 : 1 - Math.exp(-ms / 130));
				changed = true;
			}
			curve.forEach((v, i) => {
				const to = i === hovered && atRow ? 1 : 0;
				if (Math.abs(to - v) < 0.002) return void (curve[i] = to);
				curve[i] += (to - v) * (1 - Math.exp(-ms / 110));
				changed = true;
			});

			if (changed) {
				changed = false;
				const total = stage.height * SCREENS;
				const p = (((pos / total) % 1) + 1) % 1;
				atRow = p < 0.03 || p > 0.997;
				let list = cardsAt(p, stage, shapes);
				if (opened && popup >= 0) {
					const front = frontCard(stage, shapes[popup], companyOf(popup));
					list = openCard(list, popup, opened, carried ? { ...front, opacity: 0 } : front);
				}
				list.forEach((c, i) => {
					c.bend += (curve[i] * 1.1) / c.width;
					const box = (boxes[i] = boxOf(c, stage));
					const a = links[i];
					if (!a) return;
					a.style.transform = `translate(${box.x}px, ${box.y}px)`;
					a.style.width = `${box.w}px`;
					a.style.height = `${box.h}px`;
					a.style.zIndex = String(500 + Math.round(c.z));
					a.style.visibility = c.opacity ? 'visible' : 'hidden';
				});
				order = list.map((_, i) => i).filter((i) => list[i].opacity).sort((a, b) => list[b].z - list[a].z);
				if (cards?.draw(list, stage, ms)) changed = true;

				const up = navAt(p);
				const row = rowMetrics(stage);
				const from = stage.phone ? stage.logoTop - 34 : Math.min(stage.logoTop - 34, (row.bottom + stage.logoTop) / 2 + 14);
				const top = stage.phone ? 44 : 14;
				nav.style.setProperty('--up', String(up));
				nav.style.transform = `translateY(${from + (top - from) * up}px)`;
				atTop = up > 0.985;
				if (!stage.phone) {
					const room = contact.offsetLeft - stage.width / 35 - pages.offsetLeft - pages.offsetWidth;
					pages.style.transform = `translateX(${Math.max(0, room) * pagesAt(p)}px)`;
				}
				line.style.transform = `translateY(${from - 14 + (stage.logoTop * 0.53 - from + 14) * up}px)`;
				words = [words[0], ...[...nav.children].filter((e) => atTop || e !== contact).map((e) => e.getBoundingClientRect())];
			}
			brush?.draw(now, ms, stage.width, stage.height, cardCanvas, coloursAt);
		}

		// The page has nothing to scroll in the browser's sense. The wheel, a finger or the keys move
		// "goal", so it can go on forever in both directions.
		function onWheel(e: WheelEvent) {
			if (menuOpen || popup >= 0 || e.ctrlKey) return;
			e.preventDefault();
			let d = e.deltaY;
			if (e.deltaMode === 1) d *= 16; // lines
			else if (e.deltaMode === 2) d *= window.innerHeight; // pages
			goal += d;
		}
		let lastY: number | null = null;
		let lastTime = 0;
		let speed = 0;
		function onTouchStart(e: TouchEvent) {
			if (popup >= 0) return;
			lastY = e.touches[0].clientY;
			lastTime = e.timeStamp;
			speed = 0;
			goal = pos;
		}
		function onTouchMove(e: TouchEvent) {
			if (lastY === null || menuOpen || popup >= 0) return;
			e.preventDefault();
			const y = e.touches[0].clientY;
			goal += (lastY - y) * 2;
			speed = 0.6 * ((lastY - y) / Math.max(1, e.timeStamp - lastTime)) + 0.4 * speed;
			lastY = y;
			lastTime = e.timeStamp;
		}
		function onTouchEnd(e: TouchEvent) {
			if (e.touches.length || popup >= 0) return void (lastY = null);
			// Glide on after a swipe, but not if the finger had come to rest first
			if (lastY !== null && !menuOpen && e.timeStamp - lastTime < 60) goal += Math.max(-4, Math.min(4, speed)) * 420;
			lastY = null;
		}
		function onKey(e: KeyboardEvent) {
			if (menuOpen || popup >= 0 || e.target instanceof HTMLInputElement) return;
			const step = { ArrowDown: 0.25, ArrowUp: -0.25, PageDown: 0.9, PageUp: -0.9 }[e.key];
			if (!step) return;
			e.preventDefault();
			goal += step * stage.height;
		}
		// Press and drag to smear, click to leave a print
		let pressed: { x: number; y: number } | null = null;
		let smeared = false;
		function onDown(e: PointerEvent) {
			if (e.button || !e.isPrimary || menuOpen) return;
			smeared = false;
			if (popup >= 0) {
				// Only a print, and only while the piece is alone on the screen
				if (opened === 1 && !popupLanded && (popupScroller?.scrollTop ?? 0) < 8) brush?.press(e.clientX, e.clientY, stage.width, stage.height, true, coloursAt);
				return;
			}
			pressed = { x: e.clientX, y: e.clientY };
			brush?.press(e.clientX, e.clientY, stage.width, stage.height, !!(e.target as Element).closest?.('.links a, .bar a, .bar button'), coloursAt);
		}
		function onMove(e: PointerEvent) {
			if (!pressed || !e.isPrimary) return;
			if (!e.buttons) return onUp();
			if (Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > 6) smeared = true;
			if (smeared) brush?.move(e.clientX, e.clientY);
		}
		function onUp() {
			pressed = null;
			brush?.lift();
		}
		// A smear that happens to end on a link is not a click on it
		function onClick(e: MouseEvent) {
			if (!smeared || !e.detail) return;
			smeared = false;
			e.preventDefault();
			e.stopPropagation();
		}

		if (document.documentElement.classList.contains('keep-logo')) growLogo(true);
		measure();
		logo.addEventListener('load', measure);
		window.addEventListener('resize', measure);
		window.addEventListener('wheel', onWheel, { passive: false });
		window.addEventListener('touchstart', onTouchStart, { passive: true });
		window.addEventListener('touchmove', onTouchMove, { passive: false });
		window.addEventListener('touchend', onTouchEnd);
		window.addEventListener('touchcancel', onTouchEnd);
		window.addEventListener('keydown', onKey);
		window.addEventListener('pointerdown', onDown);
		window.addEventListener('pointermove', onMove);
		window.addEventListener('pointerup', onUp);
		window.addEventListener('pointercancel', onUp);
		window.addEventListener('click', onClick, true);
		frame = requestAnimationFrame(loop);

		return () => {
			cancelAnimationFrame(frame);
			cards?.destroy();
			brush?.destroy();
			window.removeEventListener('resize', measure);
			window.removeEventListener('wheel', onWheel);
			window.removeEventListener('touchstart', onTouchStart);
			window.removeEventListener('touchmove', onTouchMove);
			window.removeEventListener('touchend', onTouchEnd);
			window.removeEventListener('touchcancel', onTouchEnd);
			window.removeEventListener('keydown', onKey);
			window.removeEventListener('pointerdown', onDown);
			window.removeEventListener('pointermove', onMove);
			window.removeEventListener('pointerup', onUp);
			window.removeEventListener('pointercancel', onUp);
			window.removeEventListener('click', onClick, true);
		};
	});
</script>

<svelte:head>
	{#if popup < 0}<title>STUDIO DROPTAIL</title>{/if}
</svelte:head>

<div class="page home-scene" class:leaving class:menu-open={menuOpen} class:piece-open={piece >= 0 || popupBusy}>
	<h1 class="unseen">Studio Droptail</h1>

	<div class="pieces sdt-rise" inert={popup >= 0}>
		<div class="line" bind:this={line}></div>
		<canvas class="cards" bind:this={cardCanvas} aria-hidden="true"></canvas>
		<div class="links" class:at-row={atRow} class:plain={noGl}>
			{#each homeCards as card, i}
				<a
					href={card.href}
					bind:this={links[i]}
					draggable="false"
					data-sveltekit-preload-data={card.soon ? 'off' : undefined}
					onclick={(e) => openPiece(e, i)}
					onpointerenter={(e) => {
						if (e.pointerType === 'mouse') hovered = i;
						if (!card.soon) loadPiece(card.href).catch(() => {});
					}}
					onpointerleave={() => (hovered = -1)}
				>
					{#if noGl}<img src={card.src} alt="" />{/if}
					<span class="name">{card.label} <span aria-hidden="true">↗</span></span>
				</a>
			{/each}
		</div>
	</div>

	<div class="header" inert={popup >= 0}>
		<button tabindex="0" onclick={openAbout} onpointermove={(e) => (e.currentTarget.style.cursor = onLetters(e) ? 'pointer' : 'default')} aria-label="About Studio Droptail">
			<img class="sdt-big-logo" bind:this={logo} src={homeLogo} width="1536" height="503" alt="Studio Droptail" loading="eager" draggable="false" />
		</button>
	</div>

	<nav class="bar" bind:this={nav} aria-label="Main" inert={popup >= 0}>
		<button class="sound" class:on={sound} onclick={toggleSound} aria-pressed={sound}><svg viewBox="0 0 20 8" aria-hidden="true"><path d="M0 4h20" /><path d="M0 5.5C3 5.5 3.5 2 7 2s4.5 4 7.5 4S18 3.5 20 3" /></svg>Sound</button>
		<span class="what">Collectible Craft &amp; Design</span>
		<span class="pages" bind:this={pages}>
			<a href="/about">About</a>
			<button onclick={() => (menuOpen = true)}>Menu</button>
			<!-- Not made yet: opens the "not yet" (404) page -->
			<a href="/order">Order</a>
		</span>
		<a class="contact" class:on={atTop} bind:this={contact} href="mailto:info@studiodroptail.com">Contact<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.3 8.7 8.7 1.3M2.8 1.3h5.9v5.9" /></svg></a>
	</nav>

	<canvas class="brush" bind:this={brushCanvas} aria-hidden="true"></canvas>

	{#if popup >= 0}
		{#key popup}
			{@const card = homeCards[popup]}
			<PiecePopup
				label={card.label}
				href={card.href}
				piece={card}
				company={companyOf(popup)}
				hasPage={!card.soon}
				thread={card.thread}
				open={piece >= 0}
				start={popupStart}
				onclose={closePiece}
				bind:scroller={popupScroller}
				bind:landed={popupLanded}
				bind:carries={popupCarries}
				bind:busy={popupBusy}
			/>
		{/key}
	{/if}

	{#if homeSound}<audio bind:this={audio} src={homeSound} loop preload="none"></audio>{/if}

	<SiteMenu bind:open={menuOpen} />
	<!-- On computers "Menu" is in the text line, as on the rest of the line; the button is there to close it -->
	<div class="menu-tools">
		<div class="banner-slot"><Banner /></div>
		<MenuButton bind:open={menuOpen} />
	</div>
</div>

<style>
	.page {
		position: relative;
		width: 100vw;
		height: 100vh;
		height: 100dvh; /* the part of a phone's screen the browser bars leave free */
		/* Dirty Hands sets this line at 18px, less on windows under 1400px. Its letters are smaller and a
		   little heavier than Inter's, so 16.8px in weight 450 is the same size to the eye. */
		--text: min(16.8px, 1.2vw);
		background: #fff;
		overflow: hidden;
		touch-action: none;
		user-select: none; /* pressing and dragging paints */
		-webkit-user-select: none;
		font-family: 'Inter', sans-serif;
	}
	.unseen {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
	}

	/* The page fades in over one second, as on delvisunlimited.it. Coming from the top of the About
	   page the logo is already there. */
	.header,
	.bar,
	.pieces {
		animation: home-in 1s ease backwards;
	}
	:global(html.keep-logo) .header {
		animation: none;
	}
	@keyframes home-in {
		from {
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.header,
		.bar,
		.pieces {
			animation: none;
		}
	}

	/* Everything but the logo fades out when leaving for the About page */
	.pieces,
	.bar {
		transition: opacity 600ms cubic-bezier(0.075, 0.82, 0.165, 1);
	}
	.leaving :is(.pieces, .bar) {
		opacity: 0;
	}

	/* So does everything around a piece that opens */
	.header,
	.line {
		transition: opacity 0.4s ease;
	}
	.piece-open :is(.header, .bar, .line, .name) {
		opacity: 0;
	}
	.piece-open .menu-tools {
		display: none;
	}

	.pieces {
		position: absolute;
		inset: 0;
		z-index: 1;
	}
	canvas {
		position: absolute;
		inset: 0;
		width: 100%;
		height: 100%;
		pointer-events: none;
	}
	/* Over everything, turning what is under the paint into its negative */
	.brush {
		z-index: 4;
		mix-blend-mode: difference;
		transition: opacity 0.3s;
	}
	/* The print left by the click doesn't stay on the piece's own page */
	.page:has(:global(.popup.staying)) .brush {
		opacity: 0;
	}
	.line {
		position: absolute;
		top: 0;
		left: 1.42vw;
		right: 1.42vw;
		height: 1px;
		background: #e3e2e0;
	}

	.links {
		position: absolute;
		inset: 0;
		z-index: 1;
		isolation: isolate;
	}
	.links a {
		position: absolute;
		top: 0;
		left: 0;
		color: #000;
		text-decoration: none;
		user-select: none;
	}
	.links a:focus-visible {
		outline: 2px solid #000;
		outline-offset: 3px;
	}
	.name {
		position: absolute;
		top: 100%;
		left: 0;
		padding-top: 10px;
		font-size: var(--text);
		font-weight: 450;
		line-height: 1.1;
		letter-spacing: 0.01em;
		white-space: nowrap;
		opacity: 0;
		transition: opacity 0.3s ease;
		pointer-events: none;
	}
	.links a:nth-child(6) .name {
		left: auto;
		right: 0;
	}
	.at-row a:is(:hover, :focus-visible) .name {
		opacity: 1;
	}
	.plain img {
		width: 100%;
		height: 100%;
		object-fit: contain;
		background: #eceae8;
	}

	.header {
		position: fixed;
		inset: 0;
		z-index: 2;
		display: flex;
		align-items: flex-end;
		/* Its letters start at the photos' left edge and end the same distance from the bottom.
		   (The file has some white around the letters: 1.6% on the left, 2.7% below.) */
		--logo: min(72vw, 142vh);
		padding: 0 0 calc(1.7vw - 0.027 * var(--logo)) calc(1.42vw - 0.0163 * var(--logo));
		pointer-events: none;
		mix-blend-mode: difference;
	}
	.header button {
		cursor: pointer;
		background: none;
		border: none;
		padding: 0;
		pointer-events: auto;
	}
	.header button img {
		width: var(--logo);
		height: auto;
		display: block;
	}

	/* White + "difference" is black on white and stays readable over the photos, like the logo */
	.bar {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		z-index: 3;
		height: 0;
		color: #fff;
		font-size: var(--text);
		font-weight: 450;
		line-height: 1.1;
		letter-spacing: 0.01em;
		mix-blend-mode: difference;
	}
	.bar > * {
		position: absolute;
		top: 0;
		white-space: nowrap;
	}
	.bar :is(a, button) {
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		text-decoration: none;
		background: none;
		border: none;
		cursor: pointer;
	}
	/* Pointed at: a line draws in under the word from left to right, and back out again, as on Dirty Hands */
	.pages :is(a, button) {
		position: relative;
	}
	.pages :is(a, button)::after {
		content: '';
		position: absolute;
		inset: auto 0 -0.12em;
		height: 1px;
		background: currentColor;
		transform: scaleX(0);
		transform-origin: 0 50%;
		transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.pages :is(a, button):is(:hover, :focus-visible)::after {
		transform: none;
	}
	/* Contact rises into the right corner once the line is at the top */
	.bar .contact {
		right: 1.42vw;
		opacity: 0;
		visibility: hidden;
		translate: 0 0.6em;
		transition:
			opacity 0.2s ease-out,
			visibility 0.2s,
			translate 0.3s cubic-bezier(0.2, 0.8, 0.2, 1);
	}
	.bar .contact.on {
		opacity: 1;
		visibility: visible;
		translate: 0 0;
	}
	.contact svg {
		width: 0.56em;
		height: 0.56em;
		margin-left: 0.25em;
		vertical-align: 0.14em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.2;
		overflow: visible;
	}
	/* Its arrow flies off to the top right, and a new one follows from the bottom left */
	.contact:hover svg {
		animation: arrow-off 0.55s cubic-bezier(0.4, 0, 0.2, 1);
	}
	@keyframes arrow-off {
		42% {
			transform: translate(120%, -120%);
			opacity: 0;
		}
		43% {
			transform: translate(-120%, 120%);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.contact:hover svg {
			animation: none;
		}
	}
	.sound {
		left: 1.42vw;
		opacity: 0.5;
		transition: opacity 0.2s;
	}
	.sound.on {
		opacity: 1;
	}
	/* A flat line when it is quiet, a wave when it plays */
	.sound svg {
		width: 1.1em;
		height: 0.45em;
		margin-right: 0.45em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.3;
		overflow: visible;
	}
	.sound path {
		transition: opacity 0.3s;
	}
	.sound path + path,
	.sound.on path:first-child {
		opacity: 0;
	}
	.sound.on path + path {
		opacity: 1;
	}
	.what {
		left: 43.9vw;
	}
	.pages {
		display: flex;
		gap: 0.857vw;
		left: 67.2vw;
	}

	.menu-tools {
		display: none;
	}
	.menu-open .menu-tools {
		display: contents;
	}
	.menu-open .bar {
		visibility: hidden;
	}
	.banner-slot {
		position: fixed;
		inset: 0 0 auto 0;
		z-index: 4;
	}

	/* Phones: two or three photos side by side, the big logo at the bottom, and the usual banner and Menu button */
	@media (max-width: 900px) {
		.page {
			--text: 14px;
		}
		.header {
			--logo: min(100vw, 110vh);
			padding: 0 0 20px; /* same as the logo on the About page */
		}
		.menu-tools {
			display: contents;
		}
		.line {
			left: 16px;
			right: 16px;
		}
		.sound {
			left: 16px;
		}
		.what {
			left: auto;
			right: 16px;
			opacity: calc(1 - var(--up, 0) * 3); /* makes way for the Menu button */
		}
		.pages,
		.contact {
			display: none;
		}
	}
</style>
