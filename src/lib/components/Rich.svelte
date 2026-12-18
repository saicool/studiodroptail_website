<script lang="ts">
	// Renders text where **double stars** mark bold parts and \n marks a line break.
	let { text }: { text: string } = $props();
	const lines = $derived(text.split('\n').map((l) => l.split(/(\*\*[^*]+\*\*)/g).filter(Boolean)));
</script>

{#each lines as parts, i}{#if i > 0}<br />{/if}{#each parts as part}{#if part.startsWith('**')}<strong>{part.slice(2, -2)}</strong>{:else}{part}{/if}{/each}{/each}
