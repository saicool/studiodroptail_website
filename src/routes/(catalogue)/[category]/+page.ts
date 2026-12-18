import { error } from '@sveltejs/kit';
import { categories, getCategory } from '$lib/data/catalogue';
import type { EntryGenerator, PageLoad } from './$types';

export const prerender = true;

export const entries: EntryGenerator = () => categories.map((c) => ({ category: c.slug }));

export const load: PageLoad = ({ params }) => {
	const category = getCategory(params.category);
	if (!category) error(404, 'Not found');
	return { category };
};
