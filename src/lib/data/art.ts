// Art & Sculptures. Each entry is one piece. Photos live in static/products/art/<number>-<1..4>.webp.
import type { Product } from './catalogue';

export const art: Product[] = [
	{
		number: '001',
		name: '#001 Bull',
		designer: '',
		image: '/products/art/001-1.webp',
		hoverImage: '/products/art/001-2.webp',
		gallery: [
			'/products/art/001-1.webp',
			'/products/art/001-2.webp',
			'/products/art/001-3.webp',
			'/products/art/001-4.webp'
		],
		description:
			'Head low, horns high, entirely at ease. This life-size presence is dressed from shoulder to hoof in deep red fringe, layered with strips of worn textile and finished with small wooden beads. The face is a patchwork of ochre and rose, the horns are wrapped in pale yarn, and a golden ring hangs from the nose. Part sculpture, part textile, it changes with every step you take around it.',
		artForm: 'Sculpture',
		size: ['150 x 225 cm', '59.1 x 88.6’’'],
		material: 'Wool, cotton, wood & metal',
		colour: 'Deep red',
		code: 'ACS-002815',
		story: {
			image: '/products/art/001-story.webp',
			caption: 'WOOL, COTTON, WOOD & METAL',
			tagline: 'A Rug That Learned To Stand.',
			text: 'Look closely and the coat becomes a landscape. Loose fringe, narrow strips of patterned pile and hundreds of knotted ends overlap row after row, many of them finished with a wooden bead. Nothing lies flat, so the red shifts from wine to rust as the light moves.'
		},
		press: {
			name: 'Harper’s Bazaar India',
			images: [
				'/products/art/001-press-1.webp',
				'/products/art/001-press-2.webp',
				'/products/art/001-press-3.webp'
			]
		},
		pairsWith: ['006', '008', '021', '001']
	}
];
