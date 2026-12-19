<script lang="ts">
	import SiteHeader from '$lib/components/SiteHeader.svelte';
	import SiteFooter from '$lib/components/SiteFooter.svelte';
	let { children } = $props();
</script>

<div class="site">
	<SiteHeader />
	<main>
		{@render children()}
	</main>
	<SiteFooter />
</div>

<style>
	.site {
		/* The Figma designs are drawn at 1920px wide. --u is "one design pixel":
		   1px on a 1920px screen, scaling down on smaller screens. */
		--u: clamp(0.62px, calc(100vw / 1920), 1px);
		--pad: calc(25 * var(--u));
		background: #fff;
		color: #000;
		font-family: 'Inter', sans-serif;
		min-height: 100%;
	}
	.site :global(strong) {
		font-weight: 600;
	}
	@media (max-width: 900px) {
		.site {
			--u: 1px;
			--pad: 16px;
		}
	}
</style>
