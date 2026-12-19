<script lang="ts">
	import { fade } from 'svelte/transition';

	let bannerOpen = $state(true);
	let menuOpen = $state(false);

	const banner = 'BANNER IS RUNNING AS OF NOW TO THINK WHAT TO ADVERTISE - ';

</script>

<svelte:window onkeydown={(e) => e.key === 'Escape' && (menuOpen = false)} />

<div class="header-group">
	{#if bannerOpen}
		<div class="banner">
			<div class="marquee" aria-hidden="true">
				<div class="track">
					<span>{banner.repeat(6)}</span><span>{banner.repeat(6)}</span>
				</div>
			</div>
			<button class="banner-close" onclick={() => (bannerOpen = false)}>Close</button>
		</div>
	{/if}

	<header class="sticky">
		<a class="logo" href="/" aria-label="Studio Droptail home">
			<img src="/brand/logo-inline.svg" alt="Studio Droptail" width="310" height="27" />
		</a>

		<!-- Same Menu button as the homepage (a copy of it for now) -->
		<div class="menu-container">
			<button class="menu-toggle" onclick={() => (menuOpen = !menuOpen)} aria-label="Toggle menu">
				<span class="hamburger" class:open={menuOpen}>
					<span></span>
					<span></span>
					<span></span>
				</span>
				<span class="menu-label">Menu</span>
			</button>
		</div>
	</header>

	{#if menuOpen}
		<div class="menu-overlay" transition:fade>
			<div class="menu-overlay-content">
				<h2 class="menu-heading">404 :( CURIOSITY FOUND.</h2>
				<h2 class="menu-heading">MENU NOT YET.</h2>

				<p class="menu-subtext">DINT WE JUST SAY WE HIRED A WEB DESIGNER ?</p>

				<p class="menu-subtext">OUR HANDS ARE BUSY MAKING ART, NOT MENUS.</p>
				<p class="menu-subtext">COME BACK SOON - WE'LL FEED YOU PROPERLY THEN.</p>

				<button class="menu-back" onclick={() => (menuOpen = false)}>
					<img src="/brand/logo-inline.svg" alt="Studio Droptail" class="menu-back-img" />
				</button>
			</div>
		</div>
	{/if}
</div>


<style>
	.header-group {
		position: sticky;
		top: 0;
		z-index: 50;
		font-family: 'Inter', sans-serif;
	}

	.banner {
		display: flex;
		height: 20px;
		background: #6a7ccf;
		overflow: hidden;
	}
	.marquee {
		flex: 1;
		overflow: hidden;
		display: flex;
		align-items: center;
	}
	.track {
		display: flex;
		white-space: nowrap;
		animation: marquee 60s linear infinite;
	}
	.track span {
		font-size: 11.8px;
		font-weight: 500;
		line-height: 12px;
		text-transform: uppercase;
		color: #000;
	}
	@keyframes marquee {
		to {
			transform: translateX(-50%);
		}
	}
	@media (prefers-reduced-motion: reduce) {
		.track {
			animation: none;
		}
	}
	.banner-close {
		width: 70px;
		flex: none;
		background: #788ce6;
		border: 0;
		padding: 4px 20px 4.4px 12px;
		font: 500 11.3px/12px 'Inter', sans-serif;
		text-transform: uppercase;
		color: #000;
		cursor: pointer;
	}

	.sticky {
		position: relative;
		height: calc(141 * var(--u));
		background: #fff;
	}
	.logo {
		position: absolute;
		left: 50%;
		top: calc(59 * var(--u));
		transform: translateX(-50%);
		display: block;
		line-height: 0;
	}
	.logo img {
		width: calc(310 * var(--u));
		height: auto;
	}

	/* Copied from the homepage Menu button and its overlay */
	.menu-container {
		position: fixed;
		top: 2rem;
		right: 2rem;
		z-index: 10;
		display: flex;
		flex-direction: column;
		align-items: flex-end;
		gap: 0.5rem;
	}
	.menu-toggle {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		background: rgba(255, 141, 40, 0.9);
		backdrop-filter: blur(10px);
		border: none;
		border-radius: 8px;
		padding: 0.6rem 1rem;
		cursor: pointer;
		color: #000;
		font-family: 'Inter', serif;
		font-size: 0.95rem;
		letter-spacing: 0.1em;
		transition: background 0.2s;
	}
	.menu-toggle:hover {
		background: #ff8d28;
	}
	.hamburger {
		display: flex;
		flex-direction: column;
		gap: 4px;
		width: 18px;
	}
	.hamburger span {
		display: block;
		height: 2px;
		width: 100%;
		background: #000;
		border-radius: 1px;
		transition: transform 0.3s, opacity 0.3s;
	}
	.hamburger.open span:nth-child(1) {
		transform: translateY(6px) rotate(45deg);
	}
	.hamburger.open span:nth-child(2) {
		opacity: 0;
	}
	.hamburger.open span:nth-child(3) {
		transform: translateY(-6px) rotate(-45deg);
	}
	.menu-label {
		text-transform: uppercase;
	}

	.menu-overlay {
		position: fixed;
		inset: 0;
		z-index: 5;
		background: #c0392b;
		display: flex;
		align-items: center;
		justify-content: center;
		font-family: 'Inter', sans-serif;
	}
	.menu-overlay-content {
		text-align: center;
		color: #fff;
		padding: 2rem;
	}
	.menu-heading {
		font-family: 'Inter', sans-serif;
		font-weight: 700;
		font-size: clamp(2rem, 5vw, 4rem);
		line-height: 1.2;
		margin: 0;
		text-transform: uppercase;
	}
	.menu-subtext {
		font-family: 'Inter', sans-serif;
		font-weight: 400;
		font-size: clamp(0.75rem, 1.5vw, 1rem);
		letter-spacing: 0.1em;
		text-transform: uppercase;
		margin: 0.5rem 0;
		color: rgba(255, 255, 255, 0.9);
	}
	.menu-subtext:nth-of-type(1) {
		margin-top: 2.5rem;
		margin-bottom: 2rem;
	}
	.menu-back {
		display: inline-block;
		margin-top: 3rem;
		background: none;
		border: none;
		padding: 0;
		cursor: pointer;
		transition: opacity 0.2s;
	}
	.menu-back:hover {
		opacity: 0.7;
	}
	.menu-back-img {
		width: clamp(200px, 30vw, 450px);
		height: auto;
		display: block;
	}

	@media (max-width: 900px) {
		.sticky {
			height: 72px;
		}
		/* On phones the logo sits on the left so the Menu button never covers it */
		.logo {
			top: 26px;
			left: 16px;
			transform: none;
		}
		.logo img {
			width: 180px;
		}
	}
</style>
