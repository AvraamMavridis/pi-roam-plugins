// Server facet for avraam.quickterm.
// Hosts QuicktermService per workspace: finds or creates a dedicated "Quick Terminal" session
// for the requesting person. Session IDs are kept in memory; a new one is created after a Pi
// restart if the previous one can no longer be found (old sessions accumulate but are harmless).

import {
	allow,
	callerKeyOf,
	constant,
	defineFacet,
	deny,
	forbidden,
	invalid,
	type SessionId,
	sessionOf,
	type WorkspaceId,
} from "@earendil-works/pi-roam/v1";
import { callerOfPrincipal, makeWorkspace, SessionAccess, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { QuicktermService } from "./contract.ts";

const TERMINAL_SESSION_NAME = "Quick Terminal";

export default defineFacet((host, _self) => {
	// workspace → session id, kept for the lifetime of this Pi process
	const sessionMap = new Map<WorkspaceId, SessionId>();

	host.serve(
		QuicktermService,
		({ workspace }, principal, _admitted, svcSelf) => {
			const things = svcSelf.get(Things, {});
			const caller = callerOfPrincipal(principal);

			const sessionCell = svcSelf.writable<SessionId | null>(sessionMap.get(workspace) ?? null);

			return {
				session: svcSelf.derive([sessionCell], ([s]) => s),

				getOrCreate: async ({ workspace: ws }, ctx) => {
					if (caller.kind !== "person") {
						throw forbidden("quickterm: only people may create terminal sessions");
					}
					if (ws !== workspace) {
						throw invalid("args", "quickterm: workspace mismatch");
					}

					// Return cached session if we have one
					const existing = sessionMap.get(workspace);
					if (existing) return { session: existing };

					// Create a new dedicated terminal session in the workspace
					const by = { kind: "person" as const, person: caller.person };
					const { workspace: made } = await makeWorkspace(
						things,
						SessionWorkspace,
						{
							workspace,
							name: TERMINAL_SESSION_NAME,
							input: { shared: true },
							by,
						},
						ctx,
					);

					const sid = sessionOf(made);
					sessionMap.set(workspace, sid);
					sessionCell.set(sid);
					return { session: sid };
				},
			};
		},
		{
			admit: ({ workspace }, principal, admitSelf) => {
				const admitted = allow({});
				const denied = deny("quickterm: no access");
				if (principal.kind === "server") return constant(admitted);
				const { answer } = admitSelf.get(SessionAccess, {
					session: workspace as unknown as SessionId,
					callerKey: callerKeyOf(callerOfPrincipal(principal)),
				});
				return admitSelf.derive([answer], ([given]) => (given?.ticks.includes("read") ? admitted : denied));
			},
		},
	);
});
