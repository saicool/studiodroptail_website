<script lang="ts">
	import { onMount } from 'svelte';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	import { reveal, settled } from '$lib/motion';

	let aboutEl: HTMLElement;

	onMount(() => {
		// Links straight to a section (/about#contacts) stay there: no opening glide
		if (location.hash) return;

		// The page opens with the big logo exactly where it sits on the homepage,
		// then glides up (Studio Twentyseven easing) so the visitor starts reading at ".ABOUT & ALL ABOUT."
		// Scrolling back to the top shows the logo again.
		let raf = 0;
		let cancelled = false;
		const stop = () => {
			cancelled = true;
			cancelAnimationFrame(raf);
		};
		const ease = (t: number) => Math.sqrt(1 - Math.pow(t - 1, 2)); // easeOutCirc ≈ cubic-bezier(.075,.82,.165,1)

		function glide() {
			if (cancelled) return;
			const start = window.scrollY;
			// Stop just under the fixed header (banner + logo bar)
			const u = window.innerWidth > 900 ? Math.min(1, Math.max(0.62, window.innerWidth / 1920)) : 1;
			const offset = window.innerWidth > 900 ? 20 + 141 * u + 20 * u : 20 + 64 + 28;
			const target = aboutEl.getBoundingClientRect().top + window.scrollY - offset;
			const dist = target - start;
			if (dist <= 0) return;
			const duration = 1800;
			const t0 = performance.now();
			const step = (now: number) => {
				if (cancelled) return;
				const t = Math.min(1, (now - t0) / duration);
				window.scrollTo(0, start + dist * ease(t));
				if (t < 1) raf = requestAnimationFrame(step);
			};
			raf = requestAnimationFrame(step);
		}

		// If the visitor scrolls themselves, let them take over
		window.addEventListener('wheel', stop, { passive: true });
		window.addEventListener('touchstart', stop, { passive: true });
		window.addEventListener('keydown', stop);

		// Wait for the first-visit logo intro to finish, then a short pause, then glide
		const html = document.documentElement;
		let timer: ReturnType<typeof setTimeout>;
		const begin = () => settled().then(() => (timer = setTimeout(glide, 350)));
		let observer: MutationObserver | undefined;
		if (html.classList.contains('sdt-loading')) {
			observer = new MutationObserver(() => {
				if (!html.classList.contains('sdt-loading')) {
					observer?.disconnect();
					begin();
				}
			});
			observer.observe(html, { attributes: true, attributeFilter: ['class'] });
		} else begin();

		return () => {
			stop();
			clearTimeout(timer);
			observer?.disconnect();
			window.removeEventListener('wheel', stop);
			window.removeEventListener('touchstart', stop);
			window.removeEventListener('keydown', stop);
		};
	});
</script>

<svelte:head>
	<title>STUDIO DROPTAIL • ABOUT</title>
</svelte:head>

