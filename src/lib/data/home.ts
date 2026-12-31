// The homepage: six pieces in a row that gather into a turning ring as you scroll, then loop.
// Photos are in static/home/cards, all with room around the piece so nothing is cropped. Where the
// backdrop was white it is see-through, and the card's grey is drawn behind it.
// "shape" is height / width of the card. "colours" are the piece's own colours, the first two
// the most common: the brush paints with them when it is near. "thread" is the colour of the thread
// when the piece is opened. "soon" is a piece whose page isn't made yet.
// "match" says where the piece is on its card and on the first photo of its page (left, top, right, bottom,
// from 0 to 1), so that the one can turn into the other without a jump.
// "beside" picks the photos of its page (counted from 1) that stand left and right of the opened piece, as
// a calm set of three; a video among them plays silently. Without it, all its photos stand around it in a curved row.
export const homeCards = [
	{
		src: '/home/cards/01.webp',
		shape: 1.25,
		label: 'Metamorphosis',
		beside: { left: 4, right: 3 },
		match: { card: [0.286, 0.151, 0.713, 0.848], photo: [0.172, 0.056, 0.807, 0.95] },
		href: '/artisanal-rugs/006-metamorphosis',
		thread: '#a3271a',
		colours: ['#a3271a', '#5f78b0', '#d2a03e', '#34466f']
	},
	{
		src: '/home/cards/02.webp',
		shape: 1,
		label: 'Nomadic Threads',
		beside: { left: 4, right: 2 },
		match: { card: [0.24, 0.101, 0.76, 0.899], photo: [0.044, 0.054, 0.95, 0.979] },
		href: '/artisanal-rugs/040-nomadic-threads',
		thread: '#8f6a43',
		colours: ['#8f6a43', '#a8845a', '#6d4a2a', '#bb9a74']
	},
	{
		src: '/home/cards/03.webp',
		shape: 1.25,
		label: 'Afterglow',
		beside: { left: 4, right: 3 },
		match: { card: [0.18, 0.185, 0.82, 0.814], photo: [0, 0, 1, 1] },
		href: '/artisanal-rugs/016-afterglow',
		thread: '#c4795a',
		colours: ['#dba889', '#d3b394', '#c4795a', '#ecd3bb']
	},
	{
		src: '/home/cards/04.webp',
		shape: 1,
		label: 'Ardhanarishvara',
		beside: { left: 4, right: 2 },
		match: { card: [0.3296, 0.0843, 0.6694, 0.9185], photo: [0.255, 0.063, 0.745, 0.937] },
		href: '/art-and-sculptures/002-ardhanarishvara',
		thread: '#6b5a43',
		colours: ['#6b5a43', '#8a7657', '#4a4033', '#5d7064']
	},
	{
		src: '/home/cards/05-dreamers.webp',
		shape: 1.25,
		label: 'Dreamers',
		beside: { left: 4, right: 3 },
		match: { card: [0.1917, 0.0517, 0.8208, 0.9208], photo: [0, 0, 1, 1] },
		href: '/artisanal-rugs/034-dreamers',
		thread: '#c22f7c',
		colours: ['#c22f7c', '#2a2430', '#d98324', '#3f8fa3']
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

/** Opening a product shows its photos in a curved row around it. false: only the piece itself. */
export const photoRow = true;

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
