import { homePath, useMessages } from "@earendil-works/pi-roam/v1/web";
import type { HomeTileProps, PixelGlyph } from "@earendil-works/pi-roam/v1/web/home";
import { useLayoutEffect } from "react";
import { WorktermApp } from "./contract.ts";
import { messages } from "./messages.ts";

const GLYPH: PixelGlyph = {
	columns: 5,
	cells: [
		// Window chrome bar
		[0, 0, "cyan"],
		[0, 1, "cyan"],
		[0, 2, "cyan"],
		[0, 3, "cyan"],
		[0, 4, "cyan"],
		// Three terminal rows — representing multiple terminals
		[1, 0, "coral"],
		[1, 1, "yellow"],
		[2, 0, "coral"],
		[2, 1, "yellow"],
		[3, 0, "coral"],
		[3, 1, "blue"],
		// Cursor block
		[4, 2, "cyan"],
	],
};

export function WorktermHomeTile({ onTile }: HomeTileProps) {
	const { t } = useMessages(messages);
	const title = t("homeTile");
	useLayoutEffect(() => {
		onTile({ title, glyph: GLYPH, path: homePath([], WorktermApp) });
	}, [onTile, title]);
	return null;
}
