<script lang="ts">
	import Banner from './Banner.svelte';
	import SiteMenu from './SiteMenu.svelte';

	let bannerOpen = $state(true);
	let menuOpen = $state(false);

</script>

<div class="header-group">
	<Banner bind:open={bannerOpen} />

	<header class="sticky">
		<a class="logo" href="/" aria-label="Studio Droptail home">
			<img src="/brand/logo-inline.svg" alt="Studio Droptail" width="310" height="27" />
		</a>

		<!-- Same Menu button as the homepage; opens the site menu -->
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

	<SiteMenu bind:open={menuOpen} />
</div>


<style>
	.header-group {
		position: sticky;
		top: 0;
		z-index: 50;
		font-family: 'Inter', sans-serif;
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
