// The sounds of the site, in static/sound. Leave a name empty for a sound that isn't there (yet):
// the others work without it. Where they come from (the loom has to be credited, see the legal page):
// - home: from the music of the film "OBEETEE, The Human Story Behind the Craft", 1:17 to 2:25, 20 whole bars. The
//   studio bought it from the artist and may use it (the owner, 1 January 2027)
// - loom: "Kangaspuut / Old wooden loom from 1857, weaving a rag rug", YleArkisto, freesound.org/s/368577, CC BY 4.0
// - wood: "Woodshop sawing planing", BitsyMcNics, freesound.org/s/251645, CC0
// - metal: "anvil", terminaturk, freesound.org/s/792073, CC0, as if from across the workshop, with the quiet of 251645 between
// - studio: the three of them together (so it also needs the loom's credit)
// - movement, opening: "Spinning wheel for wool", freesound.org/s/785157, CC0
// - landing: "Beating Carpet Rug Cleaning Hard Pack", ralph.whitehead, freesound.org/s/565701, CC0
export const sounds = {
	/** Plays on the homepage. Without it the homepage has the studio's. */
	home: '/sound/home.m4a',
	/** The crafts of the other pages (which page has which: groundOf, below). Any length from half a
	 * minute: the end melts into the beginning. */
	studio: '/sound/studio.m4a',
	loom: '/sound/loom.m4a',
	metal: '/sound/metal.m4a',
	wood: '/sound/wood.m4a',
	/** A continuous texture, heard while something moves: the faster, the louder */
	movement: '/sound/movement.m4a',
	/** One sweep, when the menu, a piece or another page opens */
	opening: '/sound/opening.m4a',
	/** One knock, when a piece lands on a shelf of the Order page */
	landing: '/sound/landing.m4a'
};

/** Music has to come round in time: after exactly so many seconds (20 bars of 24/7 s). The little that the
 * recording is longer melts into the next round. */
export const rounds: Partial<Record<keyof typeof sounds, number>> = { home: 480 / 7 };

/** How loud each of them is, to balance the recordings */
export const loudness = { home: 0.14, studio: 0.5, loom: 0.5, metal: 0.4, wood: 0.4, movement: 0.22, opening: 0.35, landing: 0.5 };

/** What plays behind a page */
export type Ground = 'home' | 'studio' | 'loom' | 'metal' | 'wood';

/** Each part of the site sounds like the craft behind it; all other pages like the whole studio */
const crafts: Record<string, Ground> = {
	'artisanal-rugs': 'loom',
	textiles: 'loom',
	'art-and-sculptures': 'metal',
	'fine-furniture': 'wood',
	lights: 'wood'
};
export const groundOf = (route: string | null, category?: string): Ground =>
	route === '/' ? 'home' : (crafts[category ?? ''] ?? 'studio');
