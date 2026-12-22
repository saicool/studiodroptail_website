import { error } from '@sveltejs/kit';
import { categories, getCategory, productSlug } from '$lib/data/catalogue';
import type { EntryGenerator, PageLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () =>
	categories.flatMap((c) => c.products.map((p) => ({ category: c.slug, product: productSlug(p) })));

export const load: PageLoad = ({ params }) => {
	const category = getCategory(params.category);
	const index = category?.products.findIndex((p) => productSlug(p) === params.product) ?? -1;
	if (!category || index < 0) error(404, 'Not found');
	const product = category.products[index];
	// Related products: four others, same collection first, then the next ones in the list
	const n = category.products.length;
	const others = Array.from({ length: n - 1 }, (_, i) => category.products[(index + 1 + i) % n]);
	const sameCollection = others.filter((p) => product.collection && p.collection === product.collection);
	const related = [...new Set([...sameCollection, ...others])].slice(0, 4);
	const relatedLinks = related.map((p) => ({ product: p, href: `/${category.slug}/${productSlug(p)}` }));
	// A small category fills the row with the rugs picked for this piece
	const rugCategory = getCategory('artisanal-rugs');
	if (rugCategory && category !== rugCategory) {
		for (const number of product.pairsWith ?? []) {
			const rug = rugCategory.products.find((p) => p.number === number);
			if (rug && relatedLinks.length < 4) relatedLinks.push({ product: rug, href: `/${rugCategory.slug}/${productSlug(rug)}` });
		}
	}
	return { category, product, related: relatedLinks };
};
