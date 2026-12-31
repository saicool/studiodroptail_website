// Where everything on the homepage is at each moment of the scroll. No drawing here, only positions.
// The order and proportions were measured on a recording of dirtyhands.space:
// row of six -> ring that turns once -> the ring closes on the first piece -> it spins and loses its
// card -> and, ours, it spins back and opens into the row.

export type Card = {
	/** Centre on the screen's plane, in px, and depth towards the viewer */
	x: number;
	y: number;
	z: number;
	width: number;
	height: number;
	/** Turn around the upright axis, in radians */
	turn: number;
	/** 0 is flat; otherwise 1 / radius of the curve */
	bend: number;
	/** 1 is full light, lower is in the shade at the back of the ring */
	light: number;
	/** 1 is a normal card, 0 is the piece alone with no card behind it */
	card: number;
	opacity: number;
};

export type Stage = {
	width: number;
	height: number;
	/** Top of the big logo's letters */
	logoTop: number;
	phone: boolean;
};

const TAU = Math.PI * 2;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, v: number) => {
	const t = clamp((v - a) / (b - a));
	return t * t * t * (t * (t * 6 - 15) + 10);
};

/** How far to scroll for one full loop, in screens */
export const SCREENS = 8.5;

/** Distance from the viewer to the screen's plane */
export const viewer = (s: Stage) => (s.phone ? s.width * 2 : Math.min(s.width, s.height * 1.95) * 0.8);

/** How far the text line has moved from its place under the row (0) to the top (1), and the line with it */
export function navAt(p: number) {
	return smooth(0.01, 0.18, p) * (1 - smooth(0.926, 0.998, p));
}

/** Once the text line is at the top, the pages move along it towards Contact (0 to 1) */
export function pagesAt(p: number) {
	return smooth(0.18, 0.27, p) * (1 - smooth(0.85, 0.926, p));
}

export function rowMetrics(s: Stage) {
	const edge = s.phone ? 16 : Math.max(16, s.width * 0.0142);
	const top = s.phone ? 92 : edge; // under the Menu button
	const gap = edge;
	const below = 74; // room for the name that appears on hover, and for the text line
	const fit = (columns: number) => {
		const rows = 6 / columns;
		const tallest = (s.logoTop - top - below - gap * (rows - 1)) / rows;
		const column = (s.width - edge * 2 - gap * (columns - 1)) / columns;
		return { columns, rows, width: Math.max(40, Math.min(column, tallest / 1.25)) };
	};
	// Phones: two or three side by side, whichever shows them larger
	const options = (s.phone ? [2, 3] : [6]).map(fit);
	const { columns, rows, width } = options.sort((a, b) => b.width - a.width)[0];
	return { edge, columns, top, gap, width, bottom: top + rows * width * 1.25 + gap * (rows - 1) };
}

