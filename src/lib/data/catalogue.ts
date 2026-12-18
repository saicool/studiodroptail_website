// All product content for the catalogue lives in this one file.
// To add a product: copy an entry, change its number, text and photos,
// and drop the photos into static/products/<category>/.

export type Product = {
	/** Product number as shown in the name, e.g. "001" */
	number: string;
	/** Display name, e.g. "#001 Carpet" */
	name: string;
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
	/** Link to a downloadable PDF technical sheet */
	technicalSheet?: string;
};

export type Category = {
	slug: string;
	/** Title parts: light text, then bold text, as in the design (".ARTISANAL RUGS.") */
	titleLight: string;
	titleBold: string;
	/** Intro paragraphs. Wrap words in **double stars** to make them bold. */
	intro: string[];
	/** Story block on the product page (photo + caption + text) */
	story?: { image?: string; caption: string; text: string };
	products: Product[];
};

const placeholderDetails = {
	description:
		'The symbolic power of fire is captured through the designs of three kilim rugs. Ember transforms the blazing firewood into burned-like shapes, evoking the fire’s fading intensity. Together, these rugs speak about the solace of being together and the solitude found in losing oneself in',
	artForm: 'Knotted',
	edition: 'Artisan availability - Limited',
	year: 'Timeless',
	size: ['L: 200 x H: 300 cm', 'L: 78.7 x H: 118.1’’'],
	material: 'NZ Wool'
};

const rugIntro = [
	'**Knotted, Woven, Tufted**, no matter the form. it will always represent as a symbol of healing and care.',
	'Every loop meticulously placed, every tuft tenderly pressed, these rugs embodies the epitome of **craftsmanship and artistry.**\na testament to the **skilled hands of rural India** that brought it to life.',
	'**Handcrafted in rural India and Nepal.**'
];

function carpets(count: number): Product[] {
	return Array.from({ length: count }, (_, i) => {
		const number = String(i + 1).padStart(3, '0');
		return { number, name: `#${number} Carpet`, designer: 'JR', ...placeholderDetails };
	});
}

export const categories: Category[] = [
	{
		slug: 'artisanal-rugs',
		titleLight: '.ARTISANAL ',
		titleBold: 'RUGS.',
		intro: rugIntro,
		story: {
			caption: 'HAND KNOTTED RUGS',
			text: placeholderDetails.description
		},
		products: carpets(28)
	},
	{
		slug: 'art-and-sculptures',
		titleLight: '.ART & ',
		titleBold: 'SCULPTURES.',
		// Placeholder copy from the Figma file (same as the rugs page) until the real text is ready
		intro: rugIntro,
		products: carpets(14)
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
