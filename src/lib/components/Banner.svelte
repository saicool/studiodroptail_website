<script lang="ts">
	// Top banner strip (Figma): scrolling text + Close button.
	let { open = $bindable(true) }: { open?: boolean } = $props();
	const banner = 'BANNER IS RUNNING AS OF NOW TO THINK WHAT TO ADVERTISE - ';
</script>

{#if open}
	<div class="banner">
		<div class="marquee" aria-hidden="true">
			<div class="track">
				<span>{banner.repeat(6)}</span><span>{banner.repeat(6)}</span>
			</div>
		</div>
		<button class="banner-close" onclick={() => (open = false)}>Close</button>
	</div>
{/if}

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
</style>