<div class="site">
	<SiteHeader />

	<!-- First screen: the logo, in exactly the same place as on the homepage -->
	<section class="hero">
		<div class="hero-logo">
			<img class="sdt-big-logo" src="/Heading 1.svg" width="1536" height="503" alt="Studio Droptail" />
		</div>
	</section>

	<main class="about" bind:this={aboutEl}>
		<h1 class="title reveal" use:reveal><strong>.ABOUT</strong> &amp; ALL ABOUT.</h1>

		<div class="text story reveal" use:reveal>
			<p class="facts">
				<b>Established 1994</b> · <b>Roots India</b> · <b>Rugs, art, furniture &amp; objects</b>
			</p>
			<p>
				Studio Droptail is an art and design house rooted in the craft traditions of India, established in
				1994. What began as a workshop of weavers, carpenters, carvers and metalsmiths producing rugs,
				furniture and art objects has grown, over three decades, into a studio presenting contemporary,
				collectible and handmade works for clients around the world.
			</p>
			<p>
				Apart from its own ateliers, Studio Droptail works in collaboration with artisanal companies of every
				size, from heritage houses that have carried their craft across generations to family workshops and
				independent studios, and with designers and artists from around the world. Each workshop is chosen
				for the quality of its hands and the care it shows for the people behind the work. Each keeps its own
				rhythm, its own technique, its own signature.
			</p>
			<p>
				The result is a collection that may be described as heritage and contemporary, quiet and expressive,
				yet it resists easy definition: rugs knotted and woven by hand, art and sculpture, furniture and
				objects, each carrying the story of the maker who shaped it.
			</p>
			<p><b>Galleries and collecting are the next chapter. For now, the work speaks first.</b></p>
		</div>

		<!-- Tools of the craft, whole and without backgrounds like the pieces on the Order page -->
		<section class="tools" id="tools" aria-label="Tools of the craft">
			<img class="reveal" use:reveal src="/tools/panja.webp" width="294" height="1200" alt="Comb with iron teeth and a wooden handle" />
			<img class="reveal" use:reveal src="/tools/suieyaa.webp" width="113" height="1200" alt="Long pointed iron blade with a wooden handle" />
			<img class="reveal" use:reveal src="/tools/churi.webp" width="678" height="1200" alt="Curved iron knife with a wooden handle" />
		</section>

		<section class="contacts" id="contacts">
			<h2 class="reveal" use:reveal><strong>.Con</strong>tacts.</h2>
			<div class="grid">
				<div class="reveal" use:reveal>
					<span>General enquiries:</span>
					<a href="mailto:info@studiodroptail.com"><b>info@</b>studiodroptail.com</a>
				</div>
				<div class="reveal" use:reveal>
					<span>Sales:</span>
					<a href="mailto:info@studiodroptail.com"><b>info@</b>studiodroptail.com</a>
				</div>
				<div class="reveal" use:reveal>
					<span>Telephone:</span>
					<a href="tel:+393206991646"><b>+ 39 3206991646</b></a>
				</div>
				<!-- Temporary (Dec 2026): Head office takes the place of Press. To go back, delete the Head office block and put this after General enquiries:
					<span>Press:</span> <a href="mailto:press@studiodroptail.com"><b>press@</b>studiodroptail.com</a> -->
				<div class="reveal" use:reveal>
					<span>Head office:</span>
					<a href="https://www.google.com/maps/search/?api=1&amp;query=C.B.M+Compound%2C+Visakhapatnam+530003%2C+India" target="_blank" rel="noopener noreferrer"><b>C.B.M Compound,<br />Visakhapatnam 530003,<br />India</b></a>
				</div>
				<div class="reveal" use:reveal>
					<span>Office:</span>
					<a href="https://www.google.com/maps/search/?api=1&amp;query=Punavuorenkatu+16%2C+00150+Helsinki" target="_blank" rel="noopener noreferrer"><b>Punavuorenkatu 16,<br />Helsinki 00150</b></a>
				</div>
				<div class="reveal" use:reveal>
					<span>Social:</span>
					<a href="https://www.instagram.com/studiodroptail/" target="_blank" rel="noopener noreferrer"><b>Instagram</b></a>
				</div>
			</div>
		</section>
	</main>

	<SiteFooter />
</div>

