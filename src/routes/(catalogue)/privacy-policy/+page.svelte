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
			Studio Droptail respects your privacy. This page explains what personal information we collect, how we
			use it and the rights you have. We do not sell personal information.
		</p>
		<p class="date">Last updated {updated}</p>
	</div>

	<div class="sections">
		<section class="reveal" use:reveal>
			<h2>Data controller</h2>
			<div>
				<p>
					Studio Droptail, Punavuorenkatu 16, 00150 Helsinki, Finland, is the controller of the personal information
					described on this page. Questions and requests can be sent to <a href="mailto:info@studiodroptail.com">info@studiodroptail.com</a>.
				</p>
			</div>
		</section>

		<section class="reveal" use:reveal>
			<h2>Information we collect</h2>
			<div>
				<p>
					<strong>Newsletter.</strong> When you subscribe, we collect your email address, the page and time of your
					subscription, and technical information such as your IP address and browser type. We use your email
					address to send you news from the studio, on the basis of your consent. We retain this information until
					you unsubscribe, which you may do at any time by writing to us.
				</p>
				<p>
					<strong>Enquiries.</strong> When you contact us, we collect your name, contact details and the content of your
					message. We use this information to respond to you and to prepare or fulfil an order, on the basis of our
					legitimate interest or of steps taken towards a contract. We retain it for up to two years after our last
					contact, or longer where the law requires it, for example for accounting.
				</p>
				<p>
					<strong>Technical records.</strong> Our hosting provider records information about each visit, such as IP
					address, browser type and pages requested, on the basis of our legitimate interest in the security and
					operation of the website. These records are retained for up to 13 months.
				</p>
				<p>
					Providing personal information is voluntary. The website can be viewed in full without subscribing or
					contacting us.
				</p>
			</div>
		</section>

		<section class="reveal" use:reveal>
			<h2>Service providers</h2>
			<div>
				<p>
					We share personal information only with the providers that support our website and communications, or where
					the law requires it. <strong>Netlify</strong> hosts the website and stores newsletter subscriptions.
					<strong>Google Fonts</strong> supplies the typefaces and receives your IP address and browser information
					when a page loads. Our <strong>email provider</strong> processes our correspondence and a copy of each
					newsletter subscription.
				</p>
				<p>
					Some of this information may be processed outside the European Union, including in the United States.
					Netlify and Google participate in the EU–US Data Privacy Framework, which the European Commission
					recognises as providing adequate protection.
				</p>
			</div>
		</section>

		<section class="reveal" use:reveal>
			<h2>Your rights</h2>
			<div>
				<p>
					You may request access to your personal information, its correction, deletion or transfer, or a
					restriction of its use. You may also object to its use and withdraw your consent at any time. We respond
					to requests within one month.
				</p>
				<p>
					You also have the right to lodge a complaint with the
					<a href="https://tietosuoja.fi/en/contact-information" target="_blank" rel="noopener noreferrer">Finnish Data Protection Ombudsman</a>
					or with the data protection authority in your country of residence.
				</p>
			</div>
		</section>

		<section id="cookies" class="reveal" use:reveal>
			<h2>Cookies</h2>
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
			<h2>Third-party websites</h2>
			<div>
				<p>
					Our website contains links to external websites, including Instagram and Google Maps. We are not
					responsible for their content or privacy practices, and we recommend reading their own policies.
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
					All texts, photographs, designs and logos on this website are the property of Studio Droptail or of the
					designers, makers and partners with whom we work. They may not be used without prior permission.
				</p>
				<p>
					This website is a presentation of our work and not an online shop. As each piece is made by hand, colours
					and dimensions may vary slightly from those shown. Prices and availability are confirmed on request.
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
