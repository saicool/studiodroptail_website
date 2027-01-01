<script lang="ts">
	import { page } from '$app/state';
	import SiteHeader from '$lib/components/SiteHeader.svelte';
</script>

<svelte:head>
	<title>{page.status === 404 ? 'Not yet' : 'Something went wrong'} · Studio Droptail</title>
</svelte:head>

<!-- Figma: "404 ERROR PAGE". Red page, white type, homepage footer at the bottom (from the root layout).
     Used for every page that doesn't exist yet: the empty menu categories, mistyped links. -->
<div class="error-page">
	<SiteHeader />

	<main class="reveal">
		{#if page.status === 404}
			<!-- The studio's painted tools, waiting on the workbench -->
			<div class="tools" aria-hidden="true">
				<img src="/tools/panja-painted.webp" width="187" height="800" alt="" />
				<img src="/tools/suieyaa-painted.webp" width="74" height="800" alt="" />
				<img src="/tools/churi-painted.webp" width="427" height="800" alt="" />
			</div>
			<h1>404 :<span class="light">(</span> <br class="phone" />Curiosity found.<br />This page, not yet.</h1>
			<p>This corner of the studio is still on the workbench.</p>
			<p>Good things take time when they're made by hand.<br />Come back soon, it will be worth the wait.</p>
		{:else}
			<h1>{page.status} :<span class="light">(</span> Something went wrong.</h1>
			<p>Please try again in a moment.</p>
		{/if}
	</main>
</div>

<style>
	.error-page {
		--u: clamp(0.62px, calc(100vw / 1920), 1px);
		--pad: calc(25 * var(--u));
		min-height: 100vh;
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
		background: #eb2c2c;
		font-family: 'Inter', sans-serif;
	}
	/* Header sits on the red, like the design */
	.error-page :global(.sticky) {
		background: transparent;
	}
	/* White uppercase text only for the message, so the Menu overlay keeps its own black text */
	main {
		color: #fff;
		text-transform: uppercase;
		text-align: center;
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: calc(24 * var(--u));
		padding: 0 var(--pad) calc(120 * var(--u));
	}
	/* Figma at 1536 wide: 50px Inter Bold, body 15px Inter Light (scaled to the 1920 grid) */
	h1 {
		font: 700 calc(62.5 * var(--u)) / 1.18 'Inter', sans-serif;
		margin-bottom: calc(20 * var(--u));
	}
	.tools {
		display: flex;
		justify-content: center;
		gap: calc(92 * var(--u));
		margin-bottom: calc(24 * var(--u));
	}
	.tools img {
		display: block;
		height: calc(330 * var(--u));
		width: auto;
	}
	.light {
		font-weight: 400;
	}
	.phone {
		display: none;
	}
	p {
		font: 300 max(12px, calc(18.75 * var(--u))) / 1.6 'Inter', sans-serif;
		letter-spacing: 0.02em;
	}
	@media (max-width: 900px) {
		.error-page {
			--u: 1px;
			--pad: 16px;
		}
		.phone {
			display: inline;
		}
		h1 {
			font-size: clamp(24px, 7.4vw, 44px);
			text-wrap: balance;
		}
		.tools {
			gap: 40px;
			margin: 24px 0 12px;
		}
		.tools img {
			height: 170px;
		}
		p {
			font-size: 14px;
			max-width: 34em;
			text-wrap: balance;
		}
		main {
			gap: 16px;
			padding-bottom: 182px; /* room for the 150px footer */
		}
	}
</style>
