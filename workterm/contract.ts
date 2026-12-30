// Shared contracts for avraam.workterm.
//
// WorktermService: a server-side service scoped to a workspace that owns a list
// of "terminal" sessions — persistent shell sessions that live at the workspace
// level, opened without any agent interaction. Each session hosts one or more
// Ghostty panes via rcarmo.webterm.

import { arr, method, nul, obj, opt, Server, SessionId, str, union, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { worktermPlugin } from "./plugin.ts";

export { messages } from "./messages.ts";

/** The Workspace Terminals app identifier. */
export const WorktermApp = worktermPlugin.app("app");

/** A single managed terminal entry. */
export const TerminalEntrySchema = obj({
	session: SessionId,
	name: str(),
});

/** Server-side service: manages the list of terminal sessions for a workspace. */
export const WorktermService = worktermPlugin.remote("service", {
	version: 1,
	params: { workspace: WorkspaceId },
	hostAddress: () => Server(),
	admission: obj({}),
	state: {
		/** Live list of terminal sessions owned by this workspace. */
		terminals: arr(TerminalEntrySchema),
	},
	methods: {
		/** Creates a new named terminal session in the workspace. */
		create: method(obj({ workspace: WorkspaceId, name: opt(str()) }), TerminalEntrySchema),
		/** Removes a terminal session from the list (does not archive the session). */
		remove: method(obj({ workspace: WorkspaceId, session: SessionId }), obj({ removed: union([SessionId, nul()]) })),
	},
});
