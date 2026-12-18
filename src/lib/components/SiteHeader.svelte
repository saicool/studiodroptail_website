<script lang="ts">
	let bannerOpen = $state(true);
	let menuOpen = $state(false);

	const banner = 'BANNER IS RUNNING AS OF NOW TO THINK WHAT TO ADVERTISE - ';

	const links = [
		{ label: 'PRODUCTS', href: '/artisanal-rugs' },
		{ label: 'COMPANY', href: '/about' },
		{ label: 'CUSTOM DIVISION', href: null },
		{ label: 'JOURNAL', href: null },
		{ label: 'CONTACT US', href: '/contact' }
	];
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
		<a class="logo" href="/" aria-label="Studio Drop Tail home">
			<img src="/brand/logo-inline.svg" alt="Studio Drop Tail" width="310" height="26" />
		</a>

		<nav class="menu" class:open={menuOpen}>
			<button class="menu-btn" onclick={() => (menuOpen = !menuOpen)} aria-expanded={menuOpen}>
				<span class="icon" aria-hidden="true">
					{#if menuOpen}
						<svg width="16" height="16" viewBox="0 0 14 14"><path d="M3.73341 11.0833L2.91675 10.2667L6.18341 7.00001L2.91675 3.73334L3.73341 2.91667L7.00008 6.18334L10.2667 2.91667L11.0834 3.73334L7.81675 7.00001L11.0834 10.2667L10.2667 11.0833L7.00008 7.81667L3.73341 11.0833Z" fill="#1D1B20" /></svg>
					{:else}
						<svg width="16" height="16" viewBox="0 0 16 16"><path d="M12 5.6H4V4.4H12V5.6ZM12 8.6H4V7.4H12V8.6ZM12 11.6H4V10.4H12V11.6Z" fill="black" /></svg>
					{/if}
				</span>
				<span>{menuOpen ? 'Close' : 'Menu'}</span>
			</button>
			{#if menuOpen}
				<ul class="menu-links">
					{#each links as link}
						<li>
							{#if link.href}<a href={link.href} onclick={() => (menuOpen = false)}>{link.label}</a>{:else}<span>{link.label}</span>{/if}
						</li>
					{/each}
				</ul>
				<p class="menu-tagline"><strong>SYMBOL OF HEALING</strong> AND <strong>CARE</strong></p>
			{/if}
		</nav>
	</header>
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

	.menu {
		position: absolute;
		top: calc(45 * var(--u));
		right: calc(48 * var(--u));
		width: 96px;
		height: 56px;
		background: #ff8d28;
		border-radius: 5px;
		transition:
			width 0.25s ease,
			height 0.25s ease;
		overflow: hidden;
	}
	.menu.open {
		width: 230px;
		height: 300px;
	}
	.menu-btn {
		position: absolute;
		top: 0;
		right: 7px;
		display: flex;
		align-items: center;
		gap: 12px;
		height: 56px;
		padding: 20px 14px;
		background: none;
		border: 0;
		cursor: pointer;
		font: 500 9.9px/12px 'Inter', sans-serif;
		text-transform: uppercase;
		color: #000;
	}
	.menu:not(.open) .menu-btn {
		right: 0;
	}
	.icon {
		display: flex;
		width: 16px;
		height: 16px;
	}
	.menu-links {
		list-style: none;
		position: absolute;
		top: 76px;
		left: 0;
		right: 0;
		text-align: center;
		display: flex;
		flex-direction: column;
		gap: 12px;
	}
	.menu-links a,
	.menu-links span,
	.menu-tagline {
		font: 500 9.9px/12px 'Inter', sans-serif;
		color: #000;
		text-decoration: none;
	}
	.menu-links a:hover {
		text-decoration: underline;
	}
	.menu-links span {
		opacity: 0.55;
	}
	.menu-tagline {
		position: absolute;
		bottom: 12px;
		left: 0;
		right: 0;
		text-align: center;
		font-weight: 400;
	}
	.menu-tagline strong {
		font-weight: 800;
	}

	@media (max-width: 900px) {
		.sticky {
			height: 72px;
		}
		.logo {
			top: 26px;
		}
		.logo img {
			width: 180px;
		}
		.menu {
			top: 8px;
			right: 12px;
		}
	}
</style>
