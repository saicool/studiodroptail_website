<script lang="ts">
	// The homepage's brush on every other page. Pressing and dragging paints wherever nothing else
	// happens on a drag. Links, buttons and the photo slider keep working and only get a print, and so
	// does writing, which can still be selected. On a phone a tap leaves a print; a swipe scrolls.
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
		let host: HTMLElement = document.body;
		let top = 0;
		let width = 1, height = 1;
		const scrolled = () => (host === document.body ? window.scrollY : host.scrollTop);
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

		function press(target: Element, x: number, y: number, onLink: boolean) {
			canvas.getAnimations().forEach((a) => a.cancel());
			if (!frame) brush!.clear();
			const w = document.documentElement.clientWidth, h = window.innerHeight;
			width = w;
			height = h;
			canvas.style.cssText = `display: block; width: ${w}px; height: ${h}px`;
			place(target.closest<HTMLElement>('.modal, .popup') ?? document.body);
			around.look(width, height, down());
			looked = performance.now();
			brush!.press(x, y + down(), width, height, onLink, colours);
			if (!frame) {
				last = performance.now();
				frame = requestAnimationFrame(loop);
			}
		}

		let tap: { x: number; y: number; time: number; target: Element } | null = null;
		let painting = false; // this press paints, so the browser must not select or drag anything
		function onDown(e: PointerEvent) {
			tap = null;
			painting = false;
			const target = e.target as Element;
			if (e.button || !e.isPrimary || busy() || !target.closest || target.closest('input, textarea')) return;
			if (brush === undefined) return void start(); // very early: ready for the next one
			if (!brush) return;
			if (e.pointerType === 'touch') return void (tap = { x: e.clientX, y: e.clientY, time: e.timeStamp, target });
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
		function onMove(e: PointerEvent) {
			if (!held || !e.isPrimary) return;
			if (!e.buttons) return onUp();
			held.x = e.clientX;
			held.y = e.clientY;
			if (Math.hypot(held.x - held.fromX, held.y - held.fromY) > 6) held.dragging = true;
			point();
		}
		function onUp(e?: PointerEvent) {
			if (tap && e?.type === 'pointerup' && brush && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) < 10 && e.timeStamp - tap.time < 500)
				press(tap.target, tap.x, tap.y, reacts(tap.target));
			tap = null;
			if (held) brush?.lift();
			else if (e?.pointerType === 'touch') brush?.lift();
			held = null;
		}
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
