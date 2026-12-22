<script lang="ts">
	import { reveal } from '$lib/motion';

	// Privacy policy, cookies and legal notice on one page.
	// Update the text (and this date) when the site starts to collect, store or load anything new:
	// a newsletter tool, analytics, embedded videos or maps, a shop.
	const updated = '22 December 2026';
</script>

<svelte:head>
	<title>STUDIO DROPTAIL • PRIVACY &amp; LEGAL</title>
	<meta name="description" content="How Studio Droptail uses personal data and cookies, and who runs this website." />
</svelte:head>

<article>
	<h1 class="reveal" use:reveal><strong>.PRIVACY</strong> &amp; LEGAL.</h1>

	<div class="intro reveal" use:reveal>
		<p>
			We collect very little: your email address if you join our newsletter, and what you tell us if you write
			or call. We don't sell your data, and we don't use advertising or analytics.
		</p>
		<p class="date">Last updated {updated}</p>
	</div>

	<div class="sections">
		<section class="reveal" use:reveal>
			<h2>Who we are</h2>
			<div>
				<p>
					Studio Droptail runs this website and is responsible for your personal data. Our address is
					Punavuorenkatu 16, 00150 Helsinki, Finland. For anything about your data, write to
					<a href="mailto:info@studiodroptail.com">info@studiodroptail.com</a>.
				</p>
			</div>
		</section>

		<section class="reveal" use:reveal>
			<h2>What we collect, and why</h2>
			<div>
				<p>
					<strong>Newsletter.</strong> Your email address, the page you signed up on, the time, and technical
					details sent with the form (IP address and browser type). We use your email address to send you
					occasional news, because you agreed to it. We keep these details until you unsubscribe. You can do
					that at any time by writing to us.
				</p>
				<p>
					<strong>Enquiries.</strong> Your name, contact details and message when you email or call us. We use
					them to answer you and to prepare or handle an order, which is our legitimate interest or a step
					towards a contract with you. We keep them for up to two years after we were last in touch, or longer
					if the law requires it, for example for accounting.
				</p>
				<p>
					<strong>Visiting the site.</strong> Our hosting provider records technical details of each visit, such
					as IP address, browser and page requested. This is our legitimate interest in keeping the site working
					and secure. These records are kept for up to 13 months.
				</p>
				<p>You are free not to give us any details. You can see the whole site without signing up.</p>
			</div>
		</section>

		<section class="reveal" use:reveal>
			<h2>Who else handles it</h2>
			<div>
				<p>
					<strong>Netlify</strong> (USA) hosts this website and stores the newsletter sign-ups.
					<strong>Google Fonts</strong> (Google) delivers the site's lettering, so your browser sends Google your
					IP address and browser details when a page loads. Our <strong>email provider</strong> handles the
					messages you send us and a copy of each newsletter sign-up.
				</p>
				<p>
					Some of this data may be processed outside the EU, including in the United States. Netlify and Google
					take part in the EU–US Data Privacy Framework, which the European Commission accepts as adequate
					protection. We share your data with no one else unless the law requires it.
				</p>
			</div>
		</section>

		<section class="reveal" use:reveal>
			<h2>Your rights</h2>
			<div>
				<p>
					You can ask us for a copy of your data, or ask us to correct it, delete it, limit how we use it or
					pass it on to another service. You can object to our use of it, and withdraw your consent to the
					newsletter at any time. Write to us and we will answer within one month.
				</p>
				<p>
					If you are unhappy with our answer, you can complain to the
					<a href="https://tietosuoja.fi/en/contact-information" target="_blank" rel="noopener noreferrer">Finnish Data Protection Ombudsman</a>
					or to the data protection authority where you live.
				</p>
			</div>
		</section>

		<section id="cookies" class="reveal" use:reveal>
			<h2>Cookies</h2>
			<div>
				<p>
					We use one cookie, called <strong>sdt_intro</strong>. It remembers for 24 hours that you have seen our
					opening logo animation, so it doesn't play on every page. It doesn't identify you or follow you, and
					it isn't shared with anyone. You can delete it in your browser at any time.
				</p>
				<p>
					Links to Instagram and Google Maps open those websites, where their own privacy and cookie rules apply.
				</p>
			</div>
		</section>

		<section id="legal-notice" class="reveal" use:reveal>
			<h2>Legal notice</h2>
			<div>
				<p>
					Studio Droptail<br />
					Punavuorenkatu 16, 00150 Helsinki, Finland<br />
					Business ID 3561666-5<br />
					VAT ID FI35616665<br />
					<a href="mailto:info@studiodroptail.com">info@studiodroptail.com</a><br />
					<a href="tel:+393206991646">+39 3206991646</a>
				</p>
				<p>
					The texts, photographs, designs and logos on this website belong to Studio Droptail or to the designers,
					makers and partners we work with. Please ask us before you use them.
				</p>
				<p>
					This website presents our work and is not an online shop. Our pieces are made by hand, so colours and
					sizes can differ slightly from what you see on screen. Prices and availability are confirmed on request.
				</p>
			</div>
		</section>
	</div>
</article>

<style>
	article {
		padding: 0 var(--pad) calc(160 * var(--u));
	}
	/* Title and opening text as on the category pages */
	h1 {
		padding: calc(39 * var(--u)) 0;
		font: 400 calc(67.6 * var(--u)) / 1 'Inter', sans-serif;
	}
	h1 strong {
		font-weight: 700;
	}
	.intro {
		max-width: calc(1247 * var(--u));
		padding: calc(76.9 * var(--u)) 0 calc(110 * var(--u));
		font: 400 calc(38.8 * var(--u)) / calc(48 * var(--u)) 'Inter', sans-serif;
	}
	.date {
		margin-top: calc(28 * var(--u));
		font-size: max(13px, calc(18 * var(--u)));
		line-height: 1.5;
		color: rgba(0, 0, 0, 0.6);
	}

	/* Heading on the left, text beside it */
	section {
		display: grid;
		grid-template-columns: calc(520 * var(--u)) minmax(0, calc(860 * var(--u)));
		padding: calc(36 * var(--u)) 0 calc(56 * var(--u));
		border-top: 1px solid #000;
		scroll-margin-top: calc(20px + 141 * var(--u) + 20 * var(--u));
	}
	h2 {
		font: 600 max(17px, calc(24 * var(--u))) / 1.4 'Inter', sans-serif;
	}
	section p {
		font: 400 max(15px, calc(20 * var(--u))) / 1.55 'Inter', sans-serif;
		text-wrap: pretty;
	}
	section p + p {
		margin-top: 1em;
	}
	a {
		color: inherit;
		text-underline-offset: 0.2em;
	}

	@media (max-width: 900px) {
		article {
			padding-bottom: 72px;
		}
		h1 {
			padding: 28px 0 0;
			font-size: clamp(27px, 8.7vw, 56px);
			line-height: 1.05;
		}
		.intro {
			max-width: 640px;
			padding: 24px 0 44px;
			font-size: 16px;
			line-height: 22px;
		}
		.date {
			margin-top: 12px;
			font-size: 13px;
		}
		section {
			display: block;
			max-width: 640px;
			padding: 20px 0 32px;
			scroll-margin-top: 96px;
		}
		h2 {
			margin-bottom: 10px;
			font-size: 20px;
		}
		section p {
			font-size: 16px;
			line-height: 23px;
		}
	}
</style>
