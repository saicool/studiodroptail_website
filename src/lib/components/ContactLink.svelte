<a class="contact-link" href="mailto:info@studiodroptail.com">Contact<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.3 8.7 8.7 1.3M2.8 1.3h5.9v5.9" /></svg></a>

<style>
	a {
		color: inherit;
		text-decoration: none;
		white-space: nowrap;
	}
	svg {
		width: 0.56em;
		height: 0.56em;
		margin-left: 0.25em;
		vertical-align: 0.14em;
		fill: none;
		stroke: currentColor;
		stroke-width: 1.2;
		overflow: visible;
	}
	/* Its arrow flies off to the top right, and a new one follows from the bottom left */
	a:hover svg {
		animation: arrow-off 0.55s cubic-bezier(0.4, 0, 0.2, 1);
	}
	@keyframes arrow-off {
		42% {
			transform: translate(120%, -120%);
			opacity: 0;
		}
		43% {
			transform: translate(-120%, 120%);
			opacity: 0;
		}
	}
	@media (prefers-reduced-motion: reduce) {
		a:hover svg {
			animation: none;
		}
	}
</style>
