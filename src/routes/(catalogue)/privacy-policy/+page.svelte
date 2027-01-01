<script lang="ts">
	import { everywhere } from '$lib/data/sounds';
	import { reveal } from '$lib/motion';

	// Privacy policy, cookies and legal notice on one page.
	// Update the text (and this date) when the site starts to collect, store or load anything new:
	// a newsletter tool, analytics, embedded videos or maps, a shop.
	const updated = '1 January 2027';
</script>

<svelte:head>
	<title>STUDIO DROPTAIL • PRIVACY &amp; LEGAL</title>
	<meta name="description" content="How Studio Droptail uses personal data and cookies, and who runs this website." />
</svelte:head>

<!-- Built from what the About and product pages use: the About title, opening text and contacts grid,
     and the product pages' title size and specs table for the details. -->
<article>
	<h1 class="reveal" use:reveal><strong>.PRIVACY</strong> &amp; LEGAL.</h1>

	<div class="intro reveal" use:reveal>
		<p class="facts">Last updated {updated}</p>
		<p>
			Studio Droptail respects your privacy. This page explains what personal information we collect, how we
			use it and the rights you have. We do not sell personal information.
		</p>
	</div>

	<div class="sections">
		<section class="reveal" use:reveal>
			<h2><strong>.Data</strong> controller.</h2>
			<div>
				<p>
					Studio Droptail, Punavuorenkatu 16, 00150 Helsinki, Finland, is the controller of the personal information
					described on this page. We process it in accordance with the EU General Data Protection Regulation
					(GDPR) and Finnish data protection law. Questions and requests can be sent to <a href="mailto:info@studiodroptail.com">info@studiodroptail.com</a>.
				</p>
			</div>
		</section>

		<section class="reveal" use:reveal>
			<h2><strong>.Information</strong> we collect.</h2>
			<div>
				<dl>
					<dt>Newsletter:</dt>
					<dd>
						When you subscribe, we collect your email address, the page and time of your
						subscription, and technical information such as your IP address and browser type. We use your email
						address to send you news from the studio, on the basis of your consent. We retain this information until
						you unsubscribe, which you may do at any time by writing to us.
					</dd>
					<dt>Enquiries:</dt>
					<dd>
						When you contact us, we collect your name, contact details and the content of your
						message. We use this information to respond to you and to prepare or fulfil an order, on the basis of our
						legitimate interest or of steps taken towards a contract. We retain it for up to two years after our last
						contact, or longer where the law requires it, for example for accounting.
					</dd>
					<dt>Technical records:</dt>
					<dd>
						Our hosting provider records information about each visit, such as IP
						address, browser type and pages requested, on the basis of our legitimate interest in the security and
						operation of the website. These records are retained for up to 13 months.
					</dd>
				</dl>
				<p>
					Providing personal information is voluntary. The website can be viewed in full without subscribing or
					contacting us.
				</p>
			</div>
		</section>

		<section class="reveal" use:reveal>
			<h2><strong>.Service</strong> providers.</h2>
			<div>
				<p>
					We share personal information only with the providers that support our website and communications, or where
					the law requires it. <strong>Netlify</strong> hosts the website and stores newsletter subscriptions.
					Our <strong>email provider</strong> processes our correspondence and a copy of each
					newsletter subscription.
				</p>
				<p>
					Some of this information may be processed outside the European Union, including in the United States.
					Netlify participates in the EU–US Data Privacy Framework, which the European Commission recognises as providing adequate protection.
				</p>
			</div>
		</section>

		<section class="reveal" use:reveal>
			<h2><strong>.Your</strong> rights.</h2>
			<div>
				<p>
					You may request access to your personal information, its correction, deletion or transfer, or a
					restriction of its use. You may also object to its use and withdraw your consent at any time. We respond
					to requests within one month.
				</p>
				<p>
					You also have the right to lodge a complaint with the
					<a href="https://tietosuoja.fi/en/contact-information" target="_blank" rel="noopener noreferrer">Office of the Data Protection Ombudsman</a>
					in Finland, or with the data protection authority in your country of residence.
				</p>
			</div>
		</section>

		<section id="cookies" class="reveal" use:reveal>
			<h2><strong>.Cookies.</strong></h2>
			<div>
				<p>
					This website uses a single cookie, <strong>sdt_intro</strong>, which records that the opening animation has
					been shown and expires after 24 hours. It contains no personal information and is not shared with third
					parties. We do not use advertising or analytics cookies. You may delete or block cookies in your browser
					settings.
				</p>
			</div>
		</section>

		<section class="reveal" use:reveal>
			<h2><strong>.Third-party</strong> websites.</h2>
			<div>
				<p>
					Our website contains links to external websites, including Instagram and Google Maps. We are not
					responsible for their content or privacy practices, and we recommend reading their own policies.
				</p>
			</div>
		</section>

		{#if everywhere}
			<section class="reveal" use:reveal>
				<h2><strong>.Sound</strong> credits.</h2>
				<div>
					<p>
						The loom heard on this website:
						<a href="https://freesound.org/s/368577/" target="_blank" rel="noopener noreferrer">Kangaspuut, an old wooden loom from 1857 weaving a rag rug</a>,
						recorded by YleArkisto, licensed under
						<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>
						and edited by Studio Droptail.
					</p>
				</div>
			</section>
		{/if}
	</div>

	<section id="legal-notice" class="legal">
		<h2 class="reveal" use:reveal><strong>.Legal</strong> notice.</h2>
		<div class="grid">
			<div class="reveal" use:reveal>
				<span>Company:</span>
				<b>Studio Droptail</b>
			</div>
			<div class="reveal" use:reveal>
				<span>Business ID:</span>
				<b>3561666-5</b>
			</div>
			<div class="reveal" use:reveal>
				<span>VAT ID:</span>
				<b>FI35616665</b>
			</div>
			<div class="reveal" use:reveal>
				<span>Office:</span>
				<b>Punavuorenkatu 16,<br />00150 Helsinki, Finland</b>
			</div>
			<div class="reveal" use:reveal>
				<span>Email:</span>
				<a href="mailto:info@studiodroptail.com"><b>info@</b>studiodroptail.com</a>
			</div>
			<div class="reveal" use:reveal>
				<span>Telephone:</span>
				<a href="tel:+393206991646"><b>+39 3206991646</b></a>
			</div>
		</div>
		<div class="terms reveal" use:reveal>
			<p>
				All texts, photographs, designs and logos on this website are the property of Studio Droptail or of the
				designers, makers and partners with whom we work. They may not be used without prior permission.
			</p>
			<p>
				This website is a presentation of our work and not an online shop. As each piece is made by hand, colours
				and dimensions may vary slightly from those shown. Prices and availability are confirmed on request.
			</p>
		</div>
	</section>
</article>

<style>
	article {
		padding: calc(40 * var(--u)) var(--pad) 0;
	}
	a {
		color: #000;
		text-decoration: underline;
		text-underline-offset: 0.12em;
		text-decoration-thickness: 0.04em;
		transition: text-decoration-thickness 0.1s ease;
	}
	a:hover,
	a:focus-visible {
		text-decoration-thickness: 0.08em;
	}

	/* Title and opening text, as on the About page */
	h1 {
		margin-bottom: calc(111 * var(--u));
		text-align: center;
		font: 400 calc(67.6 * var(--u)) / calc(64.2 * var(--u)) 'Inter', sans-serif;
	}
	h1 strong,
	h2 strong {
		font-weight: 800;
	}
	.intro {
		max-width: calc(1250 * var(--u));
		margin: 0 auto calc(240 * var(--u));
		text-align: center;
		font: 400 calc(38.8 * var(--u)) / calc(48 * var(--u)) 'Inter', sans-serif;
	}
	.intro p + p {
		margin-top: calc(48 * var(--u));
	}
	.facts {
		font-weight: 600;
		text-transform: uppercase;
	}

	/* One subject per row: its name in the product title size, the text in the size of the product details */
	.sections {
		display: grid;
		row-gap: calc(150 * var(--u));
	}
	.sections section {
		display: grid;
		grid-template-columns: minmax(0, 1fr) minmax(0, calc(1135 * var(--u)));
		column-gap: calc(40 * var(--u));
		scroll-margin-top: calc(20px + 181 * var(--u));
	}
	h2 {
		font: 400 calc(62.4 * var(--u)) / calc(68.64 * var(--u)) 'Inter', sans-serif;
		text-wrap: balance;
	}
	.sections section > div {
		/* The first line of text stands on the same line as the heading */
		padding-top: calc(25 * var(--u));
		font: 400 max(15px, calc(23.4 * var(--u))) / 1.45 'Inter', sans-serif;
	}
	.sections p {
		max-width: calc(860 * var(--u));
		margin-left: calc(275 * var(--u));
		text-wrap: pretty;
	}
	.sections p + p,
	dl + p {
		margin-top: 1.45em;
	}
	dl {
		display: grid;
		grid-template-columns: calc(275 * var(--u)) minmax(0, calc(860 * var(--u)));
		row-gap: 1.45em;
	}
	dt {
		padding-right: 1em;
		text-transform: uppercase;
	}
	dd {
		text-wrap: pretty;
	}

	/* The company details, like the contacts on the About page */
	.legal {
		margin: calc(240 * var(--u)) 0 calc(274 * var(--u));
		text-align: center;
		scroll-margin-top: calc(20px + 181 * var(--u));
	}
	.legal h2 {
		margin-bottom: calc(184 * var(--u));
		font-size: calc(124.8 * var(--u));
		line-height: 1;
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
	.terms {
		max-width: calc(1000 * var(--u));
		margin: calc(174 * var(--u)) auto 0;
		font: 400 max(15px, calc(23.4 * var(--u))) / 1.45 'Inter', sans-serif;
		text-wrap: balance;
	}
	.terms p + p {
		margin-top: 1.45em;
	}

	/* Phones: the About page's phone sizes, everything in one column */
	@media (max-width: 900px) {
		h1 {
			margin-bottom: 40px;
			font-size: clamp(24px, 7.6vw, 52px);
			line-height: 1.05;
		}
		.intro {
			max-width: 640px;
			margin-bottom: 88px;
			font-size: 16px;
			line-height: 22px;
			text-wrap: pretty;
		}
		.intro p + p {
			margin-top: 18px;
		}
		.facts {
			font-size: 13px;
			line-height: 19px;
		}
		.sections {
			row-gap: 56px;
		}
		.sections section {
			display: block;
			max-width: 640px;
			scroll-margin-top: 104px;
		}
		.sections h2 {
			margin-bottom: 16px;
			font-size: 24px;
			line-height: 29px;
		}
		.sections section > div,
		.terms {
			padding-top: 0;
			font-size: 16px;
			line-height: 22px;
		}
		.sections p {
			margin-left: 0;
		}
		.sections p + p,
		dl + p,
		.terms p + p {
			margin-top: 18px;
		}
		dl {
			display: block;
		}
		dt {
			margin-bottom: 4px;
			font-size: 14px;
			line-height: 18px;
		}
		dd + dt {
			margin-top: 22px;
		}
		.legal {
			margin: 112px 0;
			scroll-margin-top: 132px;
		}
		.legal h2 {
			margin-bottom: 48px;
			font-size: clamp(36px, 11.5vw, 48px);
		}
		.grid {
			grid-template-columns: 1fr;
			row-gap: 32px;
			font-size: 16px;
			line-height: 24px;
		}
		.terms {
			max-width: 640px;
			margin-top: 56px;
		}
	}
</style>
