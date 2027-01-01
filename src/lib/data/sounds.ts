// The sounds of the site, in static/sound. Leave a name empty for a sound that isn't there (yet):
// the others work without it. Where they come from (the loom has to be credited, see the legal page):
// - home: from the music of the film "OBEETEE, The Human Story Behind the Craft", 1:17 to 2:25, 20 whole bars. The
//   Rugs: 0:15 to 0:29 and 1:31 to 1:44 of it; art: 1:20 to 1:31 and 0:01 to 0:15 (8 and 7 whole bars). The
//   studio bought it from the artist and may use it (the owner, 1 January 2027)
// - studio: a loom, a smith and the wood below together. Loom: "Kangaspuut / Old wooden loom from 1857, weaving a rag rug", YleArkisto, freesound.org/s/368577, CC BY 4.0
//   Smith: "anvil", terminaturk, freesound.org/s/792073, CC0
// - wood: "Woodshop sawing planing", BitsyMcNics, freesound.org/s/251645, CC0
// - movement, opening: "Spinning wheel for wool", freesound.org/s/785157, CC0
// - landing: "Beating Carpet Rug Cleaning Hard Pack", ralph.whitehead, freesound.org/s/565701, CC0
export const sounds = {
	/** Plays on the homepage. Without it the homepage has the studio's. */
	home: '/sound/home.m4a',
	/** The crafts of the other pages (which page has which: groundOf, below). Any length from half a
	 * minute: the end melts into the beginning. */
	studio: '/sound/studio.m4a',
	rugs: '/sound/rugs.m4a',
	art: '/sound/art.m4a',
	wood: '/sound/wood.m4a',
	/** A continuous texture, heard while something moves: the faster, the louder */
	movement: '/sound/movement.m4a',
	/** One sweep, when the menu, a piece or another page opens */
	opening: '/sound/opening.m4a',
	/** One knock, when a piece lands on a shelf of the Order page */
	landing: '/sound/landing.m4a'
};

/** One bar of the music, in seconds. All of it keeps the same time, so from page to page it stays on the beat. */
export const bar = 24 / 7;
/** After how many bars a piece of music comes round. The little that the recording is longer melts into the
 * next round. */
export const bars: Partial<Record<keyof typeof sounds, number>> = { home: 20, rugs: 8, art: 7 };

/** How loud each of them is, to balance the recordings */
export const loudness = { home: 0.14, studio: 0.5, rugs: 0.2, art: 0.3, wood: 0.4, movement: 0.22, opening: 0.35, landing: 0.5 };

/** false: only the homepage has sound, all other pages are silent (the owner's wish of 1 January 2027, while
 * they collect opinions). true: every page has its own, as set below, and the credit for the loom is back on
 * the legal page. */
export const everywhere = false;

/** What plays behind a page */
export type Ground = 'home' | 'studio' | 'rugs' | 'art' | 'wood';

/** Rugs, textiles and art have quiet parts of the homepage's music, furniture and lights the saw and plane,
 * all other pages the whole studio */
const crafts: Record<string, Ground> = {
	'artisanal-rugs': 'rugs',
	textiles: 'rugs',
	'art-and-sculptures': 'art',
	'fine-furniture': 'wood',
	lights: 'wood'
};
export const groundOf = (route: string | null, category?: string): Ground =>
	route === '/' ? 'home' : (crafts[category ?? ''] ?? 'studio');
