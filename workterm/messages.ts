import { worktermPlugin } from "./plugin.ts";

export const messages = worktermPlugin.messages({
	en: {
		appTitle: "Terminals",
		homeTile: "Terminals",
		newTerminal: "New terminal",
		noTerminals: "No terminals yet",
		noTerminalsDetail: "Click + to open your first terminal.",
		openPane: "Open terminal pane",
		loading: "Opening…",
		errorCreating: "Could not create terminal session",
		terminalN: "Terminal {n}",
		deleteTerminal: "Delete terminal",
	},
	de: {
		appTitle: "Terminals",
		homeTile: "Terminals",
		newTerminal: "Neues Terminal",
		noTerminals: "Noch keine Terminals",
		noTerminalsDetail: "Klicke auf +, um dein erstes Terminal zu öffnen.",
		openPane: "Terminal-Panel öffnen",
		loading: "Wird geöffnet…",
		errorCreating: "Terminalsitzung konnte nicht erstellt werden",
		terminalN: "Terminal {n}",
		deleteTerminal: "Terminal löschen",
	},
});
