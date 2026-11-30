import type { EditItem } from "../types/image-editor.types";

/**
 * Derive a display label from the currently loaded edit history.
 *
 * This does not represent an authoritative database version.
 * The result can change if parent edits are not loaded.
 */
export function getVersionLabel(edit: EditItem, history: EditItem[]): string {
  let version = 1;
  let currentSourceId = edit.sourceImageId;

  // Prevent infinite loops if corrupted history contains cycles.
  const visited = new Set<string>();

  // Index outputs once for efficient parent lookup.
  const completedEdits = new Map(
    history
      .filter(
        (item) => item.status === "COMPLETED" && item.outputImageId !== null,
      )
      .map((item) => [item.outputImageId!, item]),
  );

  while (!visited.has(currentSourceId)) {
    visited.add(currentSourceId);

    const parentEdit = completedEdits.get(currentSourceId);

    if (!parentEdit) {
      break;
    }

    version += 1;
    currentSourceId = parentEdit.sourceImageId;
  }

  return `Edit V${version}`;
}