<style>
	.site {
		/* One Figma design pixel (Figma is 1920px wide), like the catalogue pages */
		--u: clamp(0.62px, calc(100vw / 1920), 1px);
		--pad: calc(25 * var(--u));
		background: #fff;
		color: #000;
		font-family: 'Inter', sans-serif;
	}

	/* Same box and position as the homepage logo: the hero fills the screen below the header */
	.hero {
		position: relative;
		height: calc(100vh - 20px - 141 * var(--u));
	}
	@media (max-width: 900px) {
		.hero {
			height: calc(100vh - 20px - 64px);
			height: calc(100svh - 20px - 64px);
		}
	}
	.hero-logo {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		mix-blend-mode: difference;
	}
	/* As on the homepage: plain black while it glides */
	:global(html.moving) .hero-logo {
		mix-blend-mode: normal;
	}
	:global(html.moving) .hero-logo img {
		filter: invert(1);
	}
	.hero-logo img {
		width: 100vw;
		height: auto;
		display: block;
	}
	@media (min-width: 900px) {
		.hero-logo {
			align-items: flex-end;
			padding-bottom: 46px;
		}
	}

	@media (max-width: 900px) {
		.hero-logo {
			align-items: flex-end;
			justify-content: flex-start;
			padding-bottom: 20px; /* same as the logo on the homepage */
		}
		.hero-logo img {
			width: min(100vw, 110vh);
		}
	}

	.about {
		padding: calc(40 * var(--u)) var(--pad) 0;
	}
	.title {
		text-align: center;
		font: 400 calc(67.6 * var(--u)) / calc(64.2 * var(--u)) 'Inter', sans-serif;
		margin-bottom: calc(111 * var(--u));
	}
	.title strong {
		font-weight: 800;
	}
	.text {
		max-width: calc(1250 * var(--u));
		font: 400 calc(38.8 * var(--u)) / calc(48 * var(--u)) 'Inter', sans-serif;
	}
	.text p + p {
		margin-top: calc(48 * var(--u));
	}
	.text b {
		font-weight: 600;
	}
	/* Studio Twentyseven style fact line in capitals; the story itself in sentence case */
	.story .facts {
		text-transform: uppercase;
	}
	.story {
		margin-left: auto;
		margin-right: auto;
		text-align: center;
	}


	.tools {
		scroll-margin-top: calc(20px + 141 * var(--u) + 40 * var(--u));
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		justify-items: center;
		max-width: calc(1250 * var(--u));
		margin: calc(200 * var(--u)) auto 0;
	}
	.tools img {
		display: block;
		height: calc(600 * var(--u));
		width: auto;
	}

	.contacts {
		/* Below the fixed header when linked to directly */
		scroll-margin-top: calc(20px + 141 * var(--u) + 40 * var(--u));
		/* Spacing follows delvisunlimited.it/pages/about (measured, in Figma pixels) */
		margin: calc(240 * var(--u)) 0 calc(274 * var(--u));
		text-align: center;
	}
	.contacts h2 {
		font: 400 calc(124.8 * var(--u)) / 1 'Inter', sans-serif;
		margin-bottom: calc(184 * var(--u));
	}
	.contacts h2 strong {
		font-weight: 800;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		row-gap: calc(174 * var(--u));
		font: 400 calc(38.5 * var(--u)) / calc(48 * var(--u)) 'Inter', sans-serif;
	}
	.grid > div {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	/* Underline thickens on hover, as on delvisunlimited.it/pages/about */
	.grid a {
		color: #000;
		text-decoration: underline;
		text-underline-offset: 0.12em;
		text-decoration-thickness: 0.04em;
		transition: text-decoration-thickness 0.1s ease;
	}
	.grid a:hover,
	.grid a:focus-visible {
		text-decoration-thickness: 0.08em;
	}
	.grid b {
		font-weight: 700;
	}
	.grid a b {
		font-weight: 700;
	}

	@media (max-width: 900px) {
		.site {
			--u: 1px;
			--pad: 16px;
		}
		.title {
			font-size: clamp(24px, 7.6vw, 52px);
			line-height: 1.05;
			margin-bottom: 40px;
		}
		.text {
			max-width: 640px;
			font-size: 16px;
			line-height: 22px;
			text-wrap: pretty;
		}
		.story .facts {
			font-size: 13px;
			line-height: 19px;
		}
		.text p + p {
			margin-top: 18px;
		}

		.tools {
			scroll-margin-top: 132px;
			max-width: 480px;
			margin-top: 88px;
		}
		.tools img {
			height: clamp(190px, 56vw, 280px);
		}

		.contacts {
			scroll-margin-top: 132px;
			margin: 112px 0;
		}
		.contacts h2 {
			font-size: 48px;
			margin-bottom: 48px;
		}
		.grid {
			grid-template-columns: 1fr;
			row-gap: 32px;
			font-size: 16px;
			line-height: 24px;
		}
	}
</style>
