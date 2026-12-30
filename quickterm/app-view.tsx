// The Quick Terminal app view.
// Holds QuicktermService for the current workspace, creates the terminal session on first open,
// and renders a full SessionFrame so the person gets a complete session experience with the
// webterm pane already available from the + menu.

import { BACKGROUND_CONTEXT } from "@earendil-works/pi-roam/v1";
import { AppCannotShow, type AppProps, ErrorLine, useHeld, useMessages } from "@earendil-works/pi-roam/v1/web";
import { SessionFrame } from "@earendil-works/pi-roam/v1/web/coding";
import { useEffect, useState } from "react";
import type { QuicktermSession } from "./contract.ts";
import { messages, QuicktermApp, QuicktermService } from "./contract.ts";

const SERVICE_STATE = ["session"] as const;

export function QuicktermAppView({ root, focus }: AppProps<undefined>) {
	const { t } = useMessages(messages);
	const [sessionId, setSessionId] = useState<QuicktermSession | null>(null);
	const [error, setError] = useState<string | undefined>();

	// Use root (the nearest workspace that opens with this app) or fall back to focus workspace
	const workspace = root ?? focus?.workspace ?? null;

	const hold = useHeld(QuicktermService, workspace ? { workspace } : undefined, SERVICE_STATE);
	const svc = hold.kind === "ready" ? hold.held.plain : undefined;
	const heldSession = hold.kind === "ready" ? hold.held.data.session : null;

	// Use session from service state if already created
	useEffect(() => {
		if (heldSession) setSessionId(heldSession);
	}, [heldSession]);

	// Auto-create the terminal session when the service is ready and no session exists yet
	useEffect(() => {
		if (!svc || !workspace || heldSession) return;
		void (async () => {
			try {
				setError(undefined);
				const result = await svc.getOrCreate({ workspace }, BACKGROUND_CONTEXT);
				setSessionId(result.session);
			} catch (err) {
				setError(err instanceof Error ? err.message : String(err));
			}
		})();
	}, [svc, workspace, heldSession]);

	if (!workspace) {
		return focus !== null ? (
			<AppCannotShow app={QuicktermApp} target={focus} />
		) : (
			<div style={{ padding: "var(--semantic-dimension-space-padding-large)" }}>
				<p>{t("appDescription")}</p>
			</div>
		);
	}

	if (error) {
		return (
			<div style={{ padding: "var(--semantic-dimension-space-padding-large)" }}>
				<ErrorLine text={`${t("errorCreating")}: ${error}`} />
			</div>
		);
	}

	if (!sessionId) {
		return (
			<div style={{ padding: "var(--semantic-dimension-space-padding-large)" }}>
				<p>{t("loadingSession")}</p>
			</div>
		);
	}

	return <SessionFrame session={sessionId} />;
}
