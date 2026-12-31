// The homepage: six pieces in a row that gather into a turning ring as you scroll, then loop.
// Photos are in static/home/cards, all with room around the piece so nothing is cropped. Where the
// backdrop was white it is see-through, and the card's grey is drawn behind it.
// "shape" is height / width of the card. "colours" are the piece's own colours, the first two
// the most common: the brush paints with them when it is near. "thread" is the colour of the thread
// when the piece is opened. "soon" is a piece whose page isn't made yet.
export const homeCards = [
	{
		src: '/home/cards/01.webp',
		shape: 1.25,
		label: 'Metamorphosis',
		href: '/artisanal-rugs/006-metamorphosis',
		thread: '#a3271a',
		colours: ['#a3271a', '#5f78b0', '#d2a03e', '#34466f']
	},
	{
		src: '/home/cards/02.webp',
		shape: 1,
		label: 'Nomadic Threads',
		href: '/artisanal-rugs/040-nomadic-threads',
		thread: '#8f6a43',
		colours: ['#8f6a43', '#a8845a', '#6d4a2a', '#bb9a74']
	},
	{
		src: '/home/cards/03.webp',
		shape: 1.25,
		label: 'Afterglow',
		href: '/artisanal-rugs/016-afterglow',
		thread: '#c4795a',
		colours: ['#dba889', '#d3b394', '#c4795a', '#ecd3bb']
	},
	{
		src: '/home/cards/04.webp',
		shape: 1,
		label: 'Art & Sculptures',
		href: '/art-and-sculptures',
		thread: '#6b5a43',
		colours: ['#6b5a43', '#8a7657', '#4a4033', '#5d7064']
	},
	{
		src: '/home/cards/05.webp',
		shape: 1.25,
		label: 'Fine Furniture',
		href: '/fine-furniture',
		soon: true,
		thread: '#1b1715',
		colours: ['#1b1715', '#2e2926', '#0f0c0b', '#4a423c']
	},
	{
		src: '/home/cards/06.webp',
		shape: 1.25,
		label: 'Fine Furniture',
		href: '/fine-furniture',
		soon: true,
		thread: '#6b6866',
		colours: ['#9a9795', '#cfcccb', '#5e5b59', '#b5b2b0']
	}
];

/** The sound file for the "Sound" button, e.g. '/home/sound.mp3'. Empty until the sound is ready. */
export const homeSound = '';

export const homeLogo = '/Heading 1.svg';

let ready: Promise<unknown> | undefined;

/** Fetches the big logo and the photos, so they are there when the homepage fades in */
export function preloadHome() {
	const load = (src: string) => {
		const img = new Image();
		img.src = src;
		return img.decode().catch(() => {});
	};
	return (ready ??= Promise.all([homeLogo, ...homeCards.map((c) => c.src)].map(load)));
}
