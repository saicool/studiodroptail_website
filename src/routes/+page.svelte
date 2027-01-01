<script lang="ts">
	import { onMount, tick } from 'svelte';
	import type { Snapshot } from './$types';
	import { goto, pushState } from '$app/navigation';
	import { page } from '$app/state';
	import SiteMenu from '$lib/components/SiteMenu.svelte';
	import Banner from '$lib/components/Banner.svelte';
	import PageLinks from '$lib/components/PageLinks.svelte';
	import { sound } from '$lib/sound.svelte';
	import SoundButton from '$lib/components/SoundButton.svelte';
	import ContactLink from '$lib/components/ContactLink.svelte';
	import TopLinks from '$lib/components/TopLinks.svelte';
	import { homeCards, homeLogo, photoRow } from '$lib/data/home';
	import PiecePopup, { loadPiece } from '$lib/home/PiecePopup.svelte';
	import { boxOf, createCards } from '$lib/home/cards';
	import { createBrush, toRgb } from '$lib/home/brush';
	import { SCREENS, cardsAt, firstScreenAt, frontCard, navAt, openCard, pagesAt, phoneCardsAt, rowMetrics, stripMetrics, type Company, type Stage } from '$lib/home/path';

	let menuOpen = $state(false);
	let leaving = $state(false);
	let atRow = $state(true); // the six pieces are standing in their row
	let noGl = $state(false); // very old browsers: the plain row, without the ring

	let brushCanvas: HTMLCanvasElement;
	let cardCanvas: HTMLCanvasElement;
	let logo: HTMLImageElement;
	let nav: HTMLElement;
	let pages: HTMLElement;
	let contact: HTMLElement;
	let atTop = $state(false); // the text line has arrived at the top, which is when Contact joins it
	let line: HTMLElement;
	let header: HTMLElement;
	let first: HTMLElement; // phones: the first screen's text line
	let list: HTMLElement; // phones: the names, under the first screen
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
	const covered = $derived(piece >= 0 && !popupLanded);
	$effect(() => (covered ? sound.cover() : undefined));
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
	const kinds: Record<string, string> = { 'artisanal-rugs': 'Artisanal rugs', 'art-and-sculptures': 'Art & sculptures' };
	const kindOf = (c: (typeof homeCards)[number]) => (c.soon ? 'Still on the workbench' : kinds[c.href.split('/')[1]]);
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
		if ('startViewTransition' in document) return void goto('/about');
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

	onMount(() => {
		const shapes = homeCards.map((c) => c.shape);
		const paints = homeCards.map((c) => c.colours.map(toRgb));
		const ink = ['#343233', '#4b4948', '#252425', '#5c5a58'].map(toRgb); // charcoal
		const brush = createBrush(brushCanvas);
		const curve = homeCards.map(() => 0); // how far each card has curved under the mouse
		let stage: Stage = { width: 1, height: 1, logoTop: 1, phone: false, total: 1 };
		let full = 1; // height of the canvases; on phones more than the first screen (stage.height), see .page
		let boxes = homeCards.map(() => ({ x: 0, y: 0, w: 0, h: 0 }));
		let words: DOMRect[] = [];
		let goal = 0; // where the visitor has scrolled to, in px; it never ends, the page loops
		let pos = 0; // what is on the screen, gliding after it
		let changed = true;
		let glide = 0; // phones: how fast the page goes on after a swipe, px per ms
		const GLIDE = 480; // how long that lasts, ms
		let landing = 0; // phones: on its way to the first screen, and how gently, ms
		let floor = 0; // phones: how far back the page can go
		const strip = { side: 0, swing: 0, first: 0, pitch: 1 };
		let sideGoal = 0;
		let sideWas = 0;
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
			const phone = width <= 900;
			full = cardCanvas.clientHeight;
			const height = phone ? header.offsetHeight : full;
			const share = pos / stage.total; // stay at the same moment when the window changes
			const big = logoBox();
			// The letters start 70px down in "Heading 1.svg", which is 1536 wide
			const sized = stage.total > 1;
			stage = { width, height, logoTop: big.top + (big.width * 68) / 1536, phone, total: phone ? height + list.offsetHeight : height * SCREENS };
			if (sized) goal = pos = share * stage.total;
			if (phone) {
				const [one, two] = list.querySelectorAll('li');
				strip.first = height + one.offsetTop + one.firstElementChild!.clientHeight / 2;
				strip.pitch = two.offsetTop - one.offsetTop;
				sideGoal = strip.side = Math.min(strip.side, stripMetrics(stage, shapes.length).max);
			}
			for (const e of [nav, pages, header, first, list, line]) e.style.transform = '';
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

			if (glide) {
				if (popup >= 0) glide = 0;
				goal = pos += glide * ms;
				glide *= Math.exp(-ms / GLIDE);
				if (Math.abs(glide) < 0.01) glide = 0;
				changed = true;
			}
			if (stage.phone) {
				if (Math.abs(sideGoal - strip.side) > 0.2) strip.side += (sideGoal - strip.side) * (1 - Math.exp(-ms / 120));
				const swing = Math.min(1, Math.abs(strip.side - sideWas) / ms / 1.2);
				strip.swing += (swing - strip.swing) * (1 - Math.exp(-ms / 90));
				if (strip.swing < 0.004) strip.swing = 0;
				if (strip.side !== sideWas || strip.swing) changed = true;
				sideWas = strip.side;
			}

			// Phones: the first screen is always the top. Nothing comes before it, also after a whole loop;
			// and when it comes in again from below, the page goes on by itself until it stands in its place,
			// however fast or slow the swipe was.
			if (stage.phone) {
				const near = stage.total - stage.height * 0.25;
				if (!trail.length && !landing && popup < 0) {
					// The same slowing down as the glide, only with its end on the first screen
					if (glide > 0 && pos + glide * GLIDE > near) landing = Math.min(GLIDE, Math.max(120, (stage.total - pos) / glide));
					else if (!glide && pos > near && Math.abs(goal - pos) < 1) landing = 300;
				}
				if (landing) {
					glide = 0;
					goal = pos = stage.total - (stage.total - pos) * Math.exp(-ms / landing);
					if (stage.total - pos < 0.4) goal = pos = stage.total;
					changed = true;
				}
				if (goal < floor) {
					goal = floor;
					pos = Math.max(floor, pos);
					glide = 0;
					changed = true;
				}
				if (pos >= stage.total) {
					pos -= stage.total;
					goal -= stage.total;
					landing = floor = 0;
					changed = true;
				}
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
				const p = (((pos / stage.total) % 1) + 1) % 1;
				atRow = stage.phone ? false : p < 0.03 || p > 0.997;
				let list = stage.phone ? phoneCardsAt(p * stage.total, stage, shapes, strip) : cardsAt(p, stage, shapes);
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
				if (cards?.draw(list, { ...stage, height: full }, ms)) changed = true;
				if (stage.phone) layPhone(p * stage.total);
				else layLine(p);
			}
			brush?.draw(now, ms, stage.width, full, cardCanvas, coloursAt);
		}

		/** Computers: the text line goes up to the top and back */
		function layLine(p: number) {
			const up = navAt(p);
			const row = rowMetrics(stage);
			const from = Math.min(stage.logoTop - 34, (row.bottom + stage.logoTop) / 2 + 14);
			const top = 14;
			const y = from + (top - from) * up;
			nav.style.transform = `translateY(${y}px)`;
			atTop = up > 0.985;
			const room = contact.offsetLeft - stage.width / 35 - pages.offsetLeft - pages.offsetWidth;
			pages.style.transform = `translateX(${Math.max(0, room) * pagesAt(p)}px)`;
			line.style.transform = `translateY(${from - 14 + (stage.logoTop * 0.53 - from + 14) * up}px)`;
			words = [words[0], ...[...nav.children].filter((e) => atTop || e !== contact).map((e) => e.getBoundingClientRect())];
		}

		/** Phones: the first screen and the list of names scroll like any page, except that it never ends */
		function layPhone(at: number) {
			const shift = firstScreenAt(at, stage);
			header.style.transform = first.style.transform = `translateY(${shift}px)`;
			list.style.transform = `translateY(${stage.height - at}px)`;
			words = [logo, first, ...nav.children, ...list.querySelectorAll('a')].map((e) => e.getBoundingClientRect());
		}

		// The page has nothing to scroll in the browser's sense. The wheel, a finger or the keys move
		// "goal", so it can go on forever in both directions.
		function onWheel(e: WheelEvent) {
			if (menuOpen || popup >= 0 || e.ctrlKey) return;
			e.preventDefault();
			let d = e.deltaY;
			if (e.deltaMode === 1) d *= 16; // lines
			else if (e.deltaMode === 2) d *= window.innerHeight; // pages
			landing = 0;
			goal += d;
		}
		// A finger holds the page: it moves exactly along, and glides on when let go. On phones a sideways
		// swipe over the strip of photos moves the strip instead, which comes to rest on a photo.
		let trail: { x: number; y: number; t: number }[] = []; // the last moments of the finger
		let axis: 'x' | 'y' | '' = '';
		let onStrip = false;
		const rubber = (v: number, max: number) => (v < 0 ? v * 0.4 : v > max ? max + (v - max) * 0.4 : v);
		let pulled = 0; // where the strip would be without its ends
		function onTouchStart(e: TouchEvent) {
			trail = [];
			if (popup >= 0 || menuOpen || e.touches.length > 1) return;
			const { clientX: x, clientY: y } = e.touches[0];
			trail = [{ x, y, t: e.timeStamp }];
			axis = '';
			glide = landing = 0;
			goal = pos;
			floor = pos > stage.total - stage.height * 0.25 ? pos : 0;
			const at = ((pos % stage.total) + stage.total) % stage.total;
			const shift = firstScreenAt(at, stage);
			const strips = stripMetrics(stage, shapes.length);
			onStrip = stage.phone && Math.abs(shift) < stage.height * 0.1 && y > strips.top + shift && y < strips.bottom + shift;
			if (onStrip) sideGoal = pulled = strip.side;
		}
		function onTouchMove(e: TouchEvent) {
			if (!trail.length || menuOpen || popup >= 0) return;
			e.preventDefault();
			const { clientX: x, clientY: y } = e.touches[0];
			const before = trail[trail.length - 1];
			if (!axis) {
				const dx = Math.abs(x - trail[0].x);
				const dy = Math.abs(y - trail[0].y);
				if (Math.hypot(dx, dy) < 6) return;
				axis = stage.phone && dx > dy ? 'x' : 'y';
			}
			trail.push({ x, y, t: e.timeStamp });
			if (axis === 'y') {
				goal += (before.y - y) * (stage.phone ? 1 : 2);
				if (stage.phone) pos = goal;
			} else if (onStrip) {
				pulled += before.x - x;
				sideGoal = strip.side = rubber(pulled, stripMetrics(stage, shapes.length).max);
			}
			changed = true;
		}
		function onTouchEnd(e: TouchEvent) {
			if (!trail.length || e.touches.length) return void (trail = []);
			const end = trail[trail.length - 1];
			const start = trail.find((p) => end.t - p.t < 100) ?? end;
			// No gliding if the finger had come to rest first
			const ms = e.timeStamp - end.t < 60 ? end.t - start.t : 0;
			const speed = (v: number) => (ms > 0 ? Math.max(-5, Math.min(5, v / ms)) : 0);
			if (axis === 'y') {
				floor = 0;
				if (stage.phone) glide = speed(start.y - end.y);
				else goal += speed(start.y - end.y) * 420;
			} else if (axis === 'x' && onStrip) {
				const { step, max } = stripMetrics(stage, shapes.length);
				sideGoal = Math.max(0, Math.min(max, Math.round((strip.side + speed(start.x - end.x) * 260) / step) * step));
			}
			trail = [];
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
				if (opened === 1 && !popupLanded && (popupScroller?.scrollTop ?? 0) < 8) brush?.press(e.clientX, e.clientY, stage.width, full, true, coloursAt);
				return;
			}
			pressed = { x: e.clientX, y: e.clientY };
			brush?.press(e.clientX, e.clientY, stage.width, full, e.pointerType !== 'touch' && !!(e.target as Element).closest?.('.links a, .bar a, .bar button'), coloursAt);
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

	<!-- Phones only: the text line of the first screen, and the list of names below it -->
	<div class="first" bind:this={first}><p>Collectible Craft &amp; Design</p></div>
	<ol class="list" bind:this={list} inert={popup >= 0}>
		{#each homeCards as card, i}
			<li>
				<span class="number">{String(i + 1).padStart(2, '0')}</span>
				<a href={card.href} draggable="false" data-sveltekit-preload-data={card.soon ? 'off' : undefined} onclick={(e) => openPiece(e, i)}>{card.label}<br /><span>{kindOf(card)}</span></a>
			</li>
		{/each}
	</ol>

	<div class="header" bind:this={header} inert={popup >= 0}>
		<button tabindex="0" onclick={openAbout} onpointermove={(e) => (e.currentTarget.style.cursor = onLetters(e) ? 'pointer' : 'default')} aria-label="About Studio Droptail">
			<img class="sdt-big-logo" bind:this={logo} src={homeLogo} width="1536" height="503" alt="Studio Droptail" loading="eager" draggable="false" />
		</button>
	</div>

	<div class="bar" bind:this={nav} inert={popup >= 0}>
		<span class="sound"><SoundButton /></span>
		<span class="what">Collectible Craft &amp; Design</span>
		<span class="pages" bind:this={pages}>
			<PageLinks bind:open={menuOpen} />
		</span>
		<span class="contact" class:on={atTop} bind:this={contact}><ContactLink /></span>
	</div>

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


	<SiteMenu bind:open={menuOpen} />
	<div class="menu-tools">
		<div class="banner-slot"><Banner /></div>
	</div>
	{#if menuOpen}<TopLinks bind:open={menuOpen} />{/if}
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
		overflow: clip;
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
	:global(html.keep-logo) .header,
	:global(html.glides) :is(.header, .bar, .pieces) {
		animation: none;
	}
	/* While the page glides to another, the letters that turn into their negative over photos are plain
	   black, because each of them moves by itself then */
	:global(html.moving) :is(.header, .bar) {
		mix-blend-mode: normal;
	}
	:global(html.moving) .bar {
		color: #000;
	}
	:global(html.moving) .header img {
		filter: invert(1);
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
	.leaving :is(.pieces, .bar, .first, .list) {
		opacity: 0;
	}

	/* So does everything around a piece that opens */
	.header,
	.line,
	.first,
	.list {
		transition: opacity 0.4s ease;
	}
	.piece-open :is(.header, .bar, .line, .name, .first, .list) {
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
		font: 450 var(--line-size) / 1.1 var(--line-font);
		mix-blend-mode: difference;
	}
	.bar > * {
		position: absolute;
		top: 0;
		white-space: nowrap;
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
	.sound {
		left: 1.42vw;
	}
	.what {
		left: 43.9vw;
	}
	.pages {
		left: 67.2vw;
	}

	.first,
	.list,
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

	/* Phones, placed as on the phone version of Dirty Hands: links at the top, a strip of photos under
	   them, the text line in the middle of the screen and the big logo at the bottom, which scroll away over
	   the list of names. The photos fly in front of it all, under the links. */
	@media (max-width: 900px) {
		/* The first screen is the part that Safari's bar at the bottom leaves free. The page itself goes on
		   behind that bar, where the top of the list already shows. */
		.page {
			--text: 14px;
			--first: 100vh;
			--whole: 100vh;
			height: var(--whole);
		}
		@supports (height: 100svh) {
			.page {
				--first: 100svh;
				--whole: 100lvh;
			}
		}
		/* The letters run from margin to margin and end 39px above the list. (In the file they start at
		   1.6% and end at 93.2% of its width, with 2.7% of it below them.) */
		.header {
			--logo: min((100vw - 32px) * 1.0925, 1.1 * var(--first));
			position: absolute;
			inset: 0 0 auto;
			height: var(--first);
			padding: 0 0 calc(39px - 0.0267 * var(--logo)) calc(16px - 0.0163 * var(--logo));
			z-index: 0;
		}
		.pieces,
		.links {
			pointer-events: none; /* only the photos themselves, so that the names and the logo can be tapped */
		}
		.links a,
		.list a {
			pointer-events: auto;
		}
		.line,
		.what {
			display: none;
		}
		.bar {
			display: flex;
			align-items: center;
			gap: 13px;
			height: 48px;
			padding: 0 16px;
			color: #000;
			background: #fff;
			mix-blend-mode: normal;
		}
		.bar > :is(.sound, .pages, .contact) {
			position: static;
		}
		.pages {
			margin-left: auto;
		}
		.bar .contact {
			opacity: 1;
			visibility: visible;
			translate: none;
		}
		.first,
		.list {
			--row: 19px;
			display: block;
			position: absolute;
			left: 0;
			right: 0;
			margin: 0;
			color: #000;
			font: 450 var(--line-size) / var(--row) var(--line-font);
		}
		.first {
			top: calc(var(--first) / 2 - 17px);
			padding: 0 16px;
			text-align: center;
		}
		.first p {
			margin: 0;
			padding-top: 8px;
			border-top: 1px solid #e3e2e0;
		}
		.list {
			top: 0;
			min-height: calc(2 * var(--whole) - var(--first)); /* so that the first screen has gone before it comes in again */
			padding: calc(6 * var(--row)) 16px calc(7 * var(--row));
			list-style: none;
			background: repeating-linear-gradient(#e3e2e0 0 1px, transparent 1px var(--row));
		}
		.list li {
			position: relative;
			height: calc(6 * var(--row));
			/* Next to the pile of pieces, which is 46% of the screen wide */
			padding-left: calc(min(46vw, 40vh) + 16px);
		}
		.number {
			position: absolute;
			left: 0;
		}
		.list a {
			color: inherit;
			text-decoration: none;
		}
		.number,
		.list a span {
			opacity: 0.45;
		}
	}
	@media (max-width: 374px) {
		.bar {
			gap: 10px;
		}
	}
</style>
