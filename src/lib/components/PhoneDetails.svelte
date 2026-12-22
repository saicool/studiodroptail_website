<!-- Company details for phones (900px and below), laid out like the footer of delvisunlimited.it:
     small text on short left-aligned lines, in three groups. Used by both footers and the open menu.
     Wider screens keep their own one-line footer. -->
<div class="details">
	<p>
		<span>Studio Droptail. VAT ID FI35616665</span>
		<a href="/privacy-policy">Privacy policy</a>
	</p>
	<p>
		<span>Punavuorenkatu 16, 00150 Helsinki</span>
		<span class="row">
			<a href="mailto:info@Studiodroptail.com">E: info@Studiodroptail.com</a>
			<a href="tel:+393206991646">T: +39 3206991646</a>
		</span>
	</p>
	<p>Three decades of craft, since 1994</p>
</div>

<style>
	.details {
		display: none;
	}
	@media (max-width: 900px) {
		.details {
			display: block;
			color: #000;
			text-align: left;
			font: 400 12px / 17px 'Inter', sans-serif;
		}
		p + p {
			margin-top: 22px;
		}
		p > span,
		p > a {
			display: block;
			width: fit-content;
		}
		.row {
			display: flex;
			flex-wrap: wrap;
			gap: 0 16px;
		}
		a {
			color: inherit;
			text-decoration: none;
			/* Easier to tap, without moving the lines apart */
			padding: 6px 0;
			margin: -6px 0;
		}
	}
</style>
