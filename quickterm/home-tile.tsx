// Home tile for avraam.quickterm.
// Shows a "Quick Terminal" tile on the Home screen.

import { homePath, useMessages } from "@earendil-works/pi-roam/v1/web";
import type { HomeTileProps, PixelGlyph } from "@earendil-works/pi-roam/v1/web/home";
import { useLayoutEffect } from "react";
import { QuicktermApp } from "./contract.ts";
import { messages } from "./messages.ts";

/** A simple terminal glyph on the brand's 5-row pixel grid. */
const TERMINAL_GLYPH: PixelGlyph = {
	columns: 5,
	cells: [
		// Top bar of a terminal window
		[0, 0, "cyan"],
		[0, 1, "cyan"],
		[0, 2, "cyan"],
		[0, 3, "cyan"],
		[0, 4, "cyan"],
		// Prompt ">" symbol
		[2, 1, "coral"],
		[3, 2, "coral"],
		[2, 3, "coral"],
		// Cursor block
		[2, 2, "yellow"],
		[3, 3, "yellow"],
	],
};

export function QuicktermHomeTile({ onTile }: HomeTileProps) {
	const { t } = useMessages(messages);
	const title = t("homeTile");

	useLayoutEffect(() => {
		onTile({ title, glyph: TERMINAL_GLYPH, path: homePath([], QuicktermApp) });
	}, [onTile, title]);

	return null;
}
