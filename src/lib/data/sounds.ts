// The sounds of the site, in static/sound. Leave a name empty for a sound that isn't there (yet):
// the others work without it. With no background the Sound button only shows its two states.
export const sounds = {
	/** Plays all the time while the sound is on. Any length from half a minute: its end melts into its beginning. */
	background: '',
	/** A continuous texture, heard while something moves: the faster, the louder */
	movement: '',
	/** One sweep, when the menu, a piece or another page opens */
	opening: '',
	/** One knock, when a piece lands on a shelf of the Order page */
	landing: ''
};

/** How loud each of them is, to balance the recordings */
export const loudness = { background: 0.6, movement: 0.5, opening: 0.5, landing: 0.7 };
