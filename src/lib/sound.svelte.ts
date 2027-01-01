// The sound of the site. One for all pages, so it plays on when you go from page to page.
// The file's name goes in lib/data/home.ts (homeSound); until then the button only shows its two states.
import { homeSound } from '$lib/data/home';

let on = $state(false);
let audio: HTMLAudioElement | undefined;

export const sound = {
	get on() {
		return on;
	},
	toggle() {
		on = !on;
		if (!homeSound) return;
		if (!audio) {
			audio = new Audio(homeSound);
			audio.loop = true;
		}
		if (on) audio.play().catch(() => (on = false));
		else audio.pause();
	}
};
