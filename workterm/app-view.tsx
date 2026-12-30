// The Workspace Terminals app view.
//
// Left sidebar: list of terminal sessions for this workspace, + New button.
// Right: SessionFrame for the selected terminal, with the webterm pane available
// from its + menu. No agent interaction required — sessions are created silently.

import { BACKGROUND_CONTEXT, type SessionId } from "@earendil-works/pi-roam/v1";
import { AddIcon, AppCannotShow, type AppProps, ErrorLine, useHeld, useMessages } from "@earendil-works/pi-roam/v1/web";
import { SessionFrame } from "@earendil-works/pi-roam/v1/web/coding";
import { useCallback, useEffect, useState } from "react";
import { messages, WorktermApp, WorktermService } from "./contract.ts";

const SERVICE_STATE = ["terminals"] as const;

export function WorktermAppView({ root, focus }: AppProps<undefined>) {
	const { t } = useMessages(messages);
	const workspace = root ?? focus?.workspace ?? null;

	const hold = useHeld(WorktermService, workspace ? { workspace } : undefined, SERVICE_STATE);
	const svc = hold.kind === "ready" ? hold.held.plain : undefined;
	const terminals = hold.kind === "ready" ? hold.held.data.terminals : [];

	// Selected session id — read from route or default to first terminal
	const [selectedSession, setSelectedSession] = useState<SessionId | null>(null);
	const [creating, setCreating] = useState(false);
	const [error, setError] = useState<string | undefined>();

	// Keep selectedSession in sync with available terminals
	useEffect(() => {
		if (!selectedSession && terminals.length > 0) {
			setSelectedSession(terminals[0]!.session);
		}
	}, [terminals, selectedSession]);

	const handleNew = useCallback(async () => {
		if (!svc || !workspace || creating) return;
		setCreating(true);
		setError(undefined);
		try {
			const entry = await svc.create({ workspace }, BACKGROUND_CONTEXT);
			setSelectedSession(entry.session);
		} catch (err) {
			setError(err instanceof Error ? err.message : String(err));
		} finally {
			setCreating(false);
		}
	}, [svc, workspace, creating]);

	const handleRemove = useCallback(
		async (session: SessionId) => {
			if (!svc || !workspace) return;
			try {
				await svc.remove({ workspace, session }, BACKGROUND_CONTEXT);
				if (selectedSession === session) {
					setSelectedSession(null);
				}
			} catch {
				// ignore
			}
		},
		[svc, workspace, selectedSession],
	);

	if (!workspace) {
		return focus !== null ? <AppCannotShow app={WorktermApp} target={focus} /> : null;
	}

	return (
		<div style={{ display: "flex", height: "100%", overflow: "hidden" }}>
			{/* Sidebar */}
			<div
				style={{
					width: "200px",
					flexShrink: 0,
					borderRight: "1px solid var(--semantic-color-border-subtle)",
					display: "flex",
					flexDirection: "column",
					overflow: "hidden",
				}}
			>
				{/* Header */}
				<div
					style={{
						padding:
							"var(--semantic-dimension-space-padding-small) var(--semantic-dimension-space-padding-medium)",
						display: "flex",
						alignItems: "center",
						justifyContent: "space-between",
						borderBottom: "1px solid var(--semantic-color-border-subtle)",
						flexShrink: 0,
					}}
				>
					<span style={{ fontSize: "var(--semantic-typography-label-size)", fontWeight: 600 }}>
						{t("appTitle")}
					</span>
					<button
						aria-label={t("newTerminal")}
						disabled={creating || !svc}
						onClick={() => void handleNew()}
						style={{
							background: "none",
							border: "none",
							cursor: "pointer",
							padding: "2px",
							display: "flex",
							alignItems: "center",
							color: "var(--semantic-color-text-secondary)",
							opacity: creating || !svc ? 0.4 : 1,
						}}
						title={t("newTerminal")}
						type="button"
					>
						<AddIcon />
					</button>
				</div>

				{/* Terminal list */}
				<div style={{ flex: 1, overflowY: "auto" }}>
					{hold.kind === "loading" ? (
						<div
							style={{
								padding: "var(--semantic-dimension-space-padding-medium)",
								color: "var(--semantic-color-text-secondary)",
								fontSize: "var(--semantic-typography-label-size)",
							}}
						>
							{t("loading")}
						</div>
					) : terminals.length === 0 ? (
						<div
							style={{
								padding: "var(--semantic-dimension-space-padding-medium)",
								color: "var(--semantic-color-text-secondary)",
								fontSize: "var(--semantic-typography-label-size)",
							}}
						>
							<p style={{ margin: 0 }}>{t("noTerminals")}</p>
							<p style={{ margin: "4px 0 0", fontSize: "0.85em" }}>{t("noTerminalsDetail")}</p>
						</div>
					) : (
						terminals.map((entry) => (
							<div
								key={entry.session}
								style={{
									display: "flex",
									alignItems: "center",
									padding: "6px var(--semantic-dimension-space-padding-medium)",
									cursor: "pointer",
									background:
										selectedSession === entry.session
											? "var(--semantic-color-surface-selected)"
											: "transparent",
									borderLeft:
										selectedSession === entry.session
											? "2px solid var(--semantic-color-accent-primary)"
											: "2px solid transparent",
								}}
							>
								<button
									type="button"
									onClick={() => setSelectedSession(entry.session)}
									style={{
										flex: 1,
										fontSize: "var(--semantic-typography-label-size)",
										overflow: "hidden",
										textOverflow: "ellipsis",
										whiteSpace: "nowrap",
										color:
											selectedSession === entry.session
												? "var(--semantic-color-text-primary)"
												: "var(--semantic-color-text-secondary)",
										background: "none",
										border: "none",
										cursor: "pointer",
										textAlign: "left",
										padding: 0,
									}}
								>
									{entry.name}
								</button>
								<button
									aria-label={t("deleteTerminal")}
									onClick={(e) => {
										e.stopPropagation();
										void handleRemove(entry.session);
									}}
									style={{
										background: "none",
										border: "none",
										cursor: "pointer",
										padding: "2px 4px",
										color: "var(--semantic-color-text-tertiary)",
										fontSize: "12px",
										opacity: 0,
										flexShrink: 0,
									}}
									className="workterm-delete-btn"
									title={t("deleteTerminal")}
									type="button"
								>
									×
								</button>
							</div>
						))
					)}
				</div>

				{error && (
					<div style={{ padding: "var(--semantic-dimension-space-padding-small)" }}>
						<ErrorLine text={error} />
					</div>
				)}
			</div>

			{/* Main area */}
			<div style={{ flex: 1, overflow: "hidden", position: "relative" }}>
				{selectedSession ? (
					<SessionFrame session={selectedSession} />
				) : (
					<div
						style={{
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							justifyContent: "center",
							height: "100%",
							color: "var(--semantic-color-text-secondary)",
							gap: "var(--semantic-dimension-space-padding-medium)",
						}}
					>
						<p>{t("noTerminals")}</p>
						<button
							disabled={creating || !svc}
							onClick={() => void handleNew()}
							style={{
								padding: "8px 16px",
								borderRadius: "6px",
								border: "1px solid var(--semantic-color-border-default)",
								background: "var(--semantic-color-surface-raised)",
								cursor: "pointer",
								color: "var(--semantic-color-text-primary)",
								display: "flex",
								alignItems: "center",
								gap: "6px",
							}}
							type="button"
						>
							<AddIcon />
							{t("newTerminal")}
						</button>
					</div>
				)}
			</div>

			<style>{`
				.workterm-delete-btn { transition: opacity 0.1s; }
				div:hover > .workterm-delete-btn { opacity: 1 !important; }
			`}</style>
		</div>
	);
}
