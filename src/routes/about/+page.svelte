<script lang="ts">
	import { onMount } from 'svelte';
	import Banner from '$lib/components/Banner.svelte';
	import SiteMenu from '$lib/components/SiteMenu.svelte';
	import MenuButton from '$lib/components/MenuButton.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';

	let menuOpen = $state(false);
	let aboutEl: HTMLElement;

	onMount(() => {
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
			const offset = window.innerWidth > 900 ? window.innerWidth * (90 / 1920) + 20 : 72;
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
		const begin = () => (timer = setTimeout(glide, 450));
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
	<div class="banner-slot"><Banner /></div>

	<!-- First screen: the logo, in exactly the same place as on the homepage -->
	<section class="hero">
		<div class="hero-logo">
			<img src="/Heading 1.svg" alt="Studio Droptail" />
		</div>
	</section>

	<main class="about" bind:this={aboutEl}>
		<h1 class="title"><strong>.ABOUT</strong> &amp; ALL ABOUT.</h1>

		<div class="text story">
			<p>
				<b>It began in 1994, in India,</b> in a workshop where every day started with the sound of hands
				at work: the knock of a loom, the scrape of a chisel, the soft pull of thread drawn tight.
			</p>
			<p>
				We grew up among <b>makers</b>. Weavers who could read a pattern the way others read a letter.
				Carpenters who knew a piece of wood by its smell. Carvers and metalsmiths who learned their craft from
				their mothers and fathers, and passed it on to their children. Nothing was rushed, and nothing was
				wasted.
			</p>
			<p>
				From those workshops came <b>rugs, furniture and art objects</b>, made for homes we would never see.
				Each one carried something of the people who made it: a little patience, a little pride, and the quiet
				hope that it would be loved for a very long time.
			</p>
			<p><b>That is our root, and it has never moved.</b></p>
			<p>
				Three decades later, Studio Droptail has become something new: a meeting place between those workshops
				and <b>designers and artists from around the world</b>.
			</p>
			<p>
				A designer arrives with a sketch, a feeling, a question. Our artisans answer with generations of
				knowledge. We pair every idea with the hands best suited to bring it to life, and then we let the two
				talk: through samples and conversations, through patient trial and the occasional happy accident,
				until the piece finds its form.
			</p>
			<p>
				What comes out of that dialogue is neither purely design nor purely craft. It is
				<b>contemporary design made by ancestral hands</b>: art, furniture, rugs and objects with a story in
				every knot, grain and fold, each one carrying two names, the person who imagined it and the craft that
				made it real.
			</p>
			<p>
				Alongside our own workshops, we work with a carefully chosen circle of
				<b>artisans, ateliers and heritage craft houses</b>, each a master of its own craft. Some are among the
				oldest and largest makers in India: generational companies that have spent close to a century keeping
				hand-knotting alive, with tens of thousands of weavers in villages across the country and a deep
				commitment to the communities behind every loom. Others are family workshops that have practised the
				same technique for generations, or independent studios giving an old craft a new voice.
			</p>
			<p>
				Whatever their size, we choose them for the same reasons: <b>the quality of their hands</b>, and the
				care they show for the people who make the work. We never ask them to become someone else. Every
				workshop keeps its own way of working, its own rhythm, its own signature. Our role is to
				<b>bring their work to the people who will treasure it</b>, and to make sure the story of every maker
				travels with every piece.
			</p>
			<p>
				We are in no hurry. Galleries, and a way to collect our work, are on their way. Until then, this is
				where we keep our story, and perhaps where yours begins.
			</p>
		</div>

		<section class="contacts">
			<h2><strong>.Con</strong>tacts.</h2>
			<div class="grid">
				<div>
					<span>General enquiries:</span>
					<a href="mailto:info@studiodroptail.com"><b>info@</b>studiodroptail.com</a>
				</div>
				<div>
					<span>Press:</span>
					<a href="mailto:press@studiodroptail.com"><b>press@</b>studiodroptail.com</a>
				</div>
				<div>
					<span>Sales:</span>
					<a href="mailto:info@studiodroptail.com"><b>info@</b>studiodroptail.com</a>
				</div>
				<div>
					<span>Telephone:</span>
					<a href="tel:+393206991646"><b>+ 39 3206991646</b></a>
				</div>
				<div>
					<span>Office:</span>
					<b class="u">Punavuorenkatu 16,<br />Helsinki 00150</b>
				</div>
				<div>
					<span>Social:</span>
					<b class="u">Instagram</b>
				</div>
			</div>
		</section>
	</main>

	<SiteFooter />

	<SiteMenu bind:open={menuOpen} />
	<MenuButton bind:open={menuOpen} />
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
	.banner-slot {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		z-index: 4;
	}

	/* Same box and position as the homepage logo */
	.hero {
		position: relative;
		height: 100vh;
	}
	.hero-logo {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		mix-blend-mode: difference;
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

	.about {
		padding: calc(40 * var(--u)) var(--pad) 0;
	}
	.title {
		text-align: center;
		font: 400 calc(67.6 * var(--u)) / calc(64.2 * var(--u)) 'Inter', sans-serif;
		margin-bottom: calc(86 * var(--u));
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


	.contacts {
		margin: calc(240 * var(--u)) 0 calc(60 * var(--u));
		text-align: center;
	}
	.contacts h2 {
		font: 400 calc(124.8 * var(--u)) / 1 'Inter', sans-serif;
		margin-bottom: calc(163 * var(--u));
	}
	.contacts h2 strong {
		font-weight: 800;
	}
	.grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		row-gap: calc(136 * var(--u));
		font: 400 calc(38.5 * var(--u)) / calc(48 * var(--u)) 'Inter', sans-serif;
	}
	.grid > div {
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	.grid a,
	.grid .u {
		color: #000;
		text-decoration: underline;
		text-underline-offset: 0.12em;
	}
	.grid b {
		font-weight: 700;
	}
	.grid a b {
		font-weight: 700;
	}
	.grid a:hover {
		opacity: 0.6;
	}

	@media (max-width: 900px) {
		.site {
			--u: 1px;
			--pad: 16px;
		}
		.title {
			font-size: 30px;
			line-height: 34px;
			margin-bottom: 32px;
		}
		.text {
			font-size: 17px;
			line-height: 24px;
		}
		.text p + p {
			margin-top: 20px;
		}

		.contacts {
			margin-top: 96px;
		}
		.contacts h2 {
			font-size: 52px;
			margin-bottom: 40px;
		}
		.grid {
			grid-template-columns: 1fr;
			row-gap: 28px;
			font-size: 17px;
			line-height: 24px;
		}
	}
</style>
