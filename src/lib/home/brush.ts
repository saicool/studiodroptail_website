// The brush. Press and it leaves a thick fingerprint; drag and the paint is pulled along, thins out
// into soft streaks and, a little later, dries away from its thin parts inwards. The behaviour and
// proportions follow dirtyhands.space, whose clay is always grey; here the paint has the colours of
// whatever it is next to.
//
// The screen holds one layer of paint: for every pixel its thickness, its colour, and how long it
// stays wet. A finger adds paint and drags what is already there, so colours smear into each other.
// It all runs on the graphics card, at one paint pixel per CSS pixel, which also keeps it soft.

export type Rgb = [number, number, number];
export type Colours = Rgb[];
type Finger = {
	x: number;
	y: number;
	/** Half width and half length, px */
	wide: number;
	long: number;
	angle: number;
	/** How much paint is on it */
	load: number;
	seed: number;
	colours: Colours;
};

// Seconds before paint starts to dry away. On touch screens every swipe paints, so there it goes sooner,
// as on the phone version of Dirty Hands.
const WET = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches ? 0.6 : 1.75;
const PAINTS = 4;
const STEP = 3; // px a finger moves at a time

export const toRgb = (hex: string): Rgb => {
	const n = parseInt(hex.slice(1), 16);
	return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

const between = (a: number, b: number) => a + Math.random() * (b - a);

const head = `#version 300 es
precision highp float;
precision highp sampler2D;
uniform sampler2D paint, wet;
uniform vec2 screen;
float spot(ivec2 p) {
	uint h = uint(p.x) * 374761393u + uint(p.y) * 668265263u;
	h = (h ^ (h >> 13)) * 1274126177u;
	return float((h ^ (h >> 16)) & 0xffffffu) / 16777215.;
}
float grain(vec2 p) {
	ivec2 i = ivec2(floor(p));
	vec2 f = fract(p);
	f *= f * (3. - 2. * f);
	return mix(mix(spot(i), spot(i + ivec2(1, 0)), f.x), mix(spot(i + ivec2(0, 1)), spot(i + ivec2(1, 1)), f.x), f.y);
}
float cloud(vec2 p) { return .52 * grain(p) + .3 * grain(p * 2.2 + 5.) + .18 * grain(p * 4.6 + 13.); }
`;

const sheet = `#version 300 es
in vec2 at;
void main() { gl_Position = vec4(at, 0., 1.); }`;

// What a finger does to the paint under it: kind 0 presses a print, 1 drops a lump, 2 drags
const touch = `${head}
layout(location = 0) out vec4 newPaint;
layout(location = 1) out vec4 newWet;
uniform int kind;
uniform vec2 centre, way, size; // way: where it points (print) or moves (drag)
uniform float load, seed, whorl, wetness;
uniform vec3 colours[${PAINTS}];

// The colours lie in the paint like marbling: they flow into each other, without outlines
vec3 marble(vec2 p) {
	float a = smoothstep(.36, .64, cloud(p)), b = smoothstep(.36, .64, cloud(p + 31.)), c = smoothstep(.34, .66, cloud(p * .8 + 73.));
	return mix(mix(colours[0], colours[1], a), mix(colours[2], colours[3], b), c * .85);
}

float print(vec2 px, vec2 q, float under, out float fog) {
	float r = length(q);
	float uneven = cloud(px * .08 + seed);
	// Around the edge: soft, broken wisps of thin paint
	float patch_ = clamp((cloud(px * .055 - seed) - .37) * 2.8, 0., 1.);
	fog = .34 * clamp((1.62 - r) / .72, 0., 1.) * smoothstep(.8, .95, r) * patch_;
	float body = clamp((1.07 + .55 * (uneven - .5) - r) / .36, 0., 1.);
	if (body <= 0.) return 0.;
	// The lines of a fingertip, about 3px apart
	vec2 o = q + vec2(.12, -.08);
	float path = whorl < .5 ? length(o * vec2(1., 1.15))
		: whorl < 1.5 ? (o.y < 0. ? length(o * vec2(1., 1.15)) : abs(o.x) + .13 * o.y)
		: .4 * exp(-2.1 * o.x * o.x) - o.y;
	float line = .5 + .5 * cos((path + .1 * (uneven - .5)) * size.x * 2.2 + seed);
	line = smoothstep(0., 1., line);
	// Where there is a lot of paint, or it was squashed, the lines fill up
	float squashed = clamp((cloud(px * .06 + seed * 2.) - .47) * 3.6, 0., 1.) * .8;
	line = mix(line, 1., max(squashed, clamp(under * .6, 0., 1.)));
	float bare = smoothstep(0., .18, cloud(px * .036 + seed * 3.) - .17);
	float lumps = clamp((cloud(px * .13 - seed) - .55) * 4.2, 0., 1.);
	float middle = .58 + .42 * (1. - min(1., r * r));
	return (body * middle * mix(.6, 1., line) * bare + lumps * body) / (1. + .7 * under);
}

void main() {
	ivec2 here = ivec2(gl_FragCoord.xy);
	vec2 px = vec2(gl_FragCoord.x, screen.y - gl_FragCoord.y);
	vec4 was = texelFetch(paint, here, 0);
	newPaint = was;
	newWet = texelFetch(wet, here, 0);
	vec2 d = px - centre;

	if (kind == 2) {
		vec2 q = vec2(dot(d, way) / size.y, dot(d, vec2(-way.y, way.x)) / size.x);
		float across = dot(px, vec2(-way.y, way.x));
		float ragged = cloud(px * .07 + seed) - .5;
		float press = smoothstep(0., 1., clamp((1. + .32 * ragged - length(q)) / .8, 0., 1.));
		if (press <= 0.) return;
		// Pull the paint from just behind along with the finger
		vec2 from = px - way * 3.2;
		vec4 pulled = texture(paint, vec2(from.x, screen.y - from.y) / screen);
		vec4 now = mix(was, pulled, .5 * press);
		float hairs = .25 + 1.3 * cloud(vec2(dot(px, way) * .025 + seed, across * .28 - seed));
		float more = .09 * load * press * hairs;
		now += vec4(marble(vec2(dot(px, way) * .005 + seed, across * .075 + seed)), 1.) * more;
		now *= 1. - .04 * press;
		newPaint = now * min(1., 3.5 / max(now.a, .001));
		newWet = vec4(wetness, 0., 0., 1.);
		return;
	}

	float add = 0.;
	if (kind == 0) {
		float c = way.x, s = way.y;
		vec2 q = vec2(d.x * c + d.y * s, -d.x * s + d.y * c) / size;
		float fog;
		add = (print(px, q, was.a, fog) + fog) * load;
	} else {
		float turn = atan(d.y, d.x);
		float bulge = 1. + .8 * (grain(vec2(cos(turn), sin(turn)) * 2. + seed) - .5);
		float r = length(d) / size.x / bulge;
		if (r < 1.) add = load * pow(1. - r * r, .35) * (.7 + .6 * cloud(px * .12 + seed));
	}
	if (add < .003) return;
	vec4 now = was + vec4(marble(px * .034 + seed * 1.7), 1.) * add;
	newPaint = now * min(1., 3.5 / max(now.a, .001));
	newWet = vec4(wetness, 0., 0., 1.);
}`;

// Paint that is no longer wet gets thinner until it is gone
const dry = `${head}
layout(location = 0) out vec4 newPaint;
layout(location = 1) out vec4 newWet;
uniform float seconds;
uniform int up; // px the paint moves up, along with a page that was scrolled
void main() {
	ivec2 here = ivec2(gl_FragCoord.xy) - ivec2(0, up);
	if (here.y < 0 || here.y >= int(screen.y)) {
		newPaint = vec4(0.);
		newWet = vec4(-9., 0., 0., 1.);
		return;
	}
	vec4 p = texelFetch(paint, here, 0);
	float w = texelFetch(wet, here, 0).r - seconds;
	if (w < 0. && p.a > 0.) {
		float left = p.a * exp(-1.82 * seconds) - .108 * seconds;
		p = left > .003 ? p * (left / p.a) : vec4(0.);
	}
	newPaint = p;
	newWet = vec4(max(w, -9.), 0., 0., 1.);
}`;

const light = `${head}
uniform sampler2D cards;
uniform float level; // how small the copy of the photos is that says where they are
out vec4 colour;
float relief(ivec2 p) {
	float h = texelFetch(paint, clamp(p, ivec2(0), ivec2(screen) - 1), 0).a;
	// The paint's own fine, slightly sideways grain
	float g = .7 * (grain(vec2(p) * vec2(.2, .62)) - .5) + .18 * (spot(p) - .5);
	return 2.4 * h / (h + .6) + .5 * g * min(h, 1.);
}
void main() {
	ivec2 p = ivec2(gl_FragCoord.xy);
	vec4 t = texelFetch(paint, p, 0);
	float h = t.a;
	if (h < .003) discard;
	vec3 c = t.rgb / h;
	// Lit from the top left. Rows run upwards here, so "below" is p.y - 1
	float right = relief(p + ivec2(1, 0)) - relief(p - ivec2(1, 0));
	float down = relief(p - ivec2(0, 1)) - relief(p + ivec2(0, 1));
	float lit = clamp(1. + .65 * (right * .6 + down * .8), .42, 1.65);
	float fresh = exp(-(${WET} - texelFetch(wet, p, 0).r) / .6);
	float cover = smoothstep(.06, .36, h);
	// Over the photos the same paint is dark, like clay: only dark paint gives a clear negative.
	// Read from a small, blurred copy, so that the colour changes gradually at the edge of a card
	float onPhoto = smoothstep(.35, .95, textureLod(cards, gl_FragCoord.xy / screen, level).a);
	c = mix(c, .16 + .14 * c / max(.2, max(c.r, max(c.g, c.b))), onPhoto);
	// Thin paint is paler, thick paint is deeper
	vec3 thin = mix(c, vec3(1.), .2), thick = c * .9;
	vec3 shown = mix(thin, thick, min(1., h / 1.8)) * lit * (1. - .16 * fresh);
	shown += (1. - shown) * min(.6, (.4 + .5 * fresh) * max(0., lit - 1.));
	// The canvas lies over the page in "difference" (see .brush): on white this gives the paint's own
	// colour, and over a photo or the letters it turns them into their negative, as on Dirty Hands
	colour = vec4((1. - clamp(shown, 0., 1.)) * cover, cover);
}`;

export function createBrush(canvas: HTMLCanvasElement) {
	const gl = canvas.getContext('webgl2', { alpha: true, premultipliedAlpha: true, antialias: false });
	if (!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float'))) return null;

	const build = (code: string) => {
		const program = gl.createProgram()!;
		for (const [type, text] of [[gl.VERTEX_SHADER, sheet], [gl.FRAGMENT_SHADER, code]] as const) {
			const shader = gl.createShader(type)!;
			gl.shaderSource(shader, text);
			gl.compileShader(shader);
			gl.attachShader(program, shader);
		}
		gl.bindAttribLocation(program, 0, 'at');
		gl.linkProgram(program);
		if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
		const places: Record<string, WebGLUniformLocation | null> = {};
		return { program, at: (name: string) => (places[name] ??= gl.getUniformLocation(program, name)) };
	};
	const touching = build(touch), drying = build(dry), lighting = build(light);
	if (!touching || !drying || !lighting) return null;

	gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
	gl.enableVertexAttribArray(0);
	gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

	let w = 0, h = 0;
	type Layer = { paint: WebGLTexture; wet: WebGLTexture; frame: WebGLFramebuffer };
	let layers: Layer[] = [];
	const picture = (inside: number, smooth: boolean) => {
		const texture = gl.createTexture()!;
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.texStorage2D(gl.TEXTURE_2D, 1, inside, w, h);
		for (const side of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, side, smooth ? gl.LINEAR : gl.NEAREST);
		for (const way of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, way, gl.CLAMP_TO_EDGE);
		return texture;
	};
	function resize(width: number, height: number) {
		width = Math.round(width);
		height = Math.round(height);
		if (width === w && height === h) return;
		w = canvas.width = width;
		h = canvas.height = height;
		for (const l of layers) {
			gl!.deleteTexture(l.paint);
			gl!.deleteTexture(l.wet);
			gl!.deleteFramebuffer(l.frame);
		}
		layers = [0, 1].map(() => {
			const paint = picture(gl!.RGBA16F, true), wet = picture(gl!.RGBA16F, false);
			const frame = gl!.createFramebuffer()!;
			gl!.bindFramebuffer(gl!.FRAMEBUFFER, frame);
			gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT0, gl!.TEXTURE_2D, paint, 0);
			gl!.framebufferTexture2D(gl!.FRAMEBUFFER, gl!.COLOR_ATTACHMENT1, gl!.TEXTURE_2D, wet, 0);
			gl!.drawBuffers([gl!.COLOR_ATTACHMENT0, gl!.COLOR_ATTACHMENT1]);
			gl!.clearColor(0, 0, 0, 0);
			gl!.clear(gl!.COLOR_BUFFER_BIT);
			return { paint, wet, frame };
		});
	}
	function use(p: NonNullable<ReturnType<typeof build>>, from: Layer) {
		gl!.useProgram(p.program);
		gl!.activeTexture(gl!.TEXTURE1);
		gl!.bindTexture(gl!.TEXTURE_2D, from.wet);
		gl!.activeTexture(gl!.TEXTURE0);
		gl!.bindTexture(gl!.TEXTURE_2D, from.paint);
		gl!.uniform1i(p.at('paint'), 0);
		gl!.uniform1i(p.at('wet'), 1);
		gl!.uniform2f(p.at('screen'), w, h);
	}

	let until = 0; // when the last paint has dried away
	let shown = false;

	/** One touch on the paint. Only the small square around it is redrawn, then copied back. */
	function dab(kind: 0 | 1 | 2, f: Finger, wayX: number, wayY: number, sizeX: number, sizeY: number, whorl = 0, wetness = WET) {
		const reach = Math.ceil(Math.max(sizeX, sizeY) * (kind === 1 ? 1.45 : kind ? 1.25 : 1.65)) + 4;
		const x0 = Math.max(0, Math.floor(f.x - reach)), x1 = Math.min(w, Math.ceil(f.x + reach));
		const y0 = Math.max(0, Math.floor(h - f.y - reach)), y1 = Math.min(h, Math.ceil(h - f.y + reach));
		if (x1 <= x0 || y1 <= y0) return;
		const [a, b] = layers;
		use(touching!, a);
		gl!.bindFramebuffer(gl!.FRAMEBUFFER, b.frame);
		gl!.viewport(0, 0, w, h);
		gl!.enable(gl!.SCISSOR_TEST);
		gl!.scissor(x0, y0, x1 - x0, y1 - y0);
		gl!.uniform1i(touching!.at('kind'), kind);
		gl!.uniform2f(touching!.at('centre'), f.x, f.y);
		gl!.uniform2f(touching!.at('way'), wayX, wayY);
		gl!.uniform2f(touching!.at('size'), sizeX, sizeY);
		gl!.uniform1f(touching!.at('load'), f.load);
		gl!.uniform1f(touching!.at('seed'), f.seed);
		gl!.uniform1f(touching!.at('whorl'), whorl);
		gl!.uniform1f(touching!.at('wetness'), wetness);
		gl!.uniform3fv(touching!.at('colours'), f.colours.slice(0, PAINTS).flat());
		gl!.drawArrays(gl!.TRIANGLES, 0, 3);
		gl!.disable(gl!.SCISSOR_TEST);
		// The square that was just drawn, back onto the layer it came from
		for (const [i, texture] of [a.paint, a.wet].entries()) {
			gl!.readBuffer(gl!.COLOR_ATTACHMENT0 + i);
			gl!.bindTexture(gl!.TEXTURE_2D, texture);
			gl!.copyTexSubImage2D(gl!.TEXTURE_2D, 0, x0, y0, x0, y0, x1 - x0, y1 - y0);
		}
		until = performance.now() + (WET + 2.6) * 1000;
	}
	// The cards as they are on the screen now, so that the paint knows where the photos are
	const photos = gl.createTexture();
	gl.bindTexture(gl.TEXTURE_2D, photos);
	gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
	for (const way of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, way, gl.CLAMP_TO_EDGE);

	/** Everything dries by so many seconds, and moves up by so many px */
	function pass(seconds: number, up = 0) {
		gl!.viewport(0, 0, w, h);
		use(drying!, layers[0]);
		gl!.uniform1f(drying!.at('seconds'), seconds);
		gl!.uniform1i(drying!.at('up'), up);
		gl!.bindFramebuffer(gl!.FRAMEBUFFER, layers[1].frame);
		gl!.drawArrays(gl!.TRIANGLES, 0, 3);
		layers.reverse();
	}

	const print = (f: Finger, wetness = WET) => dab(0, f, Math.cos(f.angle), Math.sin(f.angle), f.wide, f.long, Math.floor(between(0, 3)), wetness);

	let held: { finger: Finger; tx: number; ty: number; dragging: boolean } | null = null;

	return {
		/** onLink: something that opens on a click only gets a print, which dries sooner and can't be dragged */
		press(x: number, y: number, width: number, height: number, onLink: boolean, coloursAt: (x: number, y: number) => Colours) {
			resize(width, height);
			const size = 1.3 * between(0.92, 1.12) * (width < 600 ? 0.8 : 1);
			const finger: Finger = {
				x, y, wide: 23 * size, long: 30 * size,
				angle: between(-0.6, 0.6), load: between(1.55, 1.95), seed: between(0, 60),
				colours: coloursAt(x, y).map((c) => [...c] as Rgb)
			};
			const wetness = onLink ? Math.min(1, WET) : WET;
			// Now and then there is a lump of paint on the finger
			if (Math.random() < 0.4) {
				const lump = { ...finger, x: x + between(-6, 6), y: y + between(-6, 6), load: between(1.4, 2.1) };
				dab(1, lump, 1, 0, between(14, 22) * size * 0.8, 0, 0, wetness);
				finger.load = 1.25;
			}
			print(finger, wetness);
			held = onLink ? null : { finger, tx: x, ty: y, dragging: false };
		},
		move(x: number, y: number) {
			if (!held) return;
			held.tx = x;
			held.ty = y;
			held.dragging = true;
		},
		lift() {
			// Lifting a finger that still has paint on it leaves a last, lighter print
			if (held?.dragging && held.finger.load > 0.6) print({ ...held.finger, load: held.finger.load * 0.6, angle: held.finger.angle + between(-0.3, 0.3) });
			held = null;
		},
		/** Moves all paint up, when the canvas has moved down over the page by as much */
		slide(up: number) {
			if (!layers.length) return;
			pass(0, up);
			if (held) held.finger.y -= up;
		},
		/** Wipes everything clean */
		clear() {
			held = null;
			until = 0;
			if (layers.length) pass(0, h);
			if (layers.length) pass(0, h);
		},
		/**
		 * Draws one frame. cards: a canvas with the photos; level: how blurred it is read, in halvings.
		 * Returns false when there is no paint left.
		 */
		draw(now: number, ms: number, width: number, height: number, cards: HTMLCanvasElement, coloursAt: (x: number, y: number) => Colours, level = 5) {
			if (now > until && !held) {
				if (shown) {
					gl.bindFramebuffer(gl.FRAMEBUFFER, null);
					gl.clear(gl.COLOR_BUFFER_BIT);
					shown = false;
				}
				return false;
			}
			resize(width, height);

			// 1. The finger goes after the mouse, at most about 30px per frame, as through something thick
			if (held?.dragging) {
				const f = held.finger;
				const gapX = held.tx - f.x, gapY = held.ty - f.y;
				const gap = Math.hypot(gapX, gapY);
				if (gap > 1) {
					const go = Math.min(gap, 1.8 * ms);
					const steps = Math.max(1, Math.ceil(go / STEP));
					const wayX = gapX / gap, wayY = gapY / gap;
					for (let i = 0; i < steps; i++) {
						f.x += (wayX * go) / steps;
						f.y += (wayY * go) / steps;
						const next = coloursAt(f.x, f.y);
						f.colours = f.colours.map((c, k) => c.map((v, j) => v + (next[k][j] - v) * 0.05) as Rgb);
						dab(2, f, wayX, wayY, f.wide * 1.05, f.long * 0.8);
						f.load *= 0.9747;
					}
				}
			}

			// 2. Everything dries a little
			pass(ms / 1000);

			// 3. Show it, lit from the top left
			use(lighting, layers[0]);
			gl.activeTexture(gl.TEXTURE2);
			gl.bindTexture(gl.TEXTURE_2D, photos);
			gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
			gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cards);
			gl.generateMipmap(gl.TEXTURE_2D);
			gl.uniform1i(lighting.at('cards'), 2);
			gl.uniform1f(lighting.at('level'), level);
			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.drawArrays(gl.TRIANGLES, 0, 3);
			shown = true;
			return true;
		},
		destroy() {
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		}
	};
}
