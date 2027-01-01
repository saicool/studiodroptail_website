<script lang="ts">
	import Banner from './Banner.svelte';
	import SiteMenu from './SiteMenu.svelte';
	import TopLinks from './TopLinks.svelte';

	let menuOpen = $state(false);

</script>

<div class="header-group">
	<Banner />

	<header class="sticky">
		<a class="logo" href="/" aria-label="Studio Droptail home">
			<picture>
				<source media="(max-width: 900px)" srcset="/brand/logo-stacked.svg" />
				<img src="/brand/logo-inline.svg" alt="Studio Droptail" width="310" height="27" />
			</picture>
		</a>

	</header>

	<SiteMenu bind:open={menuOpen} />
	<TopLinks bind:open={menuOpen} />
</div>


<style>
	.header-group {
		position: sticky;
		top: 0;
		z-index: 50;
		background: linear-gradient(#fff 20px, transparent 0); /* under the banner, which moves separately between pages */
		font-family: 'Inter', sans-serif;
	}

	:global(.error-page) .header-group {
		background: none;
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


	@media (max-width: 900px) {
		.sticky {
			height: 64px;
		}
		/* Phones: the two-line logo on the left, the links on the right */
		.logo {
			left: 16px;
			top: 32px;
			transform: translateY(-50%);
		}
		.logo img {
			width: 134px;
			height: 37px;
		}
	}
	/* The narrowest phones: room for the links */
	@media (max-width: 374px) {
		.logo img {
			width: 112px;
			height: 31px;
		}
	}
</style>
