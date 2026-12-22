// How things move on the site. Timings and curves were measured on delvisunlimited.it.
import { cubicInOut, cubicOut } from 'svelte/easing';
import type { TransitionConfig } from 'svelte/transition';
import { preloadHome } from '$lib/data/home';

const matches = (query: string) => window.matchMedia(query).matches;

/** Visitors who asked their device for less motion get none of the movement below */
const calm = () => matches('(prefers-reduced-motion: reduce)');

let observer: IntersectionObserver | undefined;

function show(entries: IntersectionObserverEntry[]) {
	entries
		.filter((entry) => entry.isIntersecting)
		.forEach(async ({ target }, order) => {
			const node = target as HTMLElement;
			observer?.unobserve(node);
			// Give a photo that is still loading a moment, so it glides in with its card instead of popping in
			const img = node.querySelector('img');
			if (img && !img.complete) {
				await Promise.race([
					new Promise((done) => {
						img.addEventListener('load', done, { once: true });
						img.addEventListener('error', done, { once: true });
					}),
					new Promise((done) => setTimeout(done, 800))
				]);
			}
			node.style.setProperty('--order', String(order));
			node.classList.remove('reveal-wait');
		});
}

/**
 * For elements with the class "reveal" (or "reveal reveal-fade"), styled in routes/+layout.svelte.
 * What is on screen when a page opens glides in with CSS alone. This holds back whatever is
 * further down until the visitor scrolls to it. Things that arrive together follow one another.
 */
export function reveal(node: HTMLElement) {
	if (calm()) return;
	// One frame later, because the page only goes to its scroll position just after this runs
	const frame = requestAnimationFrame(() => {
		if (node.getBoundingClientRect().top < window.innerHeight - 50) return;
		observer ??= new IntersectionObserver(show, { rootMargin: '0px 0px -50px 0px' });
		observer.observe(node);
		node.classList.add('reveal-wait');
	});
	return {
		destroy() {
			cancelAnimationFrame(frame);
			observer?.unobserve(node);
		}
	};
}

/**
 * Going to the homepage: the page fades out while the homepage's first photos are fetched, then
 * the homepage fades in (routes/+page.svelte). Styled in routes/+layout.svelte.
 * Returns what to run once the homepage is up.
 */
export async function leaveForHome(): Promise<() => void> {
	const html = document.documentElement;
	const photos = preloadHome();
	// At the top of the About page the big logo is already where the homepage has it
	const logo = document.querySelector('.hero-logo') && window.scrollY < 2;
	html.classList.toggle('keep-logo', !!logo);
	const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));
	if (!calm()) {
		html.classList.add('going-home');
		await wait(350);
	}
	await Promise.race([photos, wait(500)]);
	return () => html.classList.remove('going-home');
}

/** A panel fading in and out over the page */
export function soft(_node: Element, { duration = 300 } = {}): TransitionConfig {
	return { duration: calm() ? 0 : duration, easing: cubicOut, css: (t) => `opacity: ${t}` };
}

/** The menu: slides in from the left on phones, fades in on computers */
export function menu(node: Element): TransitionConfig {
	if (calm() || !matches('(max-width: 900px)')) return soft(node);
	return { duration: 500, easing: cubicInOut, css: (_t, u) => `transform: translateX(${-100 * u}%)` };
}

/** The phone filter panel: slides in from the right */
export function panel(_node: Element): TransitionConfig {
	return {
		duration: calm() ? 0 : 350,
		easing: cubicOut,
		css: (_t, u) => `transform: translateX(${100 * u}%)`
	};
}

/** A small list dropping down from its button */
export function dropdown(_node: Element): TransitionConfig {
	return {
		duration: calm() ? 0 : 200,
		easing: cubicOut,
		css: (t, u) => `opacity: ${t}; transform: translateY(${-15 * u}px)`
	};
}
