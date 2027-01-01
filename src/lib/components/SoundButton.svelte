<script lang="ts">
	import { sound } from '$lib/sound.svelte';
</script>

<button class="sound-button" class:on={sound.on} onclick={sound.toggle} aria-pressed={sound.on}><svg viewBox="0 0 20 8" aria-hidden="true"><path d="M0 4h20" /><path d="M0 5.5C3 5.5 3.5 2 7 2s4.5 4 7.5 4S18 3.5 20 3" /></svg><span>Sound</span></button>

<style>
	button {
		position: relative;
		color: inherit;
		font: inherit;
		letter-spacing: inherit;
		white-space: nowrap;
		background: none;
		border: none;
		cursor: pointer;
	}
	svg,
	span {
		opacity: 0.5;
		transition: opacity 0.2s;
	}
	.on :is(svg, span) {
		opacity: 1;
	}
	/* A flat line when it is quiet, a wave when it plays */
	svg {
		width: 1.1em;
		height: 0.45em;
		margin-right: 0.45em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.3;
		overflow: visible;
	}
	path {
		transition: opacity 0.3s;
	}
	path + path,
	.on path:first-child {
		opacity: 0;
	}
	.on path + path {
		opacity: 1;
	}
	@media (max-width: 900px) {
		svg {
			width: 20px;
			margin-right: 8px;
		}
		/* Room for a finger */
		button::before {
			content: '';
			position: absolute;
			inset: -14px -7px;
		}
	}
</style>
