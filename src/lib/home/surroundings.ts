// What is on the screen of an ordinary page, for the brush: the colours of every photo and piece of
// writing, and where the photos are. The homepage knows this itself; here it is read from the page.
import { toRgb, type Colours, type Rgb } from './brush';

type Look = {
	colours: Colours;
	/** Small copy of the photo in which its white backdrop is left out */
	shape: HTMLCanvasElement;
};
type Thing = { x: number; y: number; w: number; h: number; colours: Colours; behind: number; look?: Look };

const ink: Colours = ['#343233', '#4b4948', '#252425', '#5c5a58'].map(toRgb); // charcoal, as on the homepage
const SMALL = 40; // px, the small copies
export const MASK = 4; // the map of the photos is this many times smaller than the screen

const looks = new Map<string, Look>();

/** The four main colours of a photo, without its white backdrop */
function coloursOf(data: Uint8ClampedArray, cutOut: boolean): Colours {
	const groups = new Map<number, { sum: number[]; n: number }>();
	for (let i = 0; i < data.length; i += 4) {
		const [r, g, b, a] = data.subarray(i, i + 4);
		if (a < 128 || (cutOut && Math.min(r, g, b) > 228)) continue;
		const key = ((r >> 5) << 6) | ((g >> 5) << 3) | (b >> 5);
		const group = groups.get(key) ?? { sum: [0, 0, 0], n: 0 };
		// Bright colours count for more than greys, as they do for the eye
		const weight = 1 + (3 * (Math.max(r, g, b) - Math.min(r, g, b))) / 255;
		[r, g, b].forEach((v, k) => (group.sum[k] += v * weight));
		group.n += weight;
		groups.set(key, group);
	}
	const all = [...groups.values()]
		.sort((a, b) => b.n - a.n)
		.map(({ sum, n }) => sum.map((v) => v / n / 255) as Rgb);
	if (!all.length) return ink;
	// Take the most common ones that also differ from each other
	const found: Colours = [];
	for (const apart of [0.22, 0.1, 0]) {
		for (const c of all) {
			if (found.length === 4) break;
			if (!found.includes(c) && found.every((f) => Math.hypot(...f.map((v, k) => v - c[k])) >= apart)) found.push(c);
		}
	}
	while (found.length < 4) found.push(found[found.length - 1]);
	// Averages are duller than the piece looks, and very pale paint would not show on the white page
	return found.map((c) => {
		const bright = 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
		return c.map((v) => Math.min(1, Math.max(0, bright + (v - bright) * 1.4)) * Math.min(1, 0.74 / bright)) as Rgb;
	});
}

type Photo = HTMLImageElement | HTMLVideoElement;
const isVideo = (el: Photo): el is HTMLVideoElement => el instanceof HTMLVideoElement;

function lookOf(el: Photo): Look | undefined {
	const src = isVideo(el) ? el.src : el.currentSrc || el.src;
	const known = looks.get(src);
	if (known) return known;
	if (isVideo(el) ? el.readyState < 2 : !el.complete || !el.naturalWidth) return;
	const shape = document.createElement('canvas');
	shape.width = shape.height = SMALL;
	const pen = shape.getContext('2d', { willReadFrequently: true })!;
	pen.drawImage(el, 0, 0, SMALL, SMALL);
	const picture = pen.getImageData(0, 0, SMALL, SMALL);
	const { data } = picture;
	const white = (i: number) => data[i + 3] < 128 || Math.min(data[i], data[i + 1], data[i + 2]) > 235;
	// White along most of its edge: a piece on a white backdrop
	let edge = 0;
	for (let k = 0; k < SMALL; k++) for (const p of [k, SMALL * (SMALL - 1) + k, k * SMALL, k * SMALL + SMALL - 1]) edge += +white(p * 4);
	const cutOut = edge > SMALL * 2;
	const look = { colours: coloursOf(data, cutOut), shape };
	for (let i = 0; i < data.length; i += 4) data[i + 3] = cutOut && white(i) ? 0 : 255;
	pen.putImageData(picture, 0, 0);
	looks.set(src, look);
	return look;
}

/** Whatever lies over the rest of the page, or else the page */
const inFront = () =>
	document.querySelector('.modal') ??
	document.querySelector('.sheet[role="dialog"]') ??
	document.querySelector('.category-overlay') ??
	document.querySelector('.popup.landed') ??
	document.body;

const onScreen = (r: DOMRect) => r.width > 0 && r.height > 0 && r.bottom > 0 && r.right > 0 && r.top < innerHeight && r.left < innerWidth;

