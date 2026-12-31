// The brush: press and drag, and it leaves a thick, wet smear with ridges that runs dry as it goes,
// then crumbles away. A click leaves a single print. The feel follows dirtyhands.space (theirs is
// always grey clay); here the paint takes the colours of whatever it is next to.
//
// Every smear is a chain of dabs. Each frame they are drawn into two small pictures, one with the
// colours and one with how thick the paint is, and the last step lights that thickness like a relief.

type Rgb = [number, number, number];
type Colours = Rgb[];
type Dab = { x: number; y: number; dx: number; dy: number; size: number; load: number; run: number; born: number; row: number;
	/** 0 is part of a smear, 1 a print, 2 a crumb */
	round: number;
};

const HOLD = 1800; // ms a dab stays as it is
const FADE = 1700; // ms it then takes to crumble away
const MOST = 512; // dabs at once
const SPACING = 6; // px between dabs
const REACH = 340; // px after which about a third of the paint is left
const PAINTS = 6;

export const toRgb = (hex: string): Rgb => {
	const n = parseInt(hex.slice(1), 16);
	return [n >> 16, (n >> 8) & 255, n & 255];
};

const noise = `
float hash(vec2 p) { p = fract(p * vec2(.1031, .1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float grain(vec2 p) {
	vec2 i = floor(p), f = fract(p);
	f = f * f * (3. - 2. * f);
	return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float cloud(vec2 p) { return .55 * grain(p) + .3 * grain(p * 2.1 + 7.) + .15 * grain(p * 4.3 + 11.); }
`;

const dabVertex = `
attribute vec4 spot; // x, y, along, across
attribute vec4 dab; // load, distance run, palette row, round
uniform vec2 screen;
varying vec2 at, px;
varying vec4 info;
void main() {
	at = spot.zw;
	px = spot.xy;
	info = dab;
	gl_Position = vec4(spot.x / screen.x * 2. - 1., 1. - spot.y / screen.y * 2., 0., 1.);
}`;

const dabFragment = `
precision highp float;
varying vec2 at, px;
varying vec4 info;
uniform sampler2D paints;
uniform float thickness;
${noise}
void main() {
	float load = info.x, run = info.y, isRound = info.w;
	float ragged = cloud(px * .07) - .5;
	float ridge, body, tone;
	if (isRound > .5) {
		// A print: an uneven blob with the curved lines of a fingertip
		float r = length(at * vec2(1.1, .95)) + ragged * .75;
		body = 1. - smoothstep(.62, .9, r);
		ridge = isRound > 1.5 ? .6 : .5 + .5 * sin(length(at + vec2(.35, .1)) * 19. + ragged * 5.);
		tone = cloud(at * 2.2 + run);
	} else {
		// A smear: hairs run along it, each with its own thickness, and dry out one by one
		float hair = grain(vec2(at.y * 15. + run * .004, run * .012));
		float fine = grain(vec2(at.y * 34., run * .03 + 40.));
		ridge = hair * .7 + fine * .3;
		float edge = abs(at.y) + ragged * .5 + (1. - load) * .22;
		body = (1. - smoothstep(.66, .95, edge)) * (1. - smoothstep(.55, 1., abs(at.x)));
		body *= smoothstep(1. - load * 1.35 - .12, 1.12 - load * 1.35, ridge + .1);
		tone = cloud(vec2(at.y * 2.6 + 9., run * .006));
	}
	float h = body * (.34 + .5 * ridge) * (.45 + .55 * load) + body * max(0., cloud(px * .13) - .55) * .7;
	if (h < .012) discard;
	if (thickness > .5) { gl_FragColor = vec4(h); return; }
	vec3 c = texture2D(paints, vec2(clamp((tone - .22) * 1.8, .03, .97), info.z)).rgb;
	float a = clamp(body * .55, 0., 1.);
	gl_FragColor = vec4(c * a, a);
}`;

const lightVertex = `
attribute vec2 spot;
varying vec2 uv;
void main() { uv = spot * .5 + .5; gl_Position = vec4(spot, 0., 1.); }`;

const lightFragment = `
precision highp float;
varying vec2 uv;
uniform sampler2D colour, thick;
uniform vec2 one, screen; // one pixel
${noise}
float height(vec2 p) {
	float h = texture2D(thick, p).r;
	vec2 g = p * screen;
	return h + (grain(g * vec2(.28, .8)) - .5) * .13 * min(1., h * 3.);
}
void main() {
	float h = texture2D(thick, uv).r;
	if (h < .02) discard;
	vec4 c = texture2D(colour, uv);
	vec3 paint = c.rgb / max(c.a, .004);
	float dx = height(uv + vec2(one.x, 0.)) - height(uv - vec2(one.x, 0.));
	float dy = height(uv - vec2(0., one.y)) - height(uv + vec2(0., one.y)); // downwards
	float light = clamp(1. + (dx * .6 + dy * .8) * 1.9, .45, 1.6);
	float shine = max(0., light - 1.08) * (.35 + .4 * h);
	float cover = smoothstep(.07, .27, h);
	paint = paint * light * (.86 + .22 * h);
	paint = mix(paint, vec3(1.), min(.5, shine));
	gl_FragColor = vec4(min(paint, 1.) * cover, cover);
}`;

