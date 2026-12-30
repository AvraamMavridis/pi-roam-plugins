// Shared contracts for avraam.quickterm.
// QuicktermService: a server-side service, scoped to a workspace, that finds or creates a
// dedicated "Quick Terminal" session. The app holds it to get the session id, then renders
// the coding plugin's SessionFrame to show that session directly.

import { method, nul, obj, Server, SessionId, type Static, union, WorkspaceId } from "@earendil-works/pi-roam/v1";
import { quicktermPlugin } from "./plugin.ts";

export { messages } from "./messages.ts";

/** The Quick Terminal app identifier. */
export const QuicktermApp = quicktermPlugin.app("app");

/** Server-side service: returns the id of the designated terminal session for this workspace. */
export const QuicktermService = quicktermPlugin.remote("service", {
	version: 1,
	params: { workspace: WorkspaceId },
	hostAddress: () => Server(),
	admission: obj({}),
	state: {
		/** The terminal session id once created, null while being set up. */
		session: union([SessionId, nul()]),
	},
	methods: {
		/** Finds or creates the Quick Terminal session for this workspace. Returns its session id. */
		getOrCreate: method(obj({ workspace: WorkspaceId }), obj({ session: SessionId })),
	},
});

export type QuicktermSession = Static<typeof SessionId>;
