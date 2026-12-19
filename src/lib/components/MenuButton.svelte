<script lang="ts">
	// The one Menu button used on every page, so it always sits in exactly the same place:
	// top-right, lined up with the centre of the logo row under the blue banner.
	let { open = $bindable(false) }: { open?: boolean } = $props();
</script>

<button class="menu-toggle" onclick={() => (open = !open)} aria-label="Toggle menu" aria-expanded={open}>
	<span class="hamburger" class:open>
		<span></span>
		<span></span>
		<span></span>
	</span>
	<span class="menu-label">Menu</span>
</button>

<style>
	.menu-toggle {
		/* Same design-pixel unit as the header (Figma is 1920px wide) */
		--u: clamp(0.62px, calc(100vw / 1920), 1px);
		position: fixed;
		/* 20px banner + middle of the logo row (logo top 59 + half its 27px height) */
		top: calc(20px + 72.5 * var(--u));
		right: calc(25 * var(--u));
		transform: translateY(-50%);
		z-index: 60;
		display: flex;
		align-items: center;
		gap: 0.6rem;
		background: rgba(255, 141, 40, 0.9);
		backdrop-filter: blur(10px);
		border: none;
		border-radius: 8px;
		padding: 0.6rem 1rem;
		cursor: pointer;
		color: #000;
		font-family: 'Inter', sans-serif;
		font-size: 0.95rem;
		line-height: 1;
		letter-spacing: 0.1em;
		transition: background 0.2s;
	}
	.menu-toggle:hover {
		background: #ff8d28;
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
		background: #000;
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

	/* Phones: header row is 72px tall under the banner; button sits in its middle */
	@media (max-width: 900px) {
		.menu-toggle {
			top: calc(20px + 36px);
			right: 16px;
			padding: 0.5rem 0.75rem;
			font-size: 0.8rem;
			gap: 0.5rem;
		}
		.hamburger {
			width: 16px;
		}
	}
	/* Very narrow phones: icon only, so it never touches the centred logo */
	@media (max-width: 379px) {
		.menu-label {
			display: none;
		}
	}
</style>
