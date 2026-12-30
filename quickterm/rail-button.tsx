// Sidebar rail header button for avraam.quickterm.
// Renders a "Terminal" button in the coding rail header (below + New, above Search)
// that opens the Quick Terminal app for the current workspace.

import { Button } from "@earendil-works/elanor-react";
import type { WorkspaceId } from "@earendil-works/pi-roam/v1";
import { TerminalIcon, useLinks, useMessages } from "@earendil-works/pi-roam/v1/web";
import type { RailModel } from "@earendil-works/pi-roam/v1/web/coding";
import { messages, QuicktermApp } from "./contract.ts";

export function QuicktermRailButton({ root }: { readonly root: WorkspaceId; readonly model: RailModel }) {
	const { t } = useMessages(messages);
	const links = useLinks();

	return (
		<Button
			hierarchy="tertiary"
			iconStart={<TerminalIcon />}
			onClick={() => links.open({ kind: "workspace", workspace: root }, { kind: "app", app: QuicktermApp })}
		>
			{t("openTerminal")}
		</Button>
	);
}
