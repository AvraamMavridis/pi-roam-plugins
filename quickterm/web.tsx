// Web facet for avraam.quickterm.
// Registers the Quick Terminal app, its Home tile, and a sidebar rail header button.

import { defineFacet, Translations } from "@earendil-works/pi-roam/v1";
import { appView, TerminalIcon } from "@earendil-works/pi-roam/v1/web";
import { CodingRailSections } from "@earendil-works/pi-roam/v1/web/coding";
import { homePart } from "@earendil-works/pi-roam/v1/web/home";
import { QuicktermAppView } from "./app-view.tsx";
import { messages, QuicktermApp } from "./contract.ts";
import { QuicktermHomeTile } from "./home-tile.tsx";
import { quicktermPlugin } from "./plugin.ts";
import { QuicktermRailButton } from "./rail-button.tsx";

export default defineFacet((_host, self) => {
	self.contribute(Translations, messages.translations);

	appView(self, {
		id: QuicktermApp,
		title: messages.message("appTitle"),
		icon: TerminalIcon,
		component: QuicktermAppView,
	});

	homePart(self, {
		slot: "tile",
		part: quicktermPlugin.id("tile"),
		component: QuicktermHomeTile,
	});

	// A "Terminal" button in the sidebar rail header (below + New, above Search)
	self.contribute(CodingRailSections, [
		{
			slot: "header",
			part: quicktermPlugin.id("rail-button"),
			order: 1, // before Search (order 2), above + New
			component: QuicktermRailButton,
		},
	]);
});
