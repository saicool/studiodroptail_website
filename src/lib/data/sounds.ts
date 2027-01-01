// The sounds of the site, in static/sound. Leave a name empty for a sound that isn't there (yet):
// the others work without it. Where they come from (the loom has to be credited, see the legal page):
// - loom: "Kangaspuut / Old wooden loom from 1857, weaving a rag rug", YleArkisto, freesound.org/s/368577, CC BY 4.0
// - movement, opening: "Spinning wheel for wool", freesound.org/s/785157, CC0
// - landing: "Beating Carpet Rug Cleaning Hard Pack", ralph.whitehead, freesound.org/s/565701, CC0
export const sounds = {
	/** Plays on the homepage. Without it the homepage has the same as the other pages. */
	home: '',
	/** Plays on all other pages. Any length from half a minute: its end melts into its beginning. */
	pages: '/sound/loom.m4a',
	/** A continuous texture, heard while something moves: the faster, the louder */
	movement: '/sound/movement.m4a',
	/** One sweep, when the menu, a piece or another page opens */
	opening: '/sound/opening.m4a',
	/** One knock, when a piece lands on a shelf of the Order page */
	landing: '/sound/landing.m4a'
};

/** How loud each of them is, to balance the recordings */
export const loudness = { home: 0.6, pages: 0.5, movement: 0.22, opening: 0.35, landing: 0.5 };
