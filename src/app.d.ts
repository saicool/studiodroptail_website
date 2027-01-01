// See https://svelte.dev/docs/kit/types#app.d.ts
// for information about these interfaces
declare global {
	namespace App {
		// interface Error {}
		// interface Locals {}
		// interface PageData {}
		interface PageState {
			/** The homepage piece that is open, counted from 0 */
			piece?: number;
		}
		// interface Platform {}
	}
}

export {};
