<svelte:head>
	<title>STUDIO DROPTAIL • CONTACT</title>
</svelte:head>

<div class="page">
	<div class="overlay"></div>
	<div class="content">
		<h1>Contact Us</h1>
		<p>
			We'd love to hear from you. Reach out to discuss your next project or just say hello.
		</p>
		<a href="mailto:hello@studiodroptail.com" class="email">hello@studiodroptail.com</a>
		<a href="/" class="back">&larr; Back</a>
	</div>
</div>

<style>
	.page {
		position: relative;
		width: 100vw;
		height: 100vh;
		background: url('/background.jpg') center/cover no-repeat;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.overlay {
		position: absolute;
		inset: 0;
		background: rgba(0, 0, 0, 0.55);
	}

	.content {
		position: relative;
		z-index: 1;
		color: #fff;
		max-width: 600px;
		padding: 2rem;
		text-align: center;
	}

	h1 {
		font-size: 3rem;
		font-weight: 300;
		letter-spacing: 0.15em;
		text-transform: uppercase;
		margin-bottom: 1.5rem;
	}

	p {
		font-size: 1.15rem;
		line-height: 1.8;
		font-weight: 300;
		margin-bottom: 1.5rem;
	}

	.email {
		display: block;
		color: #fff;
		text-decoration: none;
		font-size: 1.1rem;
		letter-spacing: 0.05em;
		margin-bottom: 2rem;
		opacity: 0.85;
		transition: opacity 0.2s;
	}

	.email:hover {
		opacity: 1;
		text-decoration: underline;
	}

	.back {
		color: #fff;
		text-decoration: none;
		font-size: 0.95rem;
		letter-spacing: 0.1em;
		text-transform: uppercase;
		opacity: 0.7;
		transition: opacity 0.2s;
	}

	.back:hover {
		opacity: 1;
	}
</style>
