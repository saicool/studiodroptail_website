<script lang="ts">
	// Top banner strip (Figma): scrolling blue text bar, always shown on every page.
	const banner = 'Made by hand, slowly\u00a0\u00a0·\u00a0\u00a0Artisanal rugs from Studio Droptail, Helsinki\u00a0\u00a0·\u00a0\u00a0';
</script>

<div class="banner">
	<div class="marquee" aria-hidden="true">
		<div class="track">
			<span>{banner.repeat(6)}</span><span>{banner.repeat(6)}</span>
		</div>
	</div>
</div>

<style>
	.banner {
		display: flex;
		font-family: 'Inter', sans-serif;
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
</style>
