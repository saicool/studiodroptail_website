<script lang="ts">
	// The homepage's brush on every other page. Pressing and dragging paints wherever nothing else
	// happens on a drag. Links, buttons and the photo slider keep working and only get a print, and so
	// does writing, which can still be selected. On a phone every swipe paints while it scrolls, as on the
	// homepage and on the phone version of Dirty Hands; the browser does its own work undisturbed.
	// The homepage has its own brush (routes/+page.svelte); this one takes over there when the menu
	// or the page of a piece is open.
	import { onMount } from 'svelte';
	import { afterNavigate, beforeNavigate } from '$app/navigation';
	import { page } from '$app/state';
	import { createBrush } from '$lib/home/brush';
	import { MASK, createSurroundings, readAhead } from '$lib/home/surroundings';

	let canvas: HTMLCanvasElement;
	let leave = () => {};
	beforeNavigate((to) => {
		if (!to.willUnload) leave();
	});
	afterNavigate(() => document.documentElement.classList.contains('moving') && canvas?.style.setProperty('display', 'none'));

	const busy = () =>
		document.documentElement.matches('.sdt-loading, .going-home') ||
		(!page.error && page.route.id === '/' && !document.querySelector('.menu-open, .popup.landed'));

	/** Something that reacts to a click or a drag of its own */
	const reacts = (el: Element) => !!el.closest('a, button, label, select, summary, [role="button"], .swiper, .modal img, .modal video');

	/** Whether there are letters right under the mouse */
	function onLetters(el: Element, x: number, y: number) {
		const range = document.createRange();
		for (const node of el.childNodes) {
			if (node.nodeType !== Node.TEXT_NODE || !node.textContent?.trim()) continue;
			range.selectNodeContents(node);
			for (const r of range.getClientRects()) if (x > r.left - 3 && x < r.right + 3 && y > r.top && y < r.bottom) return true;
		}
		return false;
	}

	onMount(() => {
		let brush: ReturnType<typeof createBrush> | undefined;
		let gone = false;
		const around = createSurroundings();

		// Everything is made ready while the browser has nothing else to do
		const idle = (run: () => void) => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 3000 }) : setTimeout(run, 300));
		const start = () => {
			if (!gone && brush === undefined) brush = createBrush(canvas);
		};
		const prepare = () => {
			if (!gone && brush && !busy() && readAhead()) idle(prepare);
		};
		const early = setTimeout(() => idle(() => (start(), prepare())), 1200);
		let still: ReturnType<typeof setTimeout>;
		const onScroll = () => {
			clearTimeout(still);
			still = setTimeout(() => idle(prepare), 250);
		};

		// The canvas lies on the page itself and scrolls along with it, so paint stays where it was put.
		// For the next touch it moves to the part of the page that is then on the screen.
		// Under a finger the page moves along with it, so there the canvas stays on the screen instead: on
		// the page the finger would be standing still.
		let onScreen = false;
		let host: HTMLElement = document.body;
		let top = 0;
		let width = 1, height = 1;
		const scrolled = () => (onScreen ? 0 : host === document.body ? window.scrollY : host.scrollTop);
		const down = () => scrolled() - top;
		function place(on: HTMLElement) {
			if (canvas.parentElement !== on || host !== on) {
				on.append(canvas);
				host = on;
				brush!.clear();
				top = Math.floor(scrolled());
			}
			const by = Math.floor(scrolled()) - top;
			if (by) {
				brush!.slide(by);
				top += by;
			}
			canvas.style.top = `${top}px`;
		}

		let frame = 0;
		let last = 0;
		let looked = 0;
		const colours = (x: number, y: number) => around.coloursAt(x, y - down());
		function loop(now: number) {
			const ms = Math.min(50, Math.max(1, now - last));
			last = now;
			if (held && Math.abs(down()) >= 1) place(host);
			if (held) point();
			// Photos can slide or change under the paint
			if (now - looked > 200) {
				looked = now;
				around.look(width, height, down());
			}
			const alive = brush!.draw(now, ms, width, height, around.map, colours, 5 - Math.log2(MASK));
			frame = alive ? requestAnimationFrame(loop) : 0;
			if (!alive) canvas.style.display = 'none';
		}

		let held: { x: number; y: number; fromX: number; fromY: number; dragging: boolean } | null = null;
		const point = () => held?.dragging && brush!.move(held.x, held.y + down());

		function press(target: Element, x: number, y: number, onLink: boolean, finger = false) {
			canvas.getAnimations().forEach((a) => a.cancel());
			if (!frame || finger !== onScreen) {
				brush!.clear();
				onScreen = finger;
				top = Math.floor(scrolled());
			}
			const w = document.documentElement.clientWidth, h = window.innerHeight;
			width = w;
			height = h;
			canvas.style.cssText = `display: block; position: ${finger ? 'fixed' : 'absolute'}; width: ${w}px; height: ${h}px`;
			place(target.closest<HTMLElement>('.modal, .popup') ?? document.body);
			around.look(width, height, down());
			looked = performance.now();
			brush!.press(x, y + down(), width, height, onLink, colours);
			if (!frame) {
				last = performance.now();
				frame = requestAnimationFrame(loop);
			}
		}

		let painting = false; // this press paints, so the browser must not select or drag anything
		function onDown(e: PointerEvent) {
			if (e.pointerType === 'touch') return; // see onTouchStart
			painting = false;
			const target = e.target as Element;
			if (e.button || !e.isPrimary || busy() || !target.closest || target.closest('input, textarea')) return;
			if (brush === undefined) return void start(); // very early: ready for the next one
			if (!brush) return;
			if (page.route.id === '/order' && !reacts(target)) {
				// A click puts a piece on a shelf there, so only a drag paints, also from the writing
				painting = true;
				waiting = { target, x: e.clientX, y: e.clientY };
				return;
			}
			const only = reacts(target) || onLetters(target, e.clientX, e.clientY);
			press(target, e.clientX, e.clientY, only);
			if (only) return;
			painting = true;
			held = { x: e.clientX, y: e.clientY, fromX: e.clientX, fromY: e.clientY, dragging: false };
		}
		function onMouseDown(e: MouseEvent) {
			if (!painting || e.button) return;
			e.preventDefault();
			// What the browser would have done with a click on nothing
			getSelection()?.removeAllRanges();
			const field = document.activeElement;
			if (field?.matches('input, textarea')) (field as HTMLElement).blur();
		}
		let waiting: { target: Element; x: number; y: number } | null = null; // pressed, and not painting until it moves
		function onMove(e: PointerEvent) {
			if (waiting && e.buttons && e.pointerType !== 'touch' && Math.hypot(e.clientX - waiting.x, e.clientY - waiting.y) > 6) {
				const { target, x, y } = waiting;
				waiting = null;
				press(target, x, y, false);
				held = { x, y, fromX: x, fromY: y, dragging: false };
			}
			if (!held || !e.isPrimary || e.pointerType === 'touch') return;
			if (!e.buttons) return onUp();
			drag(e.clientX, e.clientY);
		}
		function drag(x: number, y: number) {
			if (!held) return;
			held.x = x;
			held.y = y;
			if (Math.hypot(held.x - held.fromX, held.y - held.fromY) > 6) held.dragging = true;
			point();
		}
		function onUp(e?: PointerEvent) {
			if (e?.pointerType === 'touch') return;
			waiting = null;
			if (held) brush?.lift();
			held = null;
		}

		// Fingers. Once the browser scrolls it ends the pointer events, but these go on.
		function onTouchStart(e: TouchEvent) {
			if (held) brush?.lift();
			held = null;
			const target = e.target as Element;
			if (e.touches.length > 1 || busy() || !target.closest || target.closest('input, textarea, select')) return;
			if (brush === undefined) start();
			if (!brush) return;
			const { clientX: x, clientY: y } = e.touches[0];
			press(target, x, y, false, true);
			held = { x, y, fromX: x, fromY: y, dragging: false };
		}
		const onTouchMove = (e: TouchEvent) => drag(e.touches[0].clientX, e.touches[0].clientY);
		function onTouchEnd() {
			if (held) brush?.lift();
			held = null;
		}
		const quiet = { passive: true, capture: true };
		window.addEventListener('touchstart', onTouchStart, quiet);
		window.addEventListener('touchmove', onTouchMove, quiet);
		window.addEventListener('touchend', onTouchEnd, quiet);
		window.addEventListener('touchcancel', onTouchEnd, quiet);
		// Going to another page: the paint stays behind
		leave = () => {
			held = null;
			brush?.lift();
			if (frame) canvas.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: 'forwards' });
			onScroll();
		};

		window.addEventListener('scroll', onScroll, { passive: true, capture: true });
		window.addEventListener('pointerdown', onDown);
		window.addEventListener('mousedown', onMouseDown);
		window.addEventListener('pointermove', onMove);
		window.addEventListener('pointerup', onUp);
		window.addEventListener('pointercancel', onUp);
		return () => {
			gone = true;
			clearTimeout(early);
			clearTimeout(still);
			cancelAnimationFrame(frame);
			brush?.destroy();
			canvas.remove();
			window.removeEventListener('scroll', onScroll, { capture: true });
			window.removeEventListener('touchstart', onTouchStart, quiet);
			window.removeEventListener('touchmove', onTouchMove, quiet);
			window.removeEventListener('touchend', onTouchEnd, quiet);
			window.removeEventListener('touchcancel', onTouchEnd, quiet);
			window.removeEventListener('pointerdown', onDown);
			window.removeEventListener('mousedown', onMouseDown);
			window.removeEventListener('pointermove', onMove);
			window.removeEventListener('pointerup', onUp);
			window.removeEventListener('pointercancel', onUp);
		};
	});
</script>

<canvas class="site-brush" bind:this={canvas} aria-hidden="true"></canvas>

<style>
	/* Over everything but the full-screen photos, which take it in when it is used there */
	.site-brush {
		display: none;
		position: absolute;
		top: 0;
		left: 0;
		z-index: 95;
		pointer-events: none;
		mix-blend-mode: difference;
	}
	@media print {
		.site-brush {
			display: none !important;
		}
	}
</style>
