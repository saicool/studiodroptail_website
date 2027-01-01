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
	/** Leaning to one side, in radians */
	tilt?: number;
	/** The part of the picture that shows: left, top, width, height, from 0 to 1. Beyond the edges it is empty. */
	part?: [number, number, number, number];
};

export type Stage = {
	width: number;
	height: number;
	/** Top of the big logo's letters */
	logoTop: number;
	phone: boolean;
	/** How far to scroll for one full loop, in px */
	total: number;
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
	const edge = Math.max(16, s.width * 0.0142);
	const top = edge;
	const gap = edge;
	const below = 74; // room for the name that appears on hover, and for the text line
	const fit = (columns: number) => {
		const rows = 6 / columns;
		const tallest = (s.logoTop - top - below - gap * (rows - 1)) / rows;
		const column = (s.width - edge * 2 - gap * (columns - 1)) / columns;
		return { columns, rows, width: Math.max(40, Math.min(column, tallest / 1.25)) };
	};
	const { columns, rows, width } = fit(6);
	return { edge, columns, top, gap, width, bottom: top + rows * width * 1.25 + gap * (rows - 1) };
}

export function cardsAt(p: number, s: Stage, shapes: number[]): Card[] {
	const row = rowMetrics(s);
	const n = shapes.length;

	// The ring
	const basis = Math.min(s.width, s.height * 1.95);
	const ringY = mix(s.logoTop, s.height * 0.5, 0.35) * 0.86;
	const gather = smooth(0.021, 0.212, p);
	const close = smooth(0.741, 0.831, p);
	// Alone, the first piece stands clear above the logo's letters
	const centre = mix(ringY, s.logoTop * 0.53, close);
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
		const ringW = basis * 0.172 * mix(1, 0.9, close);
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

// ---- Phones ----
// Measured on the phone version of dirtyhands.space: the page really scrolls. At the top is a strip of
// photos to swipe sideways, in the middle the text line, at the bottom the logo. Scrolling takes these up
// and off the screen, while the photos fly together into a pile, which turns over and shows the pieces
// without their cards next to a ruled list of their names. Ours then loops: the pile deals itself out
// again into the strip, which comes in from below.

const EDGE = 16;
const STRIP_TOP = 64;
const STRIP_GAP = 6;

export function stripMetrics(s: Stage, count: number) {
	const width = Math.min(s.width * 0.38, (s.height * 0.5 - 97) / 1.25); // stays clear of the text line
	const step = width + STRIP_GAP;
	return { top: STRIP_TOP, width, step, bottom: STRIP_TOP + width * 1.25, max: Math.max(0, EDGE * 2 + step * count - STRIP_GAP - s.width) };
}

/** How far the first screen has moved: up and away, and later in again from below */
export const firstScreenAt = (at: number, s: Stage) => (at <= s.total / 2 ? -at : s.total - at);

export type Strip = {
	/** How far it has been swiped, px */
	side: number;
	/** How fast it is going, 0 to 1: it curves a little while it moves */
	swing: number;
	/** The list of names: where the first one is when nothing is scrolled, and the distance between them, px */
	first: number;
	pitch: number;
};

// How each photo strays on its way to the pile: sideways, up, and leaning
const STRAY = [[0, 0, 0], [5, -9, 0.05], [-4, 7, -0.06], [7, -12, 0.08], [-5, 9, -0.05], [6, -14, 0.09]];

export function phoneCardsAt(at: number, s: Stage, shapes: number[], strip: Strip): Card[] {
	const { width, step } = stripMetrics(s, shapes.length);
	const shift = firstScreenAt(at, s);
	const away = clamp(Math.abs(shift) / (s.height * 0.75));
	const g = clamp(away / 0.55);
	const gather = g * g * (3 - 2 * g);
	const way = Math.sin(Math.PI * gather);

	const size = Math.min(s.width * 0.46, s.height * 0.4);
	const pileX = EDGE + size / 2;
	const pileY = s.height * 0.34 + size / 2;

	// The piece whose name is passing stands in front; they turn over from one to the next
	const last = shapes.length - 1;
	const passing = Math.min(last, Math.max(0, (pileY - strip.first + at) / strip.pitch));
	const over = smooth(0.25, 0.75, passing % 1);
	const front = Math.floor(passing) + (over >= 0.5 ? 1 : 0);
	// Before that it turns over once to lose its card, and at the end to get it back
	const bare = clamp((away - 0.56) / 0.3);
	const half = (t: number) => (t < 0.5 ? t : t - 1) * Math.PI;

	return shapes.map((shape, i) => {
		const behind = Math.abs(i - front);
		const [sideways, up, lean] = STRAY[i % STRAY.length];
		const x = EDGE + width / 2 + i * step - strip.side;
		const y = STRIP_TOP + (width * shape) / 2 + shift;
		const room = mix(0, shape - 1, gather); // in the pile all cards are square, with the whole photo inside
		return {
			x: mix(x, pileX, gather) + sideways * behind * way,
			y: mix(y, pileY, gather) + up * behind * way,
			z: -behind * 0.6,
			width: mix(width, size, gather),
			height: mix(width * shape, size, gather),
			turn: i === front ? half(bare) + half(over) : half(Math.min(bare, 0.5)) + ((x - s.width / 2) / s.width) * strip.swing * 0.5 * (1 - gather),
			bend: (strip.swing * (1 - gather) * 0.7) / s.width,
			light: 1,
			card: bare >= 0.5 ? 0 : 1,
			opacity: i === front || bare < 0.5 ? 1 : 0,
			tilt: lean * behind * way * 0.5,
			part: [-room / 2, 0, 1 + room, 1]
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
			opacity: front.opacity,
			tilt: mix(c.tilt ?? 0, 0, t),
			part: c.part && [mix(c.part[0], 0, t), 0, mix(c.part[2], 1, t), 1]
		};
	});
}
