// The pieces on the Order page: cut out from their photos, whole, in static/order-pieces (360px at most).
// [file name, width, height]
const pieces: [string, number, number][] = [
	['lal-toro', 360, 333],
	['ardhanarishvara', 146, 360],
	['metal-chair', 297, 360],
	['black-chair', 273, 360],
	['stone-figure', 229, 360],
	['roses', 240, 360],
	['001', 294, 360],
	['002', 235, 360],
	['003', 205, 360],
	['004', 212, 360],
	['005', 256, 360],
	['006', 176, 360],
	['009', 238, 360],
	['010', 225, 360],
	['016', 293, 360],
	['018', 238, 360],
	['019', 200, 360],
	['020', 241, 360],
	['021', 230, 360],
	['023', 250, 360],
	['025', 244, 360],
	['030', 360, 348],
	['032', 181, 360],
	['034', 182, 360],
	['035', 290, 360],
	['036', 190, 360],
	['037', 246, 360],
	['040', 235, 360]
];

export const orderPieces = pieces.map(([name, width, height]) => ({ src: `/order-pieces/${name}.webp`, width, height }));
/** The one that waits first */
export const firstPiece = orderPieces[0];