export function cardsAt(p: number, s: Stage, shapes: number[]): Card[] {
	const row = rowMetrics(s);
	const n = shapes.length;

	// The ring
	const basis = s.phone ? s.width * 1.6 : Math.min(s.width, s.height * 1.95);
	const ringY = s.phone ? row.top + (s.logoTop - row.top) * 0.48 : mix(s.logoTop, s.height * 0.5, 0.35) * 0.86;
	const gather = smooth(0.021, 0.212, p);
	const close = smooth(0.741, 0.831, p);
	// Alone, the first piece stands clear above the logo's letters
	const centre = mix(ringY, s.phone ? ringY : s.logoTop * 0.53, close);
	const open = smooth(0.947, 0.998, p);
	const inRow = 1 - gather + open;

	// One turn: the last piece comes to the front first, ends with the first one in front
	const turned = mix(-0.9, n - 1, smooth(0.032, 0.18, p) * 0.13 + clamp((p - 0.127) / 0.656) * 0.87);

	// The first piece alone: a half spin that takes its card away, and one that brings it back
	const spin1 = smooth(0.82, 0.884, p);
	const spin2 = smooth(0.9, 0.948, p);
	const spun = (t: number) => (t < 0.5 ? t : t - 1) * Math.PI;
	const alone = spun(spin1) + spun(spin2);
	const bare = spin1 >= 0.5 && spin2 < 0.5 ? 1 : 0;

	return shapes.map((shape, i) => {
		const col = i % row.columns;
		const line = Math.floor(i / row.columns);
		const step = row.columns > 1 ? (s.width - row.edge * 2 - row.width) / (row.columns - 1) : 0;
		const rowX = row.edge + row.width / 2 + col * step;
		const rowY = row.top + line * (row.width * 1.25 + row.gap) + (row.width * shape) / 2;

		// The last piece comes to the front first, then the one before it, down to the first
		const angle = ((turned + i - (n - 1)) / n) * TAU;
		const radius = basis * 0.285 * (1 - close);
		const ringW = basis * 0.172 * mix(1, s.phone ? 1.05 : 0.9, close);
		const lift = basis * 0.038 * (i % 2 ? -1 : 1) * (1 - close);
		const ringX = s.width / 2 + Math.sin(angle) * radius;
		const ringZ = Math.cos(angle) * radius;
		const depth = (Math.cos(angle) + 1) / 2;

		const first = i === 0;
		const t = clamp(inRow);
		// On the way back to the row the others slide out from behind the first piece
		const hidden = !first && p > 0.74 && close >= 0.97 && open <= 0;
		const facing = Math.atan2(Math.sin(angle), Math.cos(angle));
		return {
			x: mix(ringX, rowX, t),
			y: mix(centre + lift, rowY, t),
			z: mix(ringZ, 0, t) - (first ? 0 : (i + 1) * 0.6 * (close > 0.5 ? 1 : 0)),
			width: mix(ringW, row.width, t),
			height: mix(ringW, row.width, t) * shape,
			turn: facing * 0.32 * (1 - close) * (1 - t) + (first ? alone : 0),
			bend: ((1 - t) * (1 - close) * 1.15) / basis,
			light: mix(mix(0.66, 1, smooth(0.1, 0.62, depth)), 1, Math.max(t, close)),
			card: first && bare ? 0 : 1,
			opacity: hidden ? 0 : 1
		};
	});
}

/** What an opened piece stands with: nothing, a curved row of all its photos, or one photo on each side */
export type Company = 'alone' | 'row' | 'three';

/** An opened piece, standing in the middle; with company it is a little smaller */
export function frontCard(s: Stage, shape: number, company: Company): Card {
	const inRow = company !== 'alone';
	// Phones: the piece above, its two photos side by side below it, all of them whole
	const stacked = company === 'three' && s.phone;
	const height = stacked
		? Math.min(s.height * 0.3, s.width * 0.66)
		: company === 'three'
		? Math.min(s.height * 0.6, s.width * 0.27 * shape, s.width * 0.36)
		: inRow
		? Math.min(s.height * (s.phone ? 0.5 : 0.56), s.width * (s.phone ? 0.62 : 0.27) * shape)
		: Math.min(s.height * (s.phone ? 0.56 : 0.68), s.width * (s.phone ? 0.78 : 0.42) * shape);
	const y = s.height * (stacked ? 0.31 : s.phone ? 0.49 : inRow ? 0.5 : 0.51);
	return { x: s.width / 2, y, z: 0, width: height / shape, height, turn: 0, bend: 0, light: 1, card: 1, opacity: 1 };
}

/** Opens one piece: it comes to the middle, flat and large, while the others fade. open: 0 to 1. */
export function openCard(cards: Card[], which: number, open: number, front: Card): Card[] {
	const t = smooth(0, 1, open);
	return cards.map((c, i) => {
		if (i !== which) return { ...c, opacity: c.opacity * clamp(1 - open * 2.4) };
		return {
			x: mix(c.x, front.x, t),
			y: mix(c.y, front.y, t),
			z: mix(c.z, 0, t),
			width: mix(c.width, front.width, t),
			height: mix(c.height, front.height, t),
			turn: mix(c.turn, 0, t),
			// It curves on the way, like a sheet that is picked up
			bend: mix(c.bend, 0, t) + (Math.sin(t * Math.PI) * 0.9) / front.height,
			light: mix(c.light, 1, t),
			card: mix(c.card, 1, t),
			opacity: front.opacity
		};
	});
}
