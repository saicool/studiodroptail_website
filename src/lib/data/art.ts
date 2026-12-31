// Art & Sculptures. Each entry is one piece. Photos live in static/products/art/<number>-<1..4>.webp.
import type { Product } from './catalogue';

export const art: Product[] = [
	{
		number: '001',
		name: '#001 Lal Toro',
		technicalSheet: '/tech-sheets/Studio-Droptail-art-001-lal-toro-tech-sheet.pdf',
		designer: 'SDT Editions',
		// Grid card: three-quarter view (001-1) trimmed of its white border, then the material close-up on hover
		image: '/products/art/001-thumb.webp',
		hoverImage: '/products/art/001-4.webp',
		gallery: [
			'/products/art/001-1.webp',
			'/products/art/001-2.webp',
			'/products/art/001-3.webp',
			'/products/art/001-4.webp',
			'/products/art/001-5.webp'
		],
		description:
			'Head low, horns high, entirely at ease. This life-size presence is dressed from shoulder to hoof in deep red fringe, layered with strips of worn textile and finished with small wooden beads. The face is a patchwork of ochre and rose, the horns are wrapped in pale yarn, and a golden ring hangs from the nose. Part sculpture, part textile, it changes with every step you take around it.',
		artForm: 'Sculpture',
		edition: 'Limited Edition',
		year: '2026',
		size: ['L: 225 x H: 150 cm', 'L: 88.6 x H: 59.1’’'],
		material: 'Wool, cotton, wood & metal',
		colour: 'Deep red',
		code: 'ACS-002815',
		story: {
			image: '/products/art/001-story.webp',
			caption: 'WOOL, COTTON, WOOD & METAL',
			tagline: 'Material As Character.',
			text: 'Look closely and the coat becomes a landscape. Loose fringe, narrow strips of patterned textile and hundreds of knotted ends overlap row after row, many of them finished with a wooden bead. Nothing lies flat, so the red shifts from wine to rust as the light moves.'
		}
	},
	{
		// Folder "002 Ethereal Ardhanarishvara Bronze Casting Idol _ Swadesh"
		number: '002',
		name: '#002 Ardha Intero',
		technicalSheet: '/tech-sheets/Studio-Droptail-art-002-ardha-intero-tech-sheet.pdf',
		designer: '',
		// Grid card: front view trimmed close, then the face on hover
		image: '/products/art/002-thumb.webp',
		hoverImage: '/products/art/002-5.webp',
		gallery: [
			'/products/art/002-1.webp',
			'/products/art/002-2.webp',
			'/products/art/002-3.webp',
			'/products/art/002-4.webp',
			'/products/art/002-5.webp'
		],
		description:
			'One figure, two natures. Ardhanarishvara, the form in which Shiva and Parvati share a single body, stands a metre tall in bronze. On one side, a broad shoulder and a raised axe. On the other, a curved hip, a fuller line and a hand lifted as if mid-gesture. The weight rests on one leg, the body sways, and the two halves meet without a seam. Ardha is Sanskrit for half, intero Italian for whole.',
		artForm: 'Sculpture',
		size: ['L: 44 x W: 36.5 x H: 100 cm', 'L: 17.3 x W: 14.4 x H: 39.4’’'],
		material: 'Cast bronze',
		colour: 'Bronze, antique finish',
		code: '471022096',
		story: {
			image: '/products/art/002-story.webp',
			caption: 'CAST BRONZE',
			tagline: 'Two Halves, One Whole.',
			text: 'Come closer and the surface begins to speak. Warm brown metal deepens in the folds, and a blue-green tint settles into the crown, the beaded collar and the corners of the mouth. Behind the head, a pierced disc opens like a wheel, a detail kept for those who walk all the way around.'
		}
	}
];
