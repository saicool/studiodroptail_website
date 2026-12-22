// Homepage photos. Each one is saved twice in static/home: 1200px wide, and 600px ("-600") for small
// screens. "height" is its height at 1200px wide, so its space is reserved before it loads.
// "col" is the column (0-3) it appears in.
export const homePhotos = [
	{ src: '/home/01', height: 1797, col: 2 },
	{ src: '/home/02', height: 799, col: 0 },
	{ src: '/home/03', height: 1797, col: 2 },
	{ src: '/home/04', height: 1797, col: 0 },
	{ src: '/home/05', height: 800, col: 3 },
	{ src: '/home/06', height: 1763, col: 0 },
	{ src: '/home/07', height: 1797, col: 1 },
	{ src: '/home/08', height: 1797, col: 3 },
	{ src: '/home/09', height: 1797, col: 1 },
	{ src: '/home/10', height: 2020, col: 0 },
	{ src: '/home/11', height: 1797, col: 2 },
	{ src: '/home/12', height: 799, col: 0 },
	{ src: '/home/13', height: 1797, col: 2 },
	{ src: '/home/14', height: 1797, col: 0 },
	{ src: '/home/15', height: 799, col: 3 },
	{ src: '/home/16', height: 1797, col: 0 },
	{ src: '/home/17', height: 1807, col: 1 },
	{ src: '/home/18', height: 1797, col: 3 },
	{ src: '/home/19', height: 1797, col: 1 },
	{ src: '/home/20', height: 1797, col: 0 }
];

export const homeSizes = '(max-width: 900px) 34vw, 25vw';
export const homeSrcset = (src: string) => `${src}-600.webp 600w, ${src}.webp 1200w`;
export const homeLogo = '/Heading 1.svg';

let ready: Promise<unknown> | undefined;

/** Fetches the big logo and the photos on the homepage's first screen, so they are there when it fades in */
export function preloadHome() {
	const load = (src: string, srcset = '') => {
		const img = new Image();
		img.sizes = homeSizes;
		img.srcset = srcset;
		img.src = src;
		return img.decode().catch(() => {});
	};
	return (ready ??= Promise.all([
		load(homeLogo),
		...homePhotos.slice(0, 4).map(({ src }) => load(`${src}.webp`, homeSrcset(src)))
	]));
}
