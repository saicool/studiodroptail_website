// Where everything on the homepage is at each moment of the scroll. No drawing here, only positions.
// The order and proportions were measured on a recording of dirtyhands.space:
// row of six -> ring that turns once -> the ring closes on the first piece -> it spins and loses its
// card -> it spins again and only a detail is left -> and, ours, it spins back and opens into the row.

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
	/** 1 shows only the detail (first piece) */
	detail: number;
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
export const SCREENS = 9;

/** Distance from the viewer to the screen's plane */
export const viewer = (s: Stage) => (s.phone ? s.width * 2 : Math.min(s.width, s.height * 1.95) * 0.8);

/** How far the text line has moved from its place under the row (0) to the top (1), and the line with it */
export function navAt(p: number) {
	return smooth(0.01, 0.17, p) * (1 - smooth(0.93, 0.998, p));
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
	const gather = smooth(0.02, 0.2, p);
	const close = smooth(0.7, 0.785, p);
	// Alone, the first piece stands clear above the logo's letters
	const centre = mix(ringY, s.phone ? ringY : s.logoTop * 0.53, close);
	const open = smooth(0.95, 0.998, p);
	const inRow = 1 - gather + open;

	// One turn: the last piece comes to the front first, ends with the first one in front
	const turned = mix(-0.9, n - 1, smooth(0.03, 0.17, p) * 0.13 + clamp((p - 0.12) / 0.62) * 0.87);

	// The first piece alone: two half spins that swap what is on it, and one back
	const spin1 = smooth(0.775, 0.835, p);
	const spin2 = smooth(0.845, 0.895, p);
	const spin3 = smooth(0.905, 0.95, p);
	const spun = (t: number) => (t < 0.5 ? t : t - 1) * Math.PI;
	const alone = spun(spin1) + spun(spin2) + spun(spin3);
	const bare = spin1 >= 0.5 && spin3 < 0.5 ? 1 : 0;
	const detail = spin2 >= 0.5 && spin3 < 0.5 ? 1 : 0;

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
		const hidden = !first && p > 0.7 && close >= 0.97 && open <= 0;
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
			detail: first ? detail : 0,
			opacity: hidden ? 0 : 1
		};
	});
}