export function createBrush(canvas: HTMLCanvasElement) {
	const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false });
	const most = gl?.getExtension('EXT_blend_minmax');
	if (!gl || !most) return null;

	const build = (vertex: string, fragment: string) => {
		const program = gl.createProgram()!;
		for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
			const shader = gl.createShader(type)!;
			gl.shaderSource(shader, code);
			gl.compileShader(shader);
			gl.attachShader(program, shader);
		}
		gl.linkProgram(program);
		return program;
	};
	const dabs = build(dabVertex, dabFragment);
	const lit = build(lightVertex, lightFragment);
	if (![dabs, lit].every((p) => gl.getProgramParameter(p, gl.LINK_STATUS))) return null;

	const picture = (filter: number) => {
		const texture = gl.createTexture()!;
		gl.bindTexture(gl.TEXTURE_2D, texture);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
		gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
		return texture;
	};
	// One row of paint per dab
	const paints = picture(gl.LINEAR);
	gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, PAINTS, MOST, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
	const layers = [picture(gl.LINEAR), picture(gl.LINEAR)].map((texture) => ({ texture, frame: gl.createFramebuffer()! }));
	const corners = gl.createBuffer();
	const sheet = gl.createBuffer();
	gl.bindBuffer(gl.ARRAY_BUFFER, sheet);
	gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
	const numbers = new Float32Array(MOST * 6 * 8);

	let list: Dab[] = [];
	let count = 0;
	let held: { x: number; y: number; tx: number; ty: number; dx: number; dy: number; run: number; since: number; paint: Colours; size: number } | null = null;
	let dirty = false;

	function put(d: Omit<Dab, 'row' | 'born'>, paint: Colours) {
		const row = count++ % MOST;
		if (list.length >= MOST) list.shift();
		list.push({ ...d, row, born: performance.now() });
		gl!.bindTexture(gl!.TEXTURE_2D, paints);
		const bytes = new Uint8Array(PAINTS * 4);
		paint.forEach((c, i) => bytes.set([c[0], c[1], c[2], 255], i * 4));
		gl!.texSubImage2D(gl!.TEXTURE_2D, 0, 0, row, PAINTS, 1, gl!.RGBA, gl!.UNSIGNED_BYTE, bytes);
	}

	const between = (a: number, b: number) => a + Math.random() * (b - a);

	/** A print with a few crumbs around it */
	function print(x: number, y: number, size: number, paint: Colours) {
		const turn = between(-0.6, 0.6);
		put({ x, y, dx: Math.cos(turn), dy: Math.sin(turn), size: size * 1.35, load: 1, run: between(0, 900), round: 1 }, paint);
		for (let i = 0; i < 12; i++) {
			const angle = between(0, Math.PI * 2);
			const far = size * between(0.9, 1.75);
			const one = paint[Math.floor(Math.random() * paint.length)];
			put(
				{ x: x + Math.cos(angle) * far, y: y + Math.sin(angle) * far, dx: 1, dy: 0, size: between(2, 7), load: 1, run: between(0, 900), round: 2 },
				paint.map(() => one)
			);
		}
	}

	return {
		press(x: number, y: number, width: number, coloursAt: (x: number, y: number) => Colours) {
			const size = Math.min(40, Math.max(17, width * 0.021)) * between(0.92, 1.1);
			const paint = coloursAt(x, y).map((c) => [...c] as Rgb);
			print(x, y, size, paint);
			held = { x, y, tx: x, ty: y, dx: 0, dy: 0, run: between(0, 50), since: 0, paint, size };
		},
		move(x: number, y: number) {
			if (!held) return;
			held.tx = x;
			held.ty = y;
		},
		lift() {
			held = null;
		},
		/** Draws one frame */
		draw(now: number, ms: number, width: number, height: number, coloursAt: (x: number, y: number) => Colours) {
			if (held) {
				const b = held;
				const gapX = b.tx - b.x, gapY = b.ty - b.y;
				const gap = Math.hypot(gapX, gapY);
				// It drags behind the hand a little, as through something thick
				const go = Math.min(gap * (1 - Math.exp(-ms / 45)), ms * 3.2);
				const steps = Math.floor(go / SPACING);
				for (let i = 0; i < steps; i++) {
					const turn = b.since ? 0.3 : 1;
					b.dx += (gapX / gap - b.dx) * turn;
					b.dy += (gapY / gap - b.dy) * turn;
					const l = Math.hypot(b.dx, b.dy) || 1;
					b.x += (gapX / gap) * SPACING;
					b.y += (gapY / gap) * SPACING;
					b.run += SPACING;
					b.since += SPACING;
					// New colours mix in along the way
					const next = coloursAt(b.x, b.y);
					b.paint = b.paint.map((c, k) => c.map((v, j) => v + (next[k][j] - v) * 0.07) as Rgb);
					const load = 0.16 + 0.84 * Math.exp(-b.since / REACH);
					put({ x: b.x, y: b.y, dx: b.dx / l, dy: b.dy / l, size: b.size, load, run: b.run, round: 0 }, b.paint);
				}
			}
			while (list.length && now - list[0].born > HOLD + FADE) list.shift();
			if (!list.length && !dirty) return;

			const ratio = Math.min(1.5, window.devicePixelRatio || 1);
			const w = Math.round(width * ratio), h = Math.round(height * ratio);
			if (canvas.width !== w || canvas.height !== h || !dirty) {
				canvas.width = w;
				canvas.height = h;
				for (const { texture, frame } of layers) {
					gl.bindTexture(gl.TEXTURE_2D, texture);
					gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
					gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
					gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
				}
			}
			gl.viewport(0, 0, w, h);
			gl.clearColor(0, 0, 0, 0);
			dirty = list.length > 0;

			let n = 0;
			const corner = (d: Dab, a: number, b: number, load: number) => {
				const long = d.round ? d.size * 1.3 : 15;
				const wide = d.size * (d.round ? 1.3 : 1);
				numbers.set([d.x + d.dx * a * long - d.dy * b * wide, d.y + d.dy * a * long + d.dx * b * wide, a, b, load, d.run + (d.round ? 0 : a * long), (d.row + 0.5) / MOST, d.round], n);
				n += 8;
			};
			for (const d of list) {
				const gone = Math.max(0, (now - d.born - HOLD) / FADE);
				const load = d.load * (1 - gone);
				for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]]) corner(d, a, b, load);
			}

			const wire = (program: WebGLProgram, name: string, size: number, stride: number, offset: number) => {
				const slot = gl.getAttribLocation(program, name);
				gl.enableVertexAttribArray(slot);
				gl.vertexAttribPointer(slot, size, gl.FLOAT, false, stride, offset);
			};
			gl.useProgram(dabs);
			gl.bindBuffer(gl.ARRAY_BUFFER, corners);
			gl.bufferData(gl.ARRAY_BUFFER, numbers.subarray(0, n), gl.DYNAMIC_DRAW);
			wire(dabs, 'spot', 4, 32, 0);
			wire(dabs, 'dab', 4, 32, 16);
			gl.uniform2f(gl.getUniformLocation(dabs, 'screen'), width, height);
			gl.activeTexture(gl.TEXTURE0);
			gl.bindTexture(gl.TEXTURE_2D, paints);
			gl.enable(gl.BLEND);
			layers.forEach(({ frame }, i) => {
				gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
				gl.clear(gl.COLOR_BUFFER_BIT);
				gl.blendEquation(i ? most.MAX_EXT : gl.FUNC_ADD);
				gl.blendFunc(gl.ONE, i ? gl.ONE : gl.ONE_MINUS_SRC_ALPHA);
				gl.uniform1f(gl.getUniformLocation(dabs, 'thickness'), i);
				gl.drawArrays(gl.TRIANGLES, 0, n / 8);
			});

			gl.bindFramebuffer(gl.FRAMEBUFFER, null);
			gl.clear(gl.COLOR_BUFFER_BIT);
			gl.disable(gl.BLEND);
			gl.useProgram(lit);
			gl.disableVertexAttribArray(gl.getAttribLocation(dabs, 'dab'));
			gl.bindBuffer(gl.ARRAY_BUFFER, sheet);
			wire(lit, 'spot', 2, 0, 0);
			gl.uniform1i(gl.getUniformLocation(lit, 'colour'), 0);
			gl.uniform1i(gl.getUniformLocation(lit, 'thick'), 1);
			gl.uniform2f(gl.getUniformLocation(lit, 'one'), 1 / w, 1 / h);
			gl.uniform2f(gl.getUniformLocation(lit, 'screen'), width, height);
			layers.forEach(({ texture }, i) => {
				gl.activeTexture(gl.TEXTURE0 + i);
				gl.bindTexture(gl.TEXTURE_2D, texture);
			});
			gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
			gl.activeTexture(gl.TEXTURE0);
		},
		destroy() {
			gl.getExtension('WEBGL_lose_context')?.loseContext();
		}
	};
}
