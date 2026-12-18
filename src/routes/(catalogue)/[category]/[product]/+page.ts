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
	// Related products: the next four in the same category
	const n = category.products.length;
	const related = Array.from({ length: Math.min(4, n - 1) }, (_, i) => category.products[(index + 1 + i) % n]);
	return { category, product, related };
};
