// The movement on the Order page, after the order page of Dirty Hands (own code).
// A mouse draws a short trail of silhouettes behind it. A click sends the first of them to a free place on
// one of the three shelves, where it gets its colours and the shelf gives a little. Under a finger one
// silhouette waits below the text: tapped, it goes to a shelf; dragged, it brings its trail along. Words make
// way for whatever passes through them. Scrolling, or swiping the shelves, turns them: the first and the
// third one way, the second the other, round and round.
import { sound } from '$lib/sound.svelte';
import type { orderPieces } from '$lib/data/order';

type Piece = (typeof orderPieces)[number];
type Spot = { x: number; y: number };
type Hole = { left: number; right: number };
/** Something drawn on the page. x is its middle, y its foot. */
type Thing = Spot & { piece: Piece; el: HTMLImageElement; w: number; h: number };
type Shelf = {
	el: HTMLElement;
	line: SVGPathElement;
	word: HTMLElement;
	twin: HTMLElement;
	wordAt: number; // the middle of the word when the shelf is where it began
	wordWidth: number;
	aside: number;
	top: number;
	foot: number;
	turn: number;
	goal: number;
	way: number;
	dips: { at: number; since: number }[];
};
type Placed = Thing & { shelf: Shelf; at: number; from: Spot; spin: number; since: number; landed: boolean; aside: number };
type Word = { el: HTMLElement; left: number; right: number; x: number };
type Line = { top: number; bottom: number; words: Word[] };

const FLIGHT = 750;
const ROWS = 40;
const clamp = (v: number, from = 0, to = 1) => Math.min(to, Math.max(from, v));
/** The share of the way to go in this frame, for a share that is meant for 1/60 second */
const share = (part: number, frames: number) => 1 - Math.pow(1 - part, frames);

/** Left and right edge of a piece at each height, from 0 to 1, so that words follow its outline */
const outlines = new Map<string, ([number, number] | null)[]>();
function readOutline({ src }: Piece, img: HTMLImageElement) {
	if (outlines.has(src) || !img.naturalWidth) return;
	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = ROWS;
	const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
	ctx.drawImage(img, 0, 0, ROWS, ROWS);
	const { data } = ctx.getImageData(0, 0, ROWS, ROWS);
	const rows: ([number, number] | null)[] = [];
	for (let y = 0; y < ROWS; y++) {
		const solid = [...Array(ROWS).keys()].filter((x) => data[(y * ROWS + x) * 4 + 3] > 60);
		rows.push(solid.length ? [solid[0] / ROWS, (solid[solid.length - 1] + 1) / ROWS] : null);
	}
	outlines.set(src, rows);
}

