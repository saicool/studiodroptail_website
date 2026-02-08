<script lang="ts">
	let menuOpen = $state(false);

	function toggleMenu() {
		menuOpen = !menuOpen;
	}
</script>

<div class="home">
	<div class="overlay"></div>

	<div class="title-container">
		<div class="white-background-stack"></div>
		<h1>
			<span>
				<img
					class="logo"
					src="https://delvisunlimited.it/cdn/shop/files/logo.svg?v=1741210440&width=360"
					alt="Drop Tail Studio"
				/>
			</span>
		</h1>
		
		<img class="blend-image" src="/background.jpg" alt="" />
	</div>

	<div class="menu-container">
		{#if menuOpen}
			<nav class="menu-items" transition:slide>
				<a href="/contact" class="menu-link">Contact Us</a>
				<a href="/about" class="menu-link">About</a>
			</nav>
		{/if}
		<button class="menu-toggle" onclick={toggleMenu} aria-label="Toggle menu">
			<span class="hamburger" class:open={menuOpen}>
				<span></span>
				<span></span>
				<span></span>
			</span>
			<span class="menu-label">Menu</span>
		</button>
	</div>
</div>

<script lang="ts" module>
	import { slide } from 'svelte/transition';
</script>

<style>
	.home {
		position: relative;
		width: 100vw;
		height: 100vh;
		background: #fff;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.overlay {
		display: none;
	}

	.title-container {
		position: relative;
		z-index: 1;
	}

	.white-background-stack {
		position: absolute;
		inset: 0;
		z-index: 0;
		background: white;
	}

	h1 {
		position: relative;
		z-index: 3;
		mix-blend-mode: difference;
		filter: invert(1);
	}

	.logo {
		width: clamp(200px, 40vw, 500px);
		height: auto;
	}

	.blend-image {
		position: absolute;
		width: 60%;
		height: auto;
		top: 10%;
		left: 5%;
		z-index: 1;
		object-fit: cover;
		pointer-events: none;
	}

	.menu-container {
		position: absolute;
		bottom: 2rem;
		left: 2rem;
		z-index: 2;
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: 0.5rem;
	}

	.menu-items {
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
		background: rgba(0, 0, 0, 0.85);
		backdrop-filter: blur(10px);
		border-radius: 8px;
		padding: 0.5rem 0;
		min-width: 160px;
	}

	.menu-link {
		color: #fff;
		text-decoration: none;
		font-size: 1rem;
		font-weight: 400;
		letter-spacing: 0.08em;
		padding: 0.6rem 1.2rem;
		transition: background 0.2s;
	}

	.menu-link:hover {
		background: rgba(255, 255, 255, 0.1);
	}

	.menu-toggle {
		display: flex;
		align-items: center;
		gap: 0.6rem;
		background: rgba(0, 0, 0, 0.85);
		backdrop-filter: blur(10px);
		border: none;
		border-radius: 8px;
		padding: 0.6rem 1rem;
		cursor: pointer;
		color: #fff;
		font-family: 'Cormorant Garamond', serif;
		font-size: 0.95rem;
		letter-spacing: 0.1em;
		transition: background 0.2s;
	}

	.menu-toggle:hover {
		background: rgba(0, 0, 0, 1);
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
		background: #fff;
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
</style>
