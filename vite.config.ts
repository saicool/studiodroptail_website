import { readdirSync } from 'node:fs';
import { imageSizeFromFile } from 'image-size/fromFile';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig, type Plugin } from 'vite';

// Lets the product gallery know every photo's shape before the photo has loaded, so slides
// never change width halfway through a slide. The sizes are read from static/products each time
// the site is built, so new photos need nothing extra (restart `npm run dev` to pick them up).
function photoSizes(): Plugin {
	const id = 'virtual:photo-sizes';
	return {
		name: 'photo-sizes',
		resolveId: (source) => (source === id ? '\0' + id : undefined),
		async load(source) {
			if (source !== '\0' + id) return;
			const files = readdirSync('static/products', { recursive: true, encoding: 'utf8' })
				.map((file) => file.replaceAll('\\', '/'))
				.filter((file) => /\.(webp|jpe?g|png)$/i.test(file))
				.sort();
			const sizes: Record<string, [number, number]> = {};
			for (const file of files) {
				const { width, height } = await imageSizeFromFile(`static/products/${file}`);
				sizes[`/products/${file}`] = [width, height];
			}
			return `export default ${JSON.stringify(sizes)}`;
		}
	};
}

export default defineConfig({
	plugins: [photoSizes(), sveltekit()]
});
