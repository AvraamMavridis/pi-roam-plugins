import { Button } from "@earendil-works/elanor-react";
import { defineFacet, Translations, type WorkspaceId } from "@earendil-works/pi-roam/v1";
import { appView, TerminalIcon, useLinks, useMessages } from "@earendil-works/pi-roam/v1/web";
import { CodingRailSections, type RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import { homePart } from "@earendil-works/pi-roam/v1/web/home";
import { WorktermAppView } from "./app-view.tsx";
import { messages, WorktermApp } from "./contract.ts";
import { WorktermHomeTile } from "./home-tile.tsx";
import { worktermPlugin } from "./plugin.ts";

export default defineFacet((_host, self) => {
	self.contribute(Translations, messages.translations);

	appView(self, {
		id: WorktermApp,
		title: messages.message("appTitle"),
		icon: TerminalIcon,
		component: WorktermAppView,
	});

	homePart(self, {
		slot: "tile",
		part: worktermPlugin.id("tile"),
		component: WorktermHomeTile,
	});

	self.contribute(CodingRailSections, [
		{
			slot: "header",
			part: worktermPlugin.id("rail-button"),
			order: 1,
			component: WorktermRailButton,
		},
	]);
});

function WorktermRailButton({ root }: { readonly root: WorkspaceId; readonly model: RailModel }) {
	const { t } = useMessages(messages);
	const links = useLinks();
	return (
		<Button
			hierarchy="tertiary"
			iconStart={<TerminalIcon />}
			onClick={() => links.open({ kind: "workspace", workspace: root }, { kind: "app", app: WorktermApp })}
		>
			{t("appTitle")}
		</Button>
	);
}
