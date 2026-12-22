<script lang="ts">
	import { page } from '$app/state';

	let email = $state('');
	let company = $state(''); // honeypot: people never see or fill this, bots do
	let status = $state<'idle' | 'sending' | 'done' | 'error'>('idle');

	// Sign-ups are stored by Netlify Forms (form "newsletter", declared in static/__forms.html)
	async function subscribe(e: SubmitEvent) {
		e.preventDefault();
		if (status === 'sending') return;
		status = 'sending';
		try {
			const res = await fetch('/__forms.html', {
				method: 'POST',
				headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
				body: new URLSearchParams({
					'form-name': 'newsletter',
					email,
					page: page.url.pathname,
					company
				}).toString()
			});
			if (!res.ok) throw new Error(String(res.status));
			status = 'done';
			email = '';
		} catch {
			status = 'error';
		}
	}
</script>

<footer class="footer">
	<div class="newsletter">
		<h2>Join our <strong>newsletter</strong> for exclusive previews:</h2>
		<form onsubmit={subscribe}>
			<div class="field">
				<input
					id="newsletter-email"
					type="email"
					name="email"
					required
					autocomplete="email"
					aria-describedby="newsletter-note"
					placeholder=" "
					bind:value={email}
					oninput={() => status === 'error' && (status = 'idle')}
				/>
				<label for="newsletter-email">Email</label>
				<input class="hp" type="text" name="company" tabindex="-1" autocomplete="off" aria-hidden="true" bind:value={company} />
				<button type="submit" aria-label="Subscribe" disabled={status === 'sending'}>
					<svg viewBox="0 0 24 39" fill="none" aria-hidden="true"><path d="M14.4 12.2a.84.84 0 0 1 1.2 0l6.7 6.7a.84.84 0 0 1 0 1.2l-6.7 6.7a.84.84 0 1 1-1.2-1.2l5.3-5.3H1.7a.84.84 0 1 1 0-1.7h18l-5.3-5.2a.84.84 0 0 1 0-1.2Z" fill="currentColor" /></svg>
				</button>
			</div>
		</form>
		<p class="note" id="newsletter-note" aria-live="polite">
			{#if status === 'done'}
				<span class="ok"><svg viewBox="0 0 13 13" aria-hidden="true"><circle cx="6.5" cy="6.5" r="6.5" fill="#428445" /><path d="M3.8 6.7l1.8 1.8 3.6-3.8" stroke="#fff" stroke-width="1.3" fill="none" stroke-linecap="round" stroke-linejoin="round" /></svg>Thanks for subscribing</span>
			{:else if status === 'error'}
				Something went wrong. Please try again, or write to <a href="mailto:info@studiodroptail.com">info@studiodroptail.com</a>.
			{:else}
				By subscribing you agree to receive occasional emails from Studio Droptail. Unsubscribe at any time.
			{/if}
		</p>
	</div>

	<!-- Same layout, font and size as the homepage footer (src/routes/+layout.svelte) -->
	<div class="bottom">
		<div class="bottom-left">
			<span>Studio Droptail. VAT ID FI35616665</span>
			<a href="/privacy-policy">Privacy policy</a>
			<span>Punavuorenkatu 16, 00150 Helsinki</span>
			<a href="mailto:info@Studiodroptail.com">E: info@Studiodroptail.com</a>
			<a href="tel:+393206991646">T: +39 3206991646</a>
		</div>
		<span>Three decades of craft, since 1994</span>
	</div>
</footer>

<style>
	.footer {
		background: #fff;
		padding: 0 0 0.8rem;
		color: #000;
	}
	.newsletter {
		padding: 0 var(--pad);
		display: flex;
		flex-direction: column;
		gap: calc(31.18 * var(--u));
	}
	h2 {
		font: 400 calc(27.9 * var(--u)) / 1.1 'Inter', sans-serif;
	}
	h2 strong {
		font-weight: 700;
	}
	/* Field behaves like delvisunlimited.it: one underline that thickens on focus,
	   an "Email" label that sits in the field and floats up small once you type */
	form {
		width: min(100%, calc(562 * var(--u)));
	}
	.field {
		position: relative;
		display: flex;
		align-items: flex-end;
	}
	input {
		flex: 1;
		min-width: 0;
		height: calc(75 * var(--u));
		min-height: 52px;
		padding: calc(22 * var(--u)) 48px 0 0;
		border: 0;
		border-radius: 0;
		border-bottom: 1px solid #000;
		box-shadow: 0 0 0 transparent;
		outline: none;
		background: transparent;
		color: #000;
		font: 400 calc(22.3 * var(--u)) 'Inter', sans-serif;
		transition: box-shadow 0.1s ease;
	}
	input:focus {
		box-shadow: 0 1px 0 #000;
	}
	label {
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		color: rgba(0, 0, 0, 0.75);
		font: 400 calc(22.3 * var(--u)) 'Inter', sans-serif;
		pointer-events: none;
		transition: top 0.1s ease, font-size 0.1s ease;
	}
	input:focus + label,
	input:not(:placeholder-shown) + label {
		top: calc(14 * var(--u));
		font-size: max(11px, calc(14 * var(--u)));
	}
	.hp {
		position: absolute;
		left: -9999px;
		width: 1px;
		height: 1px;
		opacity: 0;
	}
	button {
		position: absolute;
		right: 0;
		top: 0;
		bottom: 0;
		width: 44px;
		background: none;
		border: 0;
		padding: 0;
		cursor: pointer;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		color: #000;
	}
	button svg {
		width: calc(24 * var(--u));
		min-width: 18px;
		height: auto;
		transition: transform 0.2s ease;
	}
	button:hover svg,
	button:focus-visible svg {
		transform: translateX(4px);
	}
	button:disabled {
		cursor: default;
		opacity: 0.5;
	}
	.note {
		max-width: calc(562 * var(--u));
		margin-top: calc(-14 * var(--u));
		font: 400 max(12px, calc(15 * var(--u))) / 1.4 'Inter', sans-serif;
		color: rgba(0, 0, 0, 0.6);
	}
	.note a {
		color: inherit;
	}
	.note .ok {
		color: #000;
		display: inline-flex;
		align-items: center;
		gap: 8px;
	}
	.note .ok svg {
		width: 13px;
		height: 13px;
		flex: none;
	}
	.bottom {
		margin-top: calc(64 * var(--u));
		padding: 0.8rem 2rem 0;
		display: flex;
		align-items: center;
		justify-content: space-between;
		flex-wrap: wrap;
		gap: 0.4rem 1.5rem;
		color: #000;
		font-family: 'Mansalva', serif;
		font-size: 0.85rem;
		letter-spacing: 0.04em;
	}
	.bottom-left {
		display: flex;
		flex-wrap: wrap;
		gap: 0.4rem 1.5rem;
	}
	.bottom a {
		color: #000;
		text-decoration: none;
		transition: opacity 0.2s;
	}
	.bottom a:hover {
		opacity: 0.7;
	}
	/* Phones: calmer sizes (as on delvisunlimited.it), and the details on tidy left-aligned lines */
	@media (max-width: 900px) {
		.footer {
			padding-bottom: 20px;
		}
		.newsletter {
			gap: 12px;
		}
		h2 {
			font-size: 20px;
			line-height: 25px;
		}
		form {
			max-width: 480px;
		}
		input,
		label {
			font-size: 16px; /* smaller makes iPhones zoom in when you tap the field */
		}
		input:focus + label,
		input:not(:placeholder-shown) + label {
			top: 9px;
		}
		.note {
			max-width: 480px;
			margin-top: 0;
		}
		.bottom {
			display: block;
			margin-top: 40px;
			padding: 0 var(--pad);
			font-size: min(13px, 3.4vw); /* so the lines break the same way on the smallest phones */
			line-height: 20px;
		}
		.bottom-left {
			gap: 0 min(20px, 5vw);
		}
		/* The address gets its own line */
		.bottom-left span:nth-of-type(2) {
			flex-basis: 100%;
		}
		.bottom a {
			padding: 4px 0;
			margin: -4px 0;
		}
	}
</style>
