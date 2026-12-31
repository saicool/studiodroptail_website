import adapter from '@sveltejs/adapter-netlify';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	kit: {
		// adapter-auto only supports some environments, see https://svelte.dev/docs/kit/adapter-auto for a list.
		// If your environment is not supported, or you settled on a specific environment, switch out the adapter.
		// See https://svelte.dev/docs/kit/adapters for more information about adapters.
		adapter: adapter(),
		prerender: {
			// "Order" is linked on every page but not made yet, so it shows the "not yet" (404) page.
			// Any other broken link still stops the build. Remove this once the Order page exists.
			handleHttpError: ({ path, message }) => {
				if (path !== '/order') throw new Error(message);
			}
		}
	}
};

export default config;
