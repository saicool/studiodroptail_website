// All product content for the catalogue lives in this one file.
// To add a product: copy an entry, change its number, text and photos,
// and drop the photos into static/products/<category>/.

import { art } from './art';
import { rugs } from './rugs';

export type Product = {
	/** Product number as shown in the name, e.g. "001" */
	number: string;
	/** Display name, e.g. "#001 Free Verse" */
	name: string;
	/** Designer's name, shown on its own line under the name. Leave empty ("") when there is none. */
	designer: string;
	/** Main photo, shown in the grid and first in the gallery */
	image?: string;
	/** Second photo, shown when hovering over the card in the grid */
	hoverImage?: string;
	/** All photos for the product page gallery (defaults to image + hoverImage) */
	gallery?: string[];
	description?: string;
	artForm?: string;
	edition?: string;
	year?: string;
	/** One line per entry, e.g. metric then imperial */
	size?: string[];
	material?: string;
	colour?: string;
	/** Link to a downloadable PDF technical sheet */
	technicalSheet?: string;
	collection?: string;
	/** Supplier's own product code, for internal reference */
	code?: string;
	/** Story block for this piece only (photo + caption + text). Replaces the craft story of its art form. */
	story?: Story;
	/** Photos published elsewhere, shown in their own row with the publication's name */
	press?: { name: string; images: string[] };
	/** Rug numbers to show under "Related products" while the category has few pieces of its own */
	pairsWith?: string[];
};

export type Story = { image?: string; caption: string; tagline?: string; text: string };

export type Category = {
	slug: string;
	/** Title parts: light text, then bold text, as in the design (".ARTISANAL RUGS.") */
	titleLight: string;
	titleBold: string;
	/** Intro paragraphs. Wrap words in **double stars** to make them bold. */
	intro: string[];
	/** Story block on the product page (photo + caption + text) */
	story?: Story;
	/** Products per row on wide screens (4 when left out) */
	columns?: number;
	products: Product[];
};

const rugIntro = [
	'**Knotted, Woven, Tufted**, no matter the form. it will always represent as a symbol of healing and care.',
	'Every loop meticulously placed, every tuft tenderly pressed, these rugs embodies the epitome of **craftsmanship and artistry.**\na testament to the **skilled hands of rural India** that brought it to life.',
	'**Handcrafted in rural India and Nepal.**'
];

export const categories: Category[] = [
	{
		slug: 'artisanal-rugs',
		titleLight: '.ARTISANAL ',
		titleBold: 'RUGS.',
		intro: rugIntro,
		// The story block (loom photo + text) on product pages is hidden until its photo and text are ready:
		// story: { image: '/products/rugs/story.webp', caption: 'HAND KNOTTED RUGS', text: '...' },
		products: rugs
	},
	{
		slug: 'art-and-sculptures',
		titleLight: '.ART & ',
		titleBold: 'SCULPTURES.',
		intro: [
			'**Stitched, Wrapped, Assembled**, these are pieces that left the floor and found a body of their own.',
			'The same wool and the same patience as our rugs, given **weight, posture and character.**\nMade to be walked around, not walked on.'
		],
		columns: 2,
		products: art
	}
];

export function getCategory(slug: string) {
	return categories.find((c) => c.slug === slug);
}

export function productSlug(p: Product) {
	return `${p.number}-${p.name.replace(/^#\d+\s*/, '')}`
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/(^-|-$)/g, '');
}