export function createShelves(root: HTMLElement, pieces: Piece[], calm: boolean) {
	const stage = root.querySelector<HTMLElement>('.stage')!;
	const text = root.querySelector<HTMLElement>('.text')!;
	const waiting = root.querySelector<HTMLButtonElement>('.waiting')!;
	const shelvesEl = root.querySelector<HTMLElement>('.shelves')!;
	const mouse = matchMedia('(hover: hover)').matches && !calm;

	const shelves: Shelf[] = [...root.querySelectorAll<HTMLElement>('.shelf')].map((el, i) => {
		const word = el.querySelector<HTMLElement>('.word')!;
		const twin = word.cloneNode(true) as HTMLElement;
		twin.setAttribute('aria-hidden', 'true');
		el.append(twin);
		return {
			el, word, twin,
			line: el.querySelector('path')!,
			wordAt: 0, wordWidth: 0, aside: 0, top: 0, foot: 0, turn: 0, goal: 0,
			way: [1, -0.8, 0.6][i],
			dips: []
		};
	});

	// The first stays first, because it is the one that waits under the text. The rest come in any order.
	const queue = [pieces[0], ...pieces.slice(1).map((p) => [Math.random(), p] as const).sort((a, b) => a[0] - b[0]).map(([, p]) => p)];
	const placed: Placed[] = [];
	let trail: Thing[] = [];

	let u = 1; // one pixel of a page 1400 wide
	let size = 66; // a piece's longest side
	let left = 0, width = 1; // the shelves
	let lines: Line[] = [];
	let margin = 16;

	const make = (piece: Piece, dark: boolean, at: Spot): Thing => {
		const el = new Image(piece.width, piece.height);
		el.alt = '';
		el.draggable = false;
		el.className = dark ? 'piece dark' : 'piece';
		el.onload = () => readOutline(piece, el);
		el.src = piece.src;
		if (dark) stage.prepend(el); // the first of the trail on top
		else stage.append(el);
		const thing = { piece, el, x: at.x, y: at.y, w: 0, h: 0 };
		fit(thing);
		return thing;
	};
	function fit(thing: Thing) {
		const scale = size / Math.max(thing.piece.width, thing.piece.height);
		thing.w = thing.piece.width * scale;
		thing.h = thing.piece.height * scale;
		thing.el.style.width = thing.w + 'px';
		thing.el.style.height = thing.h + 'px';
	}
	const put = (t: Thing, turn: number, grown = 1) =>
		(t.el.style.transform = `translate(${(t.x - t.w / 2).toFixed(1)}px, ${(t.y - t.h).toFixed(1)}px) rotate(${turn.toFixed(2)}deg) scale(${grown.toFixed(3)})`);

	/** Where something on a shelf is now that the shelf has turned */
	const round = (at: number, turn: number) => left + ((((at - left + turn) % width) + width) % width);

	function measure() {
		const box = root.getBoundingClientRect();
		const narrow = innerWidth <= 900;
		u = innerWidth / 1400;
		for (const shelf of shelves) for (const el of [shelf.word, shelf.twin]) el.style.transform = '';
		const first = shelves[0].el.getBoundingClientRect();
		left = first.left - box.left;
		width = first.width;
		size = first.height * (narrow ? 0.84 : 0.89);
		margin = narrow ? 16 : 20 * u;
		for (const shelf of shelves) {
			const r = shelf.el.getBoundingClientRect();
			shelf.top = r.top - box.top;
			shelf.foot = r.bottom - box.top;
			shelf.wordAt = left + shelf.word.offsetLeft + shelf.word.offsetWidth / 2;
			shelf.wordWidth = shelf.word.offsetWidth;
			shelf.el.querySelector('svg')!.setAttribute('viewBox', `0 0 ${width.toFixed(1)} 24`);
		}
		// The words as they stand, line by line
		const byLine = new Map<number, Line>();
		for (const el of text.querySelectorAll<HTMLElement>('.w')) {
			el.style.transform = '';
			const r = el.getBoundingClientRect();
			const top = Math.round(r.top - box.top);
			let line = byLine.get(top);
			if (!line) byLine.set(top, (line = { top, bottom: top + r.height, words: [] }));
			line.words.push({ el, left: r.left - box.left, right: r.right - box.left, x: 0 });
		}
		lines = [...byLine.values()];
		for (const t of [...trail, ...placed]) fit(t);
		wake();
	}

	/** How far a word, or a piece on a shelf, steps aside for what passes by */
	function wayOut(middle: number, half: number, shelf: Shelf, passing: Thing[], before: number) {
		let out = 0;
		for (const t of passing) {
			if (t.y < shelf.top || t.y - t.h > shelf.foot) continue;
			const room = Math.min(half, size * 0.4) + t.w / 2 + 10 * u;
			const off = middle - t.x;
			if (Math.abs(off) >= room) continue;
			// It keeps to the side it has chosen, so that it doesn't tremble in the middle
			const side = Math.abs(off) < room * 0.5 && before ? Math.sign(before) : off < 0 ? -1 : 1;
			const need = side * room - off;
			if (Math.abs(need) > Math.abs(out)) out = need;
		}
		return out;
	}

	function partWords(passing: Thing[], frames: number) {
		let moving = false;
		const gap = innerWidth <= 900 ? 8 : 12 * u;
		for (const line of lines) {
			let hole = null as Hole | null;
			for (const t of passing) {
				const top = t.y - t.h;
				if (t.y < line.top || top > line.bottom) continue;
				const rows = outlines.get(t.piece.src);
				let from = 1, to = 0;
				if (rows) {
					const a = Math.max(0, Math.floor(((line.top - top) / t.h) * ROWS));
					const b = Math.min(ROWS - 1, Math.ceil(((line.bottom - top) / t.h) * ROWS));
					for (let i = a; i <= b; i++) {
						const row = rows[i];
						if (row) (from = Math.min(from, row[0])), (to = Math.max(to, row[1]));
					}
				} else (from = 0), (to = 1);
				if (from >= to) continue;
				const l = t.x - t.w / 2 + from * t.w - gap, r = t.x - t.w / 2 + to * t.w + gap;
				hole = hole ? { left: Math.min(hole.left, l), right: Math.max(hole.right, r) } : { left: l, right: r };
			}
			let toLeft = 0, toRight = 0, middle = 0;
			if (hole) {
				middle = (hole.left + hole.right) / 2;
				for (const w of line.words) {
					if (w.right <= hole.left || w.left >= hole.right) continue;
					if ((w.left + w.right) / 2 < middle) toLeft = Math.min(toLeft, hole.left - w.right);
					else toRight = Math.max(toRight, hole.right - w.left);
				}
				// Never off the page
				const ends = line.words;
				toLeft = Math.min(0, Math.max(toLeft, margin - ends[0].left));
				toRight = Math.max(0, Math.min(toRight, innerWidth - margin - ends[ends.length - 1].right));
			}
			for (const w of line.words) {
				const goal = hole ? ((w.left + w.right) / 2 < middle ? toLeft : toRight) : 0;
				if (!goal && !w.x) continue;
				w.x += (goal - w.x) * share(Math.abs(goal) > Math.abs(w.x) ? 0.5 : 0.16, frames);
				if (!goal && Math.abs(w.x) < 0.2) w.x = 0;
				w.el.style.transform = w.x ? `translateX(${w.x.toFixed(1)}px)` : '';
				moving = true;
			}
		}
		return moving;
	}

	/** How far the shelf gives at this place */
	function give(shelf: Shelf, x: number, now: number) {
		let sum = 0;
		for (const dip of shelf.dips) {
			const s = (now - dip.since) / 1000;
			const off = (x - round(dip.at, shelf.turn)) / (size * 1.6);
			sum += Math.exp(-off * off) * Math.exp(-s / 0.3) * Math.cos(17 * s);
		}
		return sum * size * 0.075;
	}

	function bend(shelf: Shelf, now: number) {
		shelf.dips = shelf.dips.filter((d) => now - d.since < 1400);
		let d = 'M0 12';
		if (shelf.dips.length) for (let i = 1; i <= 140; i++) d += `L${((width * i) / 140).toFixed(1)} ${(12 + give(shelf, left + (width * i) / 140, now)).toFixed(2)}`;
		else d += `H${width.toFixed(1)}`;
		shelf.line.setAttribute('d', d);
		return shelf.dips.length > 0;
	}

	function freePlace() {
		for (let i = 0; i < 90; i++) {
			const shelf = shelves[Math.floor(Math.random() * shelves.length)];
			// Not where things are fading, at the very ends
			const x = left + width * 0.07 + Math.random() * width * 0.86;
			const at = round(x, -shelf.turn);
			const apart = (other: number) => {
				const d = Math.abs(at - round(other, 0));
				return Math.min(d, width - d);
			};
			if (apart(shelf.wordAt) < shelf.wordWidth / 2 + size * 0.5 + 10 * u) continue;
			if (placed.some((p) => p.shelf === shelf && apart(p.at) < size + 8 * u)) continue;
			return { shelf, at };
		}
		return null;
	}

	/** Sends a piece from where it is to a free place on a shelf */
	function send(piece: Piece, from: Spot) {
		let place = freePlace();
		// Full: the one that has stood there longest makes room
		if (!place || placed.length > pieces.length - 8) {
			const oldest = placed.shift();
			if (oldest) {
				oldest.el.animate([{ opacity: oldest.el.style.opacity || 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => oldest.el.remove();
				queue.push(oldest.piece);
				place ??= { shelf: oldest.shelf, at: oldest.at };
			}
		}
		if (!place) return void queue.push(piece);
		placed.push({ ...make(piece, false, from), ...place, from, spin: (Math.random() - 0.5) * 70, since: performance.now(), landed: false, aside: 0 });
		wake();
	}

	// --- The mouse and its trail
	const pointer = { x: 0, y: 0, since: 0, away: false, seen: 0 }; // away: on a link or the header, which the trail leaves free
	let held: { x: number; y: number; dragging: boolean } | null = null; // a finger on the waiting silhouette

	const local = (e: { clientX: number; clientY: number }) => {
		const box = root.getBoundingClientRect();
		return { x: e.clientX - box.left, y: e.clientY - box.top + size / 2 };
	};
	function startTrail(at: Spot, count: number) {
		pointer.since = performance.now();
		pointer.seen = 1;
		pointer.away = false;
		trail = queue.splice(0, count).map((piece) => make(piece, true, at));
	}
	function onMove(e: PointerEvent) {
		if (e.pointerType === 'touch') return;
		const at = local(e);
		if (!trail.length) startTrail(at, 5);
		Object.assign(pointer, at, { away: !!(e.target as Element).closest?.('a, button, .header-group') });
		wake();
	}
	let pressed: Spot | null = null;
	const onDown = (e: PointerEvent) => (pressed = e.button ? null : { x: e.clientX, y: e.clientY });
	function onClick(e: MouseEvent) {
		if (!trail.length || !pressed || (e.target as Element).closest('a, button')) return;
		// Painting is not a click
		if (Math.hypot(e.clientX - pressed.x, e.clientY - pressed.y) > 6) return;
		const first = trail.shift()!;
		first.el.remove();
		const last = trail[trail.length - 1] ?? first;
		trail.push(make(queue.shift()!, true, { x: last.x, y: last.y }));
		send(first.piece, { x: first.x, y: first.y });
	}

	// --- The waiting silhouette, for fingers
	const showWaiting = () => {
		const { src, width, height } = queue[0];
		const img = waiting.querySelector('img')!;
		img.width = width;
		img.height = height;
		img.src = src;
	};
	const waitingAt = () => {
		const box = root.getBoundingClientRect(), r = waiting.querySelector('img')!.getBoundingClientRect();
		return { x: (r.left + r.right) / 2 - box.left, y: r.bottom - box.top };
	};
	function sendWaiting(from: Spot) {
		send(queue.shift()!, from);
		showWaiting();
	}
	function onHold(e: PointerEvent) {
		if (e.pointerType === 'mouse') return;
		held = { x: e.clientX, y: e.clientY, dragging: false };
		waiting.setPointerCapture(e.pointerId);
	}
	function onHoldMove(e: PointerEvent) {
		if (!held) return;
		if (!held.dragging && Math.hypot(e.clientX - held.x, e.clientY - held.y) > 8) {
			held.dragging = true;
			startTrail(waitingAt(), 4);
			waiting.style.opacity = '0.25';
		}
		if (!held.dragging) return;
		Object.assign(pointer, local(e));
		wake();
	}
	function onHoldEnd(e: PointerEvent) {
		if (!held) return;
		const { dragging } = held;
		held = null;
		if (!dragging) return; // a tap: see its click
		waiting.style.opacity = '';
		const [first, ...rest] = trail;
		trail = [];
		queue.unshift(first.piece, ...rest.map((t) => t.piece));
		first.el.remove();
		for (const t of rest) t.el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' }).onfinish = () => t.el.remove();
		dragged = e.timeStamp;
		sendWaiting({ x: first.x, y: first.y });
	}
	let dragged = -1e9;
	const onTap = (e: MouseEvent) => e.timeStamp - dragged > 400 && sendWaiting(waitingAt());

	// --- Turning the shelves
	const turn = (by: number) => {
		for (const shelf of shelves) shelf.goal += by * shelf.way;
		wake();
	};
	function onWheel(e: WheelEvent) {
		if (!placed.length || document.querySelector('.category-overlay')) return;
		const sideways = Math.abs(e.deltaX) > Math.abs(e.deltaY);
		if (sideways || document.documentElement.scrollHeight <= innerHeight + 1) e.preventDefault();
		turn((sideways ? e.deltaX : e.deltaY) * (e.deltaMode ? 20 : 1) * 0.55);
	}
	let swipe: { x: number; from: number } | null = null;
	const onSwipe = (e: TouchEvent) => (swipe = { x: e.touches[0].clientX, from: e.touches[0].clientX });
	function onSwipeMove(e: TouchEvent) {
		if (!swipe) return;
		const { clientX } = e.touches[0];
		turn((clientX - swipe.x) * 1.4);
		swipe.x = clientX;
	}
	function onSwipeEnd() {
		if (swipe) turn((swipe.x - swipe.from) * 0.6);
		swipe = null;
	}

	// --- Every frame, for as long as something moves
	let frame = 0, last = 0;
	function wake() {
		if (frame) return;
		last = performance.now();
		frame = requestAnimationFrame(draw);
	}
	function draw(now: number) {
		const frames = clamp((now - last) / (1000 / 60), 0.2, 4);
		last = now;
		let moving = false;

		const seen = pointer.away ? 0 : 1;
		if (trail.length && pointer.seen !== seen) {
			pointer.seen += (seen - pointer.seen) * share(0.2, frames);
			if (Math.abs(seen - pointer.seen) < 0.01) pointer.seen = seen;
			else moving = true;
		}
		trail.forEach((t, i) => {
			const ahead = i ? trail[i - 1] : pointer;
			const dx = ahead.x - t.x, dy = ahead.y - t.y;
			t.x += dx * share(i ? 0.2 : 0.27, frames);
			t.y += dy * share(i ? 0.2 : 0.27, frames);
			const grown = held ? 1 : 1 - Math.pow(1 - clamp((now - pointer.since - i * 120) / 500), 3);
			// At rest only the first is there: the others have gone in behind it
			const behind = i ? clamp(Math.hypot(t.x - trail[0].x, t.y - trail[0].y) / (size * 0.5)) : 1;
			put(t, clamp(dx * 0.15, -40, 40), grown * behind * pointer.seen);
			if (Math.abs(dx) + Math.abs(dy) > 0.2 || grown < 1) moving = true;
		});

		const near = pointer.seen > 0.5 ? trail : [];
		for (const shelf of shelves) {
			const to = shelf.goal - shelf.turn;
			shelf.turn += to * share(mouse ? 0.06 : 0.1, frames);
			if (Math.abs(to) > 0.1) moving = true;
			const at = round(shelf.wordAt, shelf.turn);
			const aside = wayOut(at, shelf.wordWidth / 2, shelf, near, shelf.aside);
			shelf.aside += (aside - shelf.aside) * share(0.18, frames);
			if (Math.abs(aside - shelf.aside) > 0.1) moving = true;
			const x = at - shelf.wordAt + shelf.aside;
			shelf.word.style.transform = `translateX(${x.toFixed(1)}px)`;
			// Its twin comes in at the other end while it goes out at this one
			shelf.twin.style.transform = `translateX(${(x + (at > left + width / 2 ? -width : width)).toFixed(1)}px)`;
			if (bend(shelf, now)) moving = true;
		}

		for (const p of placed) {
			const t = clamp((now - p.since) / FLIGHT);
			const there = 1 - Math.pow(1 - t, 3);
			const at = round(p.at, p.shelf.turn);
			if (t < 1) moving = true;
			else if (!p.landed) {
				p.landed = true;
				if (!calm) sound.landing();
				p.shelf.dips.push({ at: p.at, since: now });
				if (!mouse) navigator.vibrate?.(14);
				moving = true;
			}
			if (p.landed) {
				const aside = wayOut(at, p.w / 2, p.shelf, near, p.aside);
				p.aside += (aside - p.aside) * share(0.18, frames);
				if (Math.abs(aside - p.aside) > 0.1) moving = true;
			}
			p.x = p.from.x + (at - p.from.x) * there + p.aside;
			p.y = p.from.y + (p.shelf.foot - 1 - p.from.y) * there - Math.sin(t * Math.PI) * size * 1.3 + (p.landed ? give(p.shelf, at, now) : 0);
			put(p, (1 - there) * p.spin + Math.sin(t * Math.PI) * p.spin * 0.3);
			const end = Math.min(at - left, left + width - at) / (width * 0.07);
			p.el.style.opacity = String(1 - there + there * clamp(end));
		}

		const passing = [...(pointer.seen > 0.5 ? trail.slice(0, 1) : []), ...placed.filter((p) => !p.landed)];
		if (partWords(passing, frames)) moving = true;
		frame = moving ? requestAnimationFrame(draw) : 0;
	}

	measure();
	if (mouse) queue.push(queue.shift()!); // the trail starts with any of them
	else showWaiting();
	// Less motion asked for: a few pieces simply stand there
	if (calm) for (let i = 0; i < 6; i++) (send(queue.shift()!, { x: 0, y: 0 }), (placed[i].since = -1e6));
	if (calm) showWaiting();

	const gone = new AbortController();
	const { signal } = gone;
	const quiet = { passive: true, signal };
	const resized = new ResizeObserver(measure);
	resized.observe(root);
	document.fonts.ready.then(() => !signal.aborted && measure());
	if (mouse) {
		window.addEventListener('pointermove', onMove, quiet);
		window.addEventListener('pointerdown', onDown, quiet);
		root.addEventListener('click', onClick, { signal });
	}
	window.addEventListener('wheel', onWheel, { passive: false, signal });
	shelvesEl.addEventListener('touchstart', onSwipe, quiet);
	shelvesEl.addEventListener('touchmove', onSwipeMove, quiet);
	shelvesEl.addEventListener('touchend', onSwipeEnd, quiet);
	shelvesEl.addEventListener('touchcancel', onSwipeEnd, quiet);
	waiting.addEventListener('pointerdown', onHold, { signal });
	waiting.addEventListener('pointermove', onHoldMove, { signal });
	waiting.addEventListener('pointerup', onHoldEnd, { signal });
	waiting.addEventListener('pointercancel', onHoldEnd, { signal });
	waiting.addEventListener('click', onTap, { signal });

	return () => {
		gone.abort();
		resized.disconnect();
		cancelAnimationFrame(frame);
		stage.replaceChildren();
		for (const { twin } of shelves) twin.remove();
	};
}
