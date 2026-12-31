// Draws the homepage cards with WebGL, because they curve like sheets of paper, which CSS can't do.
import type { Card, Stage } from './path';
import { viewer } from './path';

const vertex = `
attribute vec2 at;
uniform vec3 place; // x, y, turn
uniform vec2 size, screen;
uniform float bend, near, zoom;
varying vec2 uv;
void main() {
	uv = at;
	vec3 p = vec3((at.x - .5) * size.x, (at.y - .5) * size.y, 0.);
	if (abs(bend) > 1e-6) {
		float a = p.x * bend;
		p.z = (cos(a) - 1.) / bend;
		p.x = sin(a) / bend;
	}
	float c = cos(place.z), s = sin(place.z);
	p = vec3(p.x * c + p.z * s, p.y, p.z * c - p.x * s);
	// Each card has its own vanishing point, in its middle, so its curve shows evenly above and below
	float w = (near - p.z) / near;
	vec2 on = p.xy / w * zoom + place.xy - screen * .5;
	gl_Position = vec4(on.x / screen.x * 2. * w, -on.y / screen.y * 2. * w, 0., w);
}`;

const fragment = `
precision mediump float;
varying vec2 uv;
uniform sampler2D photo;
uniform float light, card, opacity, slit, tint;
uniform vec4 part; // the part of the picture that shows: left, top, width, height
uniform vec3 paper;
void main() {
	if (abs(uv.y - .5) > slit * .5) discard; // opening like a blind, from the middle
	vec4 t = texture2D(photo, uv * part.zw + part.xy); // colours already multiplied by alpha
	float a = max(t.a, card) * opacity;
	if (a < .01) discard;
	t.rgb *= mix(vec3(1.), paper, tint);
	vec3 c = t.rgb + paper * (1. - t.a) * card;
	gl_FragColor = vec4(c * light * opacity, a);
}`;

const COLUMNS = 24;

export type Drawn = Card & {
	/** Which picture; without it, the one at the same place in the list */
	photo?: number;
	/** How far it has opened from its middle line, 0 to 1 */
	slit?: number;
	/** 1 gives a photo with a white backdrop the same grey as the cards */
	tint?: number;
	/** The part of the picture that shows: left, top, width, height, from 0 to 1. Beyond the edges it is empty. */
	part?: [number, number, number, number];
};

