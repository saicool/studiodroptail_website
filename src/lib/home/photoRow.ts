// The first look at a product: its photos in a curved row around the clicked piece. They open one after
// the other like a blind. As the product's page rises, each photo travels to its own place in the
// gallery on that page, and when the page has arrived the real gallery takes over.
import photoSizes from 'virtual:photo-sizes';
import { createCards, type Drawn } from './cards';
import { frontCard, viewer, type Card, type Stage } from './path';

const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
	const t = clamp((v - a) / (b - a));
	return t * t * t * (t * (t * 6 - 15) + 10);
};

type Box = number[]; // left, top, right, bottom
export type Piece = { src: string; shape: number; beside?: { left: number; right: number }; match?: { card: Box; photo: Box } };

/** Places to the left (-) and right (+) of the piece, in the order in which they open */
const PLACES = [1, -1, 2, -2];

export function createPhotoRow(canvas: HTMLCanvasElement, piece: Piece, gallery: string[]) {
	// A video has its first picture as a still
	const photos = gallery.map((src) => {
		const [w, h] = photoSizes[src] ?? [720, 1280];
		return { src: src.replace(/\.mp4$/, '.webp'), shape: h / w };
	});
	const n = photos.length;
	// The gallery goes round, so the last photos stand on the left. With fewer than four, each shows once.
	const three = !!piece.beside;
	// Where each photo has to go in the gallery, counted from its first photo
	const slotOf = (place: number) =>
		!piece.beside || !place ? place : place > 0 ? piece.beside.right - 1 : piece.beside.left - 1 - n;
	const places = three ? [-1, 1] : PLACES.slice(0, n >= 4 ? 4 : n - 1);
	const photoIn = (slot: number) => ((slot % n) + n) % n;
	const photoAt = (place: number) => photoIn(slotOf(place));

	// In a set of three a video plays, silently, over its still
	const films = places
		.filter((place) => three && gallery[photoAt(place)].endsWith('.mp4'))
		.map((place, i) => {
			const video = document.createElement('video');
			video.muted = video.loop = video.playsInline = true;
			video.preload = 'auto';
			video.src = gallery[photoAt(place)];
			return { place, video, photo: 1 + n + i, shows: -1 };
		});

	const cards = createCards(canvas, [piece.src, ...photos.map((p) => p.src), ...films.map(() => '')], () => {}, true);
	if (!cards) return null;

	const opened = places.map(() => 0);
	let age = 0;
	let flight = 0;
	let carried = false;
	let blank = true;

	/** The photos of the gallery on the product's page, by place; the first photo is place 0 */
	let slots: Map<number, Element> | null = null;
	function findSlots(scroller: HTMLElement) {
		if (!scroller.querySelector('.swiper-initialized')) return null;
		const all = [...scroller.querySelectorAll('.gallery .swiper-slide')]
			.map((el) => ({ el, x: el.getBoundingClientRect().left }))
			.sort((a, b) => a.x - b.x);
		const first = all.findIndex(({ el, x }) => (el as HTMLElement).dataset.index === '0' && x > -20);
		// Photos that don't stand in the row simply come up with the page
		const flying = [0, ...places].map(slotOf);
		all.forEach(({ el }, i) => el.toggleAttribute('data-at-home', !flying.includes(i - first)));
		return new Map(all.map(({ el }, i) => [i - first, el.querySelector('img, video') ?? el]));
	}

	/** Where a photo has to go. Those before the first one are not always there yet: they go off to its left. */
	function slotAt(slot: number) {
		const real = slots?.get(slot)?.getBoundingClientRect();
		if (real) {
			// On phones a wide photo is shown whole within its space, with white above and below
			const { shape } = photos[photoIn(slot)];
			const width = Math.min(real.width, real.height / shape), height = width * shape;
			return { x: real.left + (real.width - width) / 2, y: real.top + (real.height - height) / 2, width, height };
		}
		if (slot > 0) return null;
		const first = slots!.get(0)!.getBoundingClientRect();
		let x = first.left;
		let width = 0;
		for (let p = -1; p >= slot; p--) {
			width = first.height / photos[photoIn(p)].shape;
			x -= width + 8;
		}
		return { x, y: first.top, width, height: first.height };
	}

	/** Part of the picture on the card. At 1 the piece is just where the first photo of the gallery has it. */
	function partOf(t: number): [number, number, number, number] {
		if (!piece.match) return [0, 0, 1, 1];
		const { card: c, photo: p } = piece.match;
		const w = (c[2] - c[0]) / (p[2] - p[0]), h = (c[3] - c[1]) / (p[3] - p[1]);
		return [mix(0, c[0] - p[0] * w, t), mix(0, c[1] - p[1] * h, t), mix(1, w, t), mix(1, h, t)];
	}

	/** Where the photos stand around the piece */
	function standing(stage: Stage): Map<number, Card> {
		const front = frontCard(stage, piece.shape, three ? 'three' : 'row');
		const base = stage.phone ? stage.width * 1.3 : Math.min(stage.height, stage.width * 0.58);
		const gap = stage.phone ? 14 : stage.width * 0.0135;
		const row = new Map<number, Card>([[0, front]]);
		if (three) {
			// A calm set of three: all whole, level, equally tall and hardly turned
			for (const side of [-1, 1]) {
				const { height } = front;
				const width = height / photos[photoAt(side)].shape;
				const turn = stage.phone ? 0 : 0.16;
				const x = stage.phone ? (width + gap) / 2 : (front.width + width * Math.cos(turn)) / 2 + gap * 1.4;
				const y = stage.phone ? front.y + height + gap : front.y;
				row.set(side, { ...front, x: stage.width / 2 + side * x, y, width, turn: side * turn, bend: stage.phone ? 0 : 0.3 / base });
			}
			return row;
		}
		for (const side of [-1, 1]) {
			let edge = front.width / 2 + gap;
			for (const step of [1, 2]) {
				const place = side * step;
				const { shape } = photos[photoAt(place)];
				const height = Math.sqrt(0.15 * shape) * base;
				const width = height / shape;
				const turn = step === 1 ? 0.32 : 0.8;
				// How far its two ends reach on the screen; the near end looks larger (see the vertex shader)
				const near = viewer(stage) * 0.45;
				const reach = (d: number) => (d * Math.cos(turn)) / (1 + (d * Math.sin(turn)) / near);
				const inner = -reach(-width / 2), outer = reach(width / 2);
				const seen = inner + outer;
				row.set(place, {
					x: stage.width / 2 + side * (edge + inner),
					y: front.y + base * { '-2': 0.05, '-1': -0.035, '1': 0.045, '2': -0.02 }[String(place) as '1']!,
					z: 0,
					width,
					height,
					turn: side * turn,
					bend: 0.55 / base,
					light: 1,
					card: 1,
					opacity: step === 1 ? 1 : 0.4
				});
				edge += seen + gap;
			}
		}
		return row;
	}

	return {
		/**
		 * Draws one frame. rising: how far the product's page has come up, 0 to 1.
		 * carrying: the piece itself is drawn here now, on its way to the gallery, instead of on the homepage.
		 * busy: there is still something to close before the piece can go back to its place.
		 */
		draw(ms: number, stage: Stage, open: boolean, rising: number, scroller: HTMLElement, calm: boolean) {
			age += ms;
			// Closing: whatever was under way comes back first
			flight = open ? rising : calm ? 0 : Math.max(0, flight - ms / 260);
			if (open && flight > 0.001) slots ??= findSlots(scroller);
			const flying = flight > 0.001 && !!slots;

			const row = standing(stage);
			const list: Drawn[] = [];
			/** On the way from the row to the gallery; the nearer ones leave first */
			const travel = (place: number) => {
				const wait = Math.abs(place) * 0.07;
				const t = flying ? smooth(0.03 + wait, 0.82 + wait, flight) : 0;
				const from = row.get(place)!;
				const to = t ? slotAt(slotOf(place)) : null;
				if (!to) return { card: from, t: 0 };
				const shape = mix(from.height / from.width, to.height / to.width, clamp(t / 0.45));
				const height = mix(from.height, to.height, t);
				const card: Card = {
					...from,
					x: mix(from.x, to.x + to.width / 2, t),
					y: mix(from.y, to.y + to.height / 2, t),
					width: height / shape,
					height,
					turn: from.turn * (1 - t),
					bend: from.bend * (1 - t) + (Math.sin(t * Math.PI) * 0.35) / from.height,
					opacity: mix(from.opacity, 1, t)
				};
				return { card, t };
			};

			// The white around a rug turns into the grey of the cards, so each photo is a clean, whole card
			const tint = (t: number) => (three ? 1 : 0) * (1 - smooth(0.5, 0.95, t));

			places.forEach((place, i) => {
				const photo = photoAt(place) + 1;
				if (!cards.ready(photo)) return;
				const start = calm ? 0 : 560 + i * 110;
				if (open && age > start) opened[i] = Math.min(1, opened[i] + (calm ? 1 : ms / 620));
				if (!open) opened[i] = Math.max(0, opened[i] - (calm ? 1 : ms / 300));
				if (!opened[i]) return;
				const { card, t } = travel(place);
				const drawn: Drawn = { ...card, z: -Math.abs(place), photo, tint: tint(t), slit: Math.max(smooth(0, 1, opened[i]), open ? t : 0) };
				list.push(drawn);

				const film = films.find((f) => f.place === place);
				if (!film || calm) return;
				const { video } = film;
				if (video.paused) video.play().catch(() => {}); // where the browser won't play it, the still stays
				if (video.readyState >= 2 && !video.seeking && video.currentTime !== film.shows) {
					film.shows = video.currentTime;
					cards.film(film.photo, video);
				}
				if (!cards.ready(film.photo)) return;
				// Its last moments melt into its first picture, so that it starts again without a jump
				const left = video.duration - film.shows;
				list.push({ ...drawn, z: drawn.z + 0.01, photo: film.photo, tint: 0, opacity: card.opacity * mix(smooth(0, 0.8, left), 1, t) });
				// The video in the gallery runs along, so that nothing jumps when it takes over
				const real = flying && slots?.get(slotOf(place));
				if (real instanceof HTMLVideoElement && real.readyState && !real.seeking && Math.abs(real.currentTime - video.currentTime) > 0.15)
					real.currentTime = video.currentTime;
			});

			const carrying = flying && cards.ready(0) && cards.ready(1);
			// One frame longer than needed, so that the homepage has drawn the piece again before it goes here
			if (carrying || carried) {
				const { card, t } = travel(0);
				// The piece on its card becomes the first photo of the gallery
				list.push({ ...card, photo: 0, z: 0, part: partOf(smooth(0, 0.45, t)) }, { ...card, photo: 1, z: 0.01, tint: tint(t), opacity: smooth(0.38, 0.7, t) });
			}
			carried = carrying;

			if (list.length || !blank) cards.draw(list, stage, ms);
			blank = !list.length;
			return { carrying, busy: !open && (flying || opened.some((v) => v > 0.35)) };
		},
		/** While the real gallery is there, the videos here don't need to run */
		rest() {
			for (const { video } of films) if (!video.paused) video.pause();
		},
		destroy() {
			for (const { video } of films) {
				video.pause();
				video.removeAttribute('src');
				video.load();
			}
			cards.destroy();
		}
	};
}
