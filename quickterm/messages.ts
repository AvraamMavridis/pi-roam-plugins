// Texts for avraam.quickterm, in English and German.

import { quicktermPlugin } from "./plugin.ts";

export const messages = quicktermPlugin.messages({
	en: {
		appTitle: "Quick Terminal",
		appDescription: "Open a terminal without starting a session first.",
		homeTile: "Quick Terminal",
		loadingSession: "Opening terminal session…",
		errorCreating: "Could not open terminal session",
		openTerminal: "Open terminal",
		sessionReady: "Terminal session ready",
	},
	de: {
		appTitle: "Schnell-Terminal",
		appDescription: "Terminal öffnen, ohne zuerst eine Sitzung zu starten.",
		homeTile: "Schnell-Terminal",
		loadingSession: "Terminalsitzung wird geöffnet…",
		errorCreating: "Terminalsitzung konnte nicht geöffnet werden",
		openTerminal: "Terminal öffnen",
		sessionReady: "Terminalsitzung bereit",
	},
});
