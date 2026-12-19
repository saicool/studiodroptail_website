<script lang="ts">
	let email = $state('');
	let sent = $state(false);
</script>

<footer class="footer">
	<div class="newsletter">
		<h2>Join our <strong>newsletter</strong> for exclusive previews:</h2>
		<form
			onsubmit={(e) => {
				e.preventDefault();
				sent = true;
			}}
		>
			<label>
				<span class="label">Email</span>
				<input type="email" required bind:value={email} aria-label="Email" />
			</label>
			<button type="submit" aria-label="Subscribe">
				<svg width="24" height="39" viewBox="0 0 24 39" fill="none"><path d="M14.4 12.2a.84.84 0 0 1 1.2 0l6.7 6.7a.84.84 0 0 1 0 1.2l-6.7 6.7a.84.84 0 1 1-1.2-1.2l5.3-5.3H1.7a.84.84 0 1 1 0-1.7h18l-5.3-5.2a.84.84 0 0 1 0-1.2Z" fill="#000" /></svg>
			</button>
		</form>
		{#if sent}<p class="thanks">Thank you.</p>{/if}
	</div>

	<div class="bottom">
		<span>Studio Droptail.&nbsp;&nbsp;&nbsp;&nbsp; VAT ID FI35616665</span>
		<a class="item" href="/privacy-policy">Privacy policy</a>
		<span class="item">Punavuorenkatu 16, 00150 Helsinki</span>
		<a class="item" href="mailto:info@studiodroptail.com">E: info@Studiodroptail.com</a>
		<a class="item" href="tel:+393206991646">T: +39 3206991646</a>
		<span class="copy">Three decades of craft, since 1994</span>
	</div>
</footer>

<style>
	.footer {
		background: #fff;
		padding: calc(32 * var(--u)) 0 16px;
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
	form {
		position: relative;
		width: min(100%, calc(562 * var(--u)));
		height: calc(75 * var(--u));
		min-height: 52px;
		border-top: 1px solid #000;
		border-bottom: 1px solid #000;
		display: flex;
		align-items: center;
	}
	label {
		flex: 1;
		display: flex;
		align-items: center;
		height: 100%;
		gap: 12px;
	}
	.label {
		font: 700 calc(22.3 * var(--u)) / calc(35.1 * var(--u)) 'Inter', sans-serif;
	}
	input {
		flex: 1;
		height: 100%;
		border: 0;
		outline: none;
		background: transparent;
		font: 400 calc(22.3 * var(--u)) 'Inter', sans-serif;
	}
	button {
		background: none;
		border: 0;
		cursor: pointer;
		padding: 0 0 0 30px;
		display: flex;
		align-items: center;
	}
	button svg {
		width: calc(24 * var(--u));
		height: auto;
		min-width: 18px;
	}
	.thanks {
		font: 400 14px 'Inter', sans-serif;
	}
	.bottom {
		margin-top: calc(109 * var(--u));
		padding: calc(23.4 * var(--u)) var(--pad) 0;
		display: flex;
		align-items: center;
		flex-wrap: wrap;
		font: 400 15px/17.5px 'Mansalva', cursive;
	}
	.bottom a {
		color: #000;
		text-decoration: none;
	}
	.bottom a:hover {
		text-decoration: underline;
	}
	.item {
		margin-left: 35px;
	}
	.copy {
		margin-left: auto;
		font-size: 20.3px;
		line-height: 23.66px;
	}
	@media (max-width: 900px) {
		.bottom {
			gap: 6px 16px;
			font-size: 13px;
		}
		.item {
			margin-left: 0;
		}
	}
</style>
