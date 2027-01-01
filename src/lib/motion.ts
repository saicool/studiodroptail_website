// How things move on the site. Timings and curves were measured on delvisunlimited.it.
import { cubicInOut, cubicOut } from 'svelte/easing';
import type { TransitionConfig } from 'svelte/transition';
import { tick } from 'svelte';
import { preloadHome } from '$lib/data/home';

const matches = (query: string) => window.matchMedia(query).matches;

/** Visitors who asked their device for less motion get none of the movement below */
const calm = () => matches('(prefers-reduced-motion: reduce)');

/** Whether this browser can glide from one state of the page to the next. Older ones get a plain fade. */
const glides = () => 'startViewTransition' in document && !calm();

let latest: ViewTransition | undefined;

/**
 * The one movement of the whole site, used between pages and for opening and closing the menu: what
 * was there fades, what comes rises softly into its place, and the line at the top (Sound, logo, About,
 * Menu, Order) glides from where it was to where it will be. Styled in routes/+layout.svelte.
 * "change" makes the change itself.
 */
export function glide(change: () => unknown): void {
	if (!glides()) return void change();
	const html = document.documentElement;
	html.classList.add('moving', 'glides');
	// Once the About page is scrolled its big logo fades with the page, instead of crossing the next one
	html.classList.toggle('scrolled', scrollY > 40);
	const now = (latest = document.startViewTransition(async () => {
		html.classList.remove('scrolled');
		await change();
		await tick();
	}));
	now.ready.catch(() => {}); // skipped, e.g. because the next one has already begun
	now.updateCallbackDone.catch(() => {});
	now.finished.catch(() => {}).then(() => {
		if (latest !== now) return;
		latest = undefined;
		html.classList.remove('moving');
	});
}

/** Resolves when nothing is gliding any more */
export const settled = async () => void (await latest?.finished.catch(() => {}));

/** For a click from one page to another. "complete" resolves when the new page is there. */
export function glideTo(complete: Promise<unknown>): Promise<void> | undefined {
	if (!glides()) return;
	return new Promise((ready) =>
		glide(async () => {
			ready();
			await complete.catch(() => {});
			await tick();
			// A moment for the first photos, so that they rise with the page instead of popping in
			const photos = [...document.querySelectorAll('img')].filter((img) => !img.complete && img.getBoundingClientRect().top < innerHeight);
			await Promise.race([Promise.all(photos.map((img) => img.decode().catch(() => {}))), new Promise((done) => setTimeout(done, 180))]);
		})
	);
}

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
			node.classList.add('arrives');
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
	// What comes with a new page rises together with that page
	if (!document.documentElement.classList.contains('moving')) node.classList.add('arrives');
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

/** The menu in older browsers: slides in from the left on phones, fades in on computers */
export function menu(node: Element): TransitionConfig {
	if (glides()) return { duration: 0 };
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