const photosIn = (root: Element) =>
	[...root.querySelectorAll<Photo>('img, video')].filter((el) => {
		const r = el.getBoundingClientRect();
		return r.width > 60 && r.height > 60 && onScreen(r) && !/\.svg$/.test((el as HTMLImageElement).currentSrc || el.src) && +getComputedStyle(el).opacity > 0.5;
	});

/** Reads one photo that hasn't been read yet, so that there is less to do when the brush comes down */
export function readAhead(): boolean {
	const next = photosIn(inFront()).find((el) => !looks.has(isVideo(el) ? el.src : el.currentSrc || el.src) && (isVideo(el) ? el.readyState >= 2 : el.complete && el.naturalWidth));
	return !!next && !!lookOf(next);
}

/** The photo itself within its element: some have white space around them, or are fitted into a box */
function within(el: Photo) {
	const r = el.getBoundingClientRect();
	const style = getComputedStyle(el);
	const px = (v: string) => parseFloat(v) || 0;
	const left = px(style.paddingLeft), top = px(style.paddingTop);
	const box = { x: r.x + left, y: r.y + top, w: r.width - left - px(style.paddingRight), h: r.height - top - px(style.paddingBottom) };
	const [nw, nh] = isVideo(el) ? [el.videoWidth, el.videoHeight] : [el.naturalWidth, el.naturalHeight];
	if (style.objectFit !== 'contain' || !nw || !nh) return box;
	const k = Math.min(box.w / nw, box.h / nh);
	return { x: box.x + (box.w - nw * k) / 2, y: box.y + (box.h - nh * k) / 2, w: nw * k, h: nh * k };
}

/** Four shades of a flat colour, such as the banner's */
const shades = (css: string): Colours => {
	const c = (css.match(/[\d.]+/g) ?? ['0', '0', '0']).slice(0, 3).map((v) => +v / 255) as Rgb;
	return [1, 0.86, 0.72, 0.93].map((k) => c.map((v) => v * k) as Rgb);
};

export function createSurroundings() {
	const map = document.createElement('canvas');
	const pen = map.getContext('2d')!;
	const range = document.createRange();
	let things: Thing[] = [];

	return {
		map,
		/** Looks around. down: how far the canvas of the brush is above the screen, in px */
		look(width: number, height: number, down: number) {
			const root = inFront();
			things = [];
			for (const el of photosIn(root)) {
				const look = lookOf(el);
				if (look) things.push({ ...within(el), colours: look.colours, behind: 0, look });
			}
			things.reverse(); // the one on top first
			for (const el of root.querySelectorAll('h1, h2, h3, p, dt, dd, li, figcaption, address, .caption, .filter, .category-name, .logo img, .hero-logo img, .page-links, .sound-button, .bottom > *, .contacts .grid > *')) {
				range.selectNodeContents(el);
				const r = (el instanceof HTMLImageElement ? el : range).getBoundingClientRect();
				// Writing has to be clearly nearer than a photo, as on the homepage
				if (onScreen(r)) things.push({ x: r.x, y: r.y, w: r.width, h: r.height, colours: ink, behind: 24 });
			}

			const w = Math.ceil(width / MASK), h = Math.ceil(height / MASK);
			if (map.width !== w || map.height !== h) {
				map.width = w;
				map.height = h;
			}
			pen.clearRect(0, 0, w, h);
			const flat = (r: { x: number; y: number; width: number; height: number }) => pen.fillRect(r.x / MASK, (r.y + down) / MASK, r.width / MASK, r.height / MASK);
			for (const t of things) if (t.look) pen.drawImage(t.look.shape, t.x / MASK, (t.y + down) / MASK, t.w / MASK, t.h / MASK);
			// Coloured areas count as photos: the paint is dark there and shows their negative
			for (const el of document.querySelectorAll('.banner, .error-page')) {
				const r = el.getBoundingClientRect();
				if (!onScreen(r) || (el.matches('.error-page') && root !== document.body)) continue;
				flat(r);
				if (!el.matches('.error-page')) things.push({ x: r.x, y: r.y, w: r.width, h: r.height, colours: shades(getComputedStyle(el).backgroundColor), behind: 120 });
			}
		},
		/** The colours of whatever is nearest to a point on the screen */
		coloursAt(x: number, y: number): Colours {
			let best = Infinity;
			let found = ink;
			for (const t of things) {
				const d = Math.hypot(Math.max(t.x - x, 0, x - t.x - t.w), Math.max(t.y - y, 0, y - t.y - t.h)) + t.behind;
				if (d < best) {
					best = d;
					found = t.colours;
				}
			}
			return found;
		}
	};
}
