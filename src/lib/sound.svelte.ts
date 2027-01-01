// The sound of the site. One for all pages, so it plays on when you go from page to page. It behaves as on
// Dirty Hands (own code, own recordings; see data/sounds.ts): a quiet background, a texture that answers
// to scrolling, swiping, clicks and links, a sweep when something opens, and the background muffled while
// the menu or a piece lies over the page. It starts only with the Sound button.
import { bar, bars, everywhere, loudness, sounds, type Ground } from '$lib/data/sounds';

type Name = keyof typeof sounds;

let on = $state(false);
let ctx: AudioContext | undefined;
let all: GainNode; // everything, for fading in and out
let air: BiquadFilterNode; // what the background passes through
let moves: GainNode;
/** The backgrounds visited so far play together; only the one of this page is heard */
const grounds: Partial<Record<Ground, GainNode>> = {};
let place: Ground = 'studio';
/** Whether this page has any sound at all */
const here = () => everywhere || place === 'home';
const buffers: Partial<Record<Name, AudioBuffer>> = {};
let covers = 0; // how many things lie over the page
const OPEN = 18000, MUFFLED = 420; // Hz

function start() {
	const session = (navigator as Navigator & { audioSession?: { type: string } }).audioSession;
	if (session) session.type = 'playback'; // iPhones: also with the switch on silent, since it was asked for
	const c = (ctx = new AudioContext());
	all = c.createGain();
	all.gain.value = 0;
	all.connect(c.destination);
	air = c.createBiquadFilter();
	air.type = 'lowpass';
	air.frequency.value = covers ? MUFFLED : OPEN;
	air.connect(all);
	moves = c.createGain();
	moves.gain.value = 0;
	moves.connect(all);
	// What this page needs first
	enter(1);
	for (const name of ['movement', 'opening', 'landing'] as const) load(name);
}

/** Which background this page has */
const ground = () => (sounds[place] ? place : 'studio');
/** Brings this page's background in, from "level", the first time it is needed */
function enter(level: number) {
	const name = ground();
	if (!grounds[name]) {
		const gain = (grounds[name] = ctx!.createGain());
		gain.gain.value = level;
		gain.connect(air);
	}
	load(name);
}

const asked = new Set<Name>();
function load(name: Name) {
	if (!sounds[name] || asked.has(name) || !ctx) return;
	asked.add(name);
	const c = ctx;
	fetch(sounds[name])
		.then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status)))
		.then((data) => c.decodeAudioData(data))
		.then((buffer) => {
			buffers[name] = buffer;
			if (name === 'movement') loop(buffer, moves, 1);
			else if (name in grounds) loop(buffer, grounds[name as Ground]!, loudness[name], bars[name]);
		})
		.catch(() => {}); // the others go on without it
}

/** Plays a recording over and over. Each round begins while the last one fades, so no seam is heard. */
function loop(buffer: AudioBuffer, to: AudioNode, volume: number, inBars?: number) {
	const c = ctx!;
	const round = inBars && inBars * bar;
	const melt = round ? Math.max(0.02, buffer.duration - round) : Math.min(4, buffer.duration / 4);
	const fade = (from: number, until: number) =>
		Float32Array.from({ length: 33 }, (_, i) => volume * (until > from ? Math.sin((i / 32) * (Math.PI / 2)) : Math.cos((i / 32) * (Math.PI / 2))));
	// Music joins on the bar that is going on now, a little way in
	let next = round ? Math.floor(c.currentTime / bar) * bar : c.currentTime + 0.05;
	const ahead = () => {
		while (next < c.currentTime + 3) {
			const source = c.createBufferSource(), gain = c.createGain();
			source.buffer = buffer;
			const at = Math.max(next, c.currentTime + 0.01);
			gain.gain.setValueAtTime(0, at);
			gain.gain.setValueCurveAtTime(fade(0, 1), at, melt);
			gain.gain.setValueCurveAtTime(fade(1, 0), next + buffer.duration - melt, melt);
			source.connect(gain).connect(to);
			source.start(at, at - next);
			source.onended = () => gain.disconnect();
			next += buffer.duration - melt;
		}
	};
	ahead();
	setInterval(ahead, 1000); // the clock of the sound stands still while it is off
}

