<script lang="ts">
	import { sound } from '$lib/sound.svelte';
	// plain: only the word, for the narrow line on phones
	let { plain = false }: { plain?: boolean } = $props();
</script>

<button class="sound-button" class:on={sound.on} onclick={sound.toggle} aria-pressed={sound.on}>{#if !plain}<svg viewBox="0 0 20 8" aria-hidden="true"><path d="M0 4h20" /><path d="M0 5.5C3 5.5 3.5 2 7 2s4.5 4 7.5 4S18 3.5 20 3" /></svg>{/if}Sound</button>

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
		opacity: 0.5;
		transition: opacity 0.2s;
	}
	.on {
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
	/* Room for a finger */
	@media (max-width: 900px) {
		button::before {
			content: '';
			position: absolute;
			inset: -14px -7px;
		}
	}
</style>
