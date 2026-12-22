declare module 'virtual:photo-sizes' {
	/** Width and height in pixels of every photo in static/products, by its address on the site */
	const sizes: Record<string, [number, number] | undefined>;
	export default sizes;
}