function once(name: Name) {
	const buffer = buffers[name];
	if (!on || !ctx || !buffer || ctx.state !== 'running') return;
	const source = ctx.createBufferSource(), gain = ctx.createGain();
	source.buffer = buffer;
	source.playbackRate.value = 0.95 + Math.random() * 0.1; // never twice quite the same
	gain.gain.value = loudness[name];
	source.connect(gain).connect(all);
	source.onended = () => gain.disconnect();
	source.start();
}

/** From where it is now to a new value: first evenly for "s" seconds, then to rest */
function ease(param: AudioParam, to: number, s: number) {
	const now = ctx!.currentTime;
	const from = param.value;
	param.cancelScheduledValues(now);
	param.setValueAtTime(from, now);
	param.linearRampToValueAtTime(to, now + s);
}

let lastMove = 0;
/** Something moved, from 0 (barely) to 1 (fast) */
function move(strength: number) {
	if (!on || !ctx || !buffers.movement) return;
	const now = ctx.currentTime;
	if (now - lastMove < 0.05) return;
	lastMove = now;
	const loud = loudness.movement * (0.25 + 0.75 * Math.min(1, strength));
	ease(moves.gain, Math.max(moves.gain.value, loud), 0.18);
	moves.gain.setTargetAtTime(0, now + 0.25, 0.4);
}

let sleep: ReturnType<typeof setTimeout>;
function play(now: boolean) {
	clearTimeout(sleep);
	if (now && !ctx) start();
	if (!ctx) return;
	if (now) {
		ctx.resume().catch(() => {});
		ease(all.gain, 1, 3);
	} else {
		ease(all.gain, 0, on ? 1.6 : 0.8);
		sleep = setTimeout(() => ctx?.suspend().catch(() => {}), 1700);
	}
}

export const sound = {
	get on() {
		return on;
	},
	toggle() {
		on = !on;
		if (here()) play(on);
	},
	/** On which page the visitor is: one background gives way to the other */
	at(next: Ground) {
		if (next === place) return;
		const before = here();
		place = next;
		if (on && here() !== before) play(here()); // silent pages: the music waits where it was
		if (!ctx || !here()) return;
		enter(0);
		for (const name in grounds) grounds[name as Ground]!.gain.setTargetAtTime(name === ground() ? 1 : 0, ctx.currentTime, 0.7);
	},
	/** Something opens */
	opening: () => once('opening'),
	/** A piece lands on a shelf */
	landing: () => once('landing'),
	/** Something lies over the page: the background sounds as if from behind a door. Returns how to lift it. */
	cover() {
		once('opening');
		covers++;
		const change = () => ctx && (ctx.state === 'running' ? air.frequency.setTargetAtTime(covers ? MUFFLED : OPEN, ctx.currentTime, 0.3) : (air.frequency.value = covers ? MUFFLED : OPEN));
		change();
		return () => {
			covers--;
			change();
		};
	}
};

/** Listens to how the visitor moves. Called once, by the root layout. */
export function listen() {
	const gone = new AbortController();
	const quiet = { passive: true, capture: true, signal: gone.signal };
	let over: Element | null = null;
	addEventListener('pointerover', (e) => {
		if (e.pointerType === 'touch') return;
		const link = (e.target as Element).closest?.('a, button') ?? null;
		if (link && link !== over) move(0.25);
		over = link;
	}, quiet);
	addEventListener('click', () => move(0.6), quiet);
	addEventListener('wheel', (e) => move(Math.max(Math.abs(e.deltaX), Math.abs(e.deltaY)) / 120), quiet);
	let y = scrollY;
	addEventListener('scroll', () => {
		const way = Math.abs(scrollY - y);
		y = scrollY;
		if (way > 2) move(way / 120);
	}, quiet);
	let finger = { x: 0, y: 0 };
	const at = (e: TouchEvent) => ({ x: e.touches[0].clientX, y: e.touches[0].clientY });
	addEventListener('touchstart', (e) => (finger = at(e)), quiet);
	addEventListener('touchmove', (e) => {
		const now = at(e);
		move(Math.hypot(now.x - finger.x, now.y - finger.y) / 20);
		finger = now;
	}, quiet);
	// Silent while another tab or app is in front; and phones may have stopped it on their own
	document.addEventListener('visibilitychange', () => on && here() && play(!document.hidden), quiet);
	addEventListener('pointerup', () => on && here() && ctx?.state !== 'running' && ctx?.resume().catch(() => {}), quiet);
	return () => gone.abort();
}
