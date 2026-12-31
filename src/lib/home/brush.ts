// The brush that follows the mouse: a dry, many-haired stroke that fades away behind it. It takes
// its colours from whatever it is next to, so each hair can carry a different colour of that piece.

type Rgb = [number, number, number];
type Dab = { x: number; y: number; nx: number; ny: number; width: number; born: number; run: number; paint: Rgb[] };

const HAIRS = 34;
const LIFE = 1500; // ms until a dab is gone
const PAINTS = 6;

export const toRgb = (hex: string): Rgb => {
	const n = parseInt(hex.slice(1), 16);
	return [n >> 16, (n >> 8) & 255, n & 255];
};

// Repeatable randomness, so a hair keeps its character along the stroke
const noise = (a: number, b: number) => {
	const v = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
	return v - Math.floor(v);
};
/** Smooth noise along the stroke */
const along = (hair: number, d: number) => {
	const i = Math.floor(d);
	const f = d - i;
	const t = f * f * (3 - 2 * f);
	return noise(hair, i) * (1 - t) + noise(hair, i + 1) * t;
};

export function createBrush(canvas: HTMLCanvasElement) {
	const pen = canvas.getContext('2d')!;
	const hairs = Array.from({ length: HAIRS }, (_, i) => ({
		place: ((i + 0.5) / HAIRS) * 2 - 1 + (noise(i, 1) - 0.5) * 0.05,
		thick: 0.6 + noise(i, 2) * 1.1,
		// Neighbouring hairs mostly share a colour, so the stroke reads as bands of paint
		paint: Math.floor(((i / HAIRS) * PAINTS + noise(i, 3) * 1.6) % PAINTS),
		wet: 0.35 + noise(i, 4) * 0.65
	}));
	let dabs: Dab[] = [];
	let x = 0, y = 0, tx = 0, ty = 0;
	let down = false;
	let paint: Rgb[] | null = null;
	let run = 0;
	let dirty = false;

	return {
		/** The mouse is here, next to something with these colours */
		move(nx: number, ny: number) {
			tx = nx;
			ty = ny;
			if (!down) {
				x = nx;
				y = ny;
				down = true;
			}
		},
		lift() {
			down = false;
		},
		/** Draws one frame. Returns true while there is paint on the screen. */
		draw(now: number, ms: number, width: number, height: number, coloursAt: (x: number, y: number) => Rgb[]) {
			const ratio = Math.min(1.5, window.devicePixelRatio || 1);
			const w = Math.round(width * ratio);
			const h = Math.round(height * ratio);
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
			}
			const full = Math.min(84, Math.max(44, width * 0.045));

			// The brush trails a little behind the mouse, which rounds off its path
			let moving = false;
			if (down) {
				const pull = 1 - Math.exp(-ms / 55);
				const fromX = x, fromY = y;
				const goX = (tx - x) * pull, goY = (ty - y) * pull;
				const length = Math.hypot(goX, goY);
				moving = Math.hypot(tx - x, ty - y) > 0.5;
				if (length > 0.4) {
					const steps = Math.ceil(length / 7);
					for (let i = 1; i <= steps; i++) {
						x = fromX + (goX * i) / steps;
						y = fromY + (goY * i) / steps;
						const next = coloursAt(x, y);
						// New paint mixes in over a short distance instead of switching
						const take = Math.min(1, (length / steps) / 70);
						paint = paint
							? paint.map((c, k) => c.map((v, j) => v + (next[k % next.length][j] - v) * take) as Rgb)
							: Array.from({ length: PAINTS }, (_, k) => [...next[k % next.length]] as Rgb);
						const last = dabs[dabs.length - 1];
						let px = -goY / length, py = goX / length;
						if (last && now - last.born < 120) {
							// Turn gradually, like a flat brush in the hand
							px = last.nx * 0.78 + px * 0.22;
							py = last.ny * 0.78 + py * 0.22;
							const l = Math.hypot(px, py) || 1;
							px /= l;
							py /= l;
						}
						run += length / steps;
						const speed = length / Math.max(1, ms); // px per ms
						dabs.push({ x, y, nx: px, ny: py, width: full * Math.min(1, 0.35 + speed * 0.9), born: now, run, paint });
					}
				}
			}
			while (dabs.length && (now - dabs[0].born > LIFE || dabs.length > 420)) dabs.shift();
			if (!dabs.length) {
				if (dirty) pen.clearRect(0, 0, w, h);
				dirty = false;
				paint = null;
				return moving;
			}

			dirty = true;
			pen.setTransform(1, 0, 0, 1, 0, 0);
			pen.clearRect(0, 0, w, h);
			pen.setTransform(ratio, 0, 0, ratio, 0, 0);
			pen.lineCap = 'round';
			const gap = full / HAIRS;
			for (const [n, hair] of hairs.entries()) {
				for (let i = 2; i < dabs.length; i++) {
					const a = dabs[i - 1], b = dabs[i];
					if (b.born - a.born > 120) continue; // the brush was lifted in between
					const age = (now - b.born) / LIFE;
					// Hairs run dry one after another, from the outside in, and leave streaks
					const dry = along(n, b.run / 90) * 0.6 + along(n + 50, b.run / 17) * 0.25;
					const left = hair.wet + 0.45 - dry - age * age * 1.5 - Math.abs(hair.place) * age * 0.5;
					if (left <= 0.04) continue;
					const c = b.paint[hair.paint];
					pen.strokeStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${Math.min(1, left * 2.2)})`;
					pen.lineWidth = gap * hair.thick * (1 + Math.min(1, left)) * (b.width / full);
					const wa = (a.width / 2) * hair.place, wb = (b.width / 2) * hair.place;
					pen.beginPath();
					pen.moveTo(a.x + a.nx * wa, a.y + a.ny * wa);
					pen.lineTo(b.x + b.nx * wb, b.y + b.ny * wb);
					pen.stroke();
				}
			}
			return true;
		}
	};
}
