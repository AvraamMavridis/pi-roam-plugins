// Server facet for avraam.workterm.
// Manages workspace-level terminal sessions: creates named sessions on demand,
// keeps their list in memory (persists across page reloads, resets on Pi restart),
// and exposes them via WorktermService.

import {
	allow,
	callerKeyOf,
	constant,
	defineFacet,
	deny,
	forbidden,
	invalid,
	type SessionId,
	type Static,
	sessionOf,
	type WorkspaceId,
} from "@earendil-works/pi-roam/v1";
import { callerOfPrincipal, makeWorkspace, SessionAccess, Things } from "@earendil-works/pi-roam/v1/server";
import { SessionWorkspace } from "@earendil-works/pi-roam/v1/sessions";
import { type TerminalEntrySchema, WorktermService } from "./contract.ts";

type TerminalEntry = Static<typeof TerminalEntrySchema>;

export default defineFacet((host, _self) => {
	// workspace → list of terminal entries (in-memory, reset on Pi restart)
	const terminalMap = new Map<WorkspaceId, TerminalEntry[]>();

	const entriesFor = (workspace: WorkspaceId): TerminalEntry[] => {
		if (!terminalMap.has(workspace)) terminalMap.set(workspace, []);
		return terminalMap.get(workspace)!;
	};

	const nextName = (workspace: WorkspaceId, hint?: string): string => {
		if (hint?.trim()) return hint.trim();
		const n = entriesFor(workspace).length + 1;
		return `Terminal ${n}`;
	};

	host.serve(
		WorktermService,
		({ workspace }, principal, _admitted, svcSelf) => {
			const things = svcSelf.get(Things, {});
			const caller = callerOfPrincipal(principal);

			const terminalsCell = svcSelf.writable<TerminalEntry[]>(entriesFor(workspace));

			const publish = () => {
				terminalsCell.set([...entriesFor(workspace)]);
			};

			return {
				terminals: svcSelf.derive([terminalsCell], ([t]) => t),

				create: async ({ workspace: ws, name: hint }, ctx) => {
					if (caller.kind !== "person") throw forbidden("workterm: only people may create terminals");
					if (ws !== workspace) throw invalid("args", "workterm: workspace mismatch");

					const by = { kind: "person" as const, person: caller.person };
					const name = nextName(workspace, hint);

					const { workspace: made } = await makeWorkspace(
						things,
						SessionWorkspace,
						{ workspace, name, input: { shared: true }, by },
						ctx,
					);

					const session = sessionOf(made);
					const entry: TerminalEntry = { session, name };
					entriesFor(workspace).push(entry);
					publish();
					return entry;
				},

				remove: async ({ workspace: ws, session }) => {
					if (ws !== workspace) throw invalid("args", "workterm: workspace mismatch");
					const list = entriesFor(workspace);
					const idx = list.findIndex((e) => e.session === session);
					if (idx !== -1) list.splice(idx, 1);
					publish();
					return { removed: idx !== -1 ? session : null };
				},
			};
		},
		{
			admit: ({ workspace }, principal, admitSelf) => {
				const admitted = allow({});
				const denied = deny("workterm: no access");
				if (principal.kind === "server") return constant(admitted);
				// Allow anyone who can read the workspace (Viewer+)
				const { answer } = admitSelf.get(SessionAccess, {
					session: workspace as unknown as SessionId,
					callerKey: callerKeyOf(callerOfPrincipal(principal)),
				});
				return admitSelf.derive([answer], ([given]) => (given?.ticks.includes("read") ? admitted : denied));
			},
		},
	);
});
