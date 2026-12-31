// The homepage: six pieces in a row that gather into a turning ring as you scroll, then loop.
// Photos are in static/home/cards, all with room around the piece so nothing is cropped. Where the
// backdrop was white it is see-through, and the card's grey is drawn behind it.
// "shape" is height / width of the card. "colours" are the piece's own colours, most common first:
// the brush paints with them when the mouse is near.
export const homeCards = [
	{
		src: '/home/cards/01.webp',
		shape: 1.25,
		label: 'Metamorphosis',
		href: '/artisanal-rugs/006-metamorphosis',
		colours: ['#a3271a', '#7386af', '#405179', '#d2ae5e', '#171013', '#9c4c28']
	},
	{
		src: '/home/cards/02.webp',
		shape: 1,
		label: 'Nomadic Threads',
		href: '/artisanal-rugs/040-nomadic-threads',
		colours: ['#896742', '#9d7b55', '#75532e', '#b3916b', '#593714', '#c1af9b']
	},
	{
		src: '/home/cards/03.webp',
		shape: 1.25,
		label: 'Afterglow',
		href: '/artisanal-rugs/016-afterglow',
		colours: ['#dabca2', '#cdac91', '#e4cab2', '#bd997e', '#c98a68', '#a27a65']
	},
	{
		src: '/home/cards/04.webp',
		shape: 1,
		label: 'Art & Sculptures',
		href: '/art-and-sculptures',
		colours: ['#625340', '#786850', '#463c30', '#8d7f68', '#5d6a5c', '#aa9984']
	},
	{
		src: '/home/cards/05.webp',
		shape: 1.25,
		label: 'Fine Furniture',
		href: '/fine-furniture',
		colours: ['#100d0b', '#2b2726', '#4a433e', '#bfb6a8', '#1c1816', '#948b7f']
	},
	{
		src: '/home/cards/06.webp',
		shape: 1.25,
		label: 'Fine Furniture',
		href: '/fine-furniture',
		colours: ['#a9a5a3', '#686461', '#ccc8c6', '#8f8b88', '#3a3735', '#d9d6d4']
	}
];

/** Only the red wool of the first piece: what is left of it at the end of the loop */
export const homeDetail = '/home/cards/01-red.webp';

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
	return (ready ??= Promise.all([homeLogo, homeDetail, ...homeCards.map((c) => c.src)].map(load)));
}
