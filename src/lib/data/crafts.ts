// The craft story shown under the details on each product page (photo, caption, text).
// Chosen by the product's art form. Wall art pieces are hand-knotted, so they share
// the hand-knotted story under their own name and photo.

export type Craft = { image: string; caption: string; tagline: string; text: string };

const handKnottedText =
	'Regarded globally as the most revered technique in the world of rugs, hand-knotting is a meditative, intricate process that demands patience, precision, and passion. Each knot is tied by hand, one by one, on a vertical loom. A single large carpet can take several months-or even years-to complete.';

export const crafts: Record<string, Craft> = {
	'Hand Knotted': {
		image: '/products/crafts/hand-knotted.webp',
		caption: 'HAND KNOTTED RUGS',
		tagline: 'The Gold Standard Of Rug-Making.',
		text: handKnottedText
	},
	'Hand Tufted': {
		image: '/products/crafts/hand-tufted.webp',
		caption: 'HAND TUFTED RUGS',
		tagline: 'Craft Meets Comfort.',
		text: 'A more contemporary technique-yet no less artisanal-hand-tufting blends traditional know-how with modern sensibility. Using a handheld tufting gun, our artisans push wool or silk through a canvas stretched on a frame, shaping intricate patterns with fluid ease.'
	},
	Handwoven: {
		image: '/products/crafts/handwoven.webp',
		caption: 'HANDWOVEN RUGS',
		tagline: 'Textural Stories On A Flat Canvas.',
		text: 'Known for their reversible nature and clean structure, flat weaves are created without knots. Instead, the weft yarns are tightly interwoven through the warp, creating lightweight, versatile, and durable rugs that are ideal for casual and layered spaces. Whether it’s the tribal charm of a kilim or the geometric play of a dhurrie, flat weaves carry a nomadic spirit while embodying modern adaptability.'
	},
	Handloom: {
		image: '/products/crafts/handloom.webp',
		caption: 'HANDLOOM RUGS',
		tagline: 'Luxury, Woven In Rhythm.',
		text: 'Handloom weaving is a dance between man and machine-except the machine is powered by human hands alone. This technique is known for producing subtle, symmetrical patterns and textures that feel soft underfoot and soothing to the eye.'
	},
	'Hand Knotted Wall Art': {
		image: '/products/crafts/wall-art.webp',
		caption: 'HAND KNOTTED WALL ART',
		tagline: 'The Gold Standard Of Rug-Making.',
		text: handKnottedText
	}
};