export function createCards(canvas: HTMLCanvasElement, sources: string[], onload: () => void, atOnce = false) {
	// preserveDrawingBuffer: the brush reads this picture, also in frames where nothing here moved
	const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true });
	if (!gl) return null;

	const program = gl.createProgram()!;
	for (const [type, code] of [
		[gl.VERTEX_SHADER, vertex],
		[gl.FRAGMENT_SHADER, fragment]
	] as const) {
		const shader = gl.createShader(type)!;
		gl.shaderSource(shader, code);
		gl.compileShader(shader);
		gl.attachShader(program, shader);
	}
	gl.linkProgram(program);
	if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
	gl.useProgram(program);
	const u = (name: string) => gl.getUniformLocation(program, name);
	const at = {
		place: u('place'), size: u('size'), screen: u('screen'), bend: u('bend'), near: u('near'), zoom: u('zoom'),
		light: u('light'), card: u('card'), opacity: u('opacity'), paper: u('paper'),
		slit: u('slit'), part: u('part'), tint: u('tint')
	};

	const strip: number[] = [];
	for (let i = 0; i <= COLUMNS; i++) strip.push(i / COLUMNS, 0, i / COLUMNS, 1);
	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(strip), gl.STATIC_DRAW);
	const slot = gl.getAttribLocation(program, 'at');
	gl.enableVertexAttribArray(slot);
	gl.vertexAttribPointer(slot, 2, gl.FLOAT, false, 0, 0);

	gl.enable(gl.BLEND);
	gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
	gl.uniform3f(at.paper, 0.925, 0.918, 0.91);

	let gone = false;
	const crisp = gl.getExtension('EXT_texture_filter_anisotropic');
	const photos = sources.map((src) => {
		const photo = { texture: gl.createTexture()!, shown: atOnce ? 1 : 0, ready: false };
		if (!src) return photo; // to be filled by film()
		const img = new Image();
		img.src = src;
		img.decode().then(() => {
			if (gone) return;
			// WebGL 1 only makes smaller copies (needed for smooth edges) of power-of-two pictures
			const square = document.createElement('canvas');
			square.width = square.height = 1024;
			const pen = square.getContext('2d')!;
			pen.imageSmoothingQuality = 'high';
			pen.drawImage(img, 0, 0, 1024, 1024);
			gl.bindTexture(gl.TEXTURE_2D, photo.texture);
			gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, square);
			gl.generateMipmap(gl.TEXTURE_2D);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
			if (crisp) gl.texParameterf(gl.TEXTURE_2D, crisp.TEXTURE_MAX_ANISOTROPY_EXT, 4);
			photo.ready = true;
			onload();
		}).catch(() => {});
		return photo;
	});

	let still: HTMLCanvasElement | undefined;
	return {
		ready: (i: number) => photos[i].ready,
		/** Puts the current picture of a video in place i */
		film(i: number, video: HTMLVideoElement) {
			if (!still) {
				still = document.createElement('canvas');
				still.width = 512;
				still.height = 1024;
			}
			still.getContext('2d')!.drawImage(video, 0, 0, 512, 1024);
			gl.bindTexture(gl.TEXTURE_2D, photos[i].texture);
			gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, still);
			gl.generateMipmap(gl.TEXTURE_2D);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
			gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
			photos[i].ready = true;
		},
		/** Draws one frame. Returns true while a photo is still fading in. */
		draw(cards: Drawn[], stage: Stage, ms: number) {
			const ratio = Math.min(2, window.devicePixelRatio || 1);
			const w = Math.round(stage.width * ratio);
			const h = Math.round(stage.height * ratio);
			if (canvas.width !== w || canvas.height !== h) {
				canvas.width = w;
				canvas.height = h;
				gl.viewport(0, 0, w, h);
			}
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.uniform2f(at.screen, stage.width, stage.height);
			gl.uniform1f(at.near, viewer(stage) * 0.45);
			let fading = false;
			const order = cards.map((c, i) => ({ c, i })).sort((a, b) => a.c.z - b.c.z);
			for (const { c, i } of order) {
				const photo = photos[c.photo ?? i];
				if (!photo.ready || c.opacity <= 0) continue;
				if (photo.shown < 1) {
					photo.shown = Math.min(1, photo.shown + ms / 500);
					fading = true;
				}
				gl.bindTexture(gl.TEXTURE_2D, photo.texture);
				const box = boxOf(c, stage);
				gl.uniform3f(at.place, box.x + box.w / 2, c.y, c.turn);
				gl.uniform1f(at.zoom, box.zoom);
				gl.uniform2f(at.size, c.width, c.height);
				gl.uniform1f(at.bend, c.bend);
				gl.uniform1f(at.light, c.light);
				gl.uniform1f(at.card, c.card);
				gl.uniform1f(at.slit, c.slit ?? 1);
				gl.uniform1f(at.tint, c.tint ?? 0);
				gl.uniform4fv(at.part, c.part ?? [0, 0, 1, 1]);
				gl.uniform1f(at.opacity, c.opacity * photo.shown);
				gl.drawArrays(gl.TRIANGLE_STRIP, 0, strip.length / 2);
			}
			return fading;
		},
		destroy() {
			gone = true;
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		}
	};
}

/** The rectangle a card covers on the screen, for the mouse and for the links */
export function boxOf(c: Card, stage: Stage) {
	const eye = viewer(stage);
	const k = eye / (eye - c.z);
	const w = c.width * k * Math.abs(Math.cos(c.turn));
	const h = c.height * k;
	return {
		x: stage.width / 2 + (c.x - stage.width / 2) * k - w / 2,
		y: c.y - h / 2,
		w,
		h,
		zoom: k
	};
}
