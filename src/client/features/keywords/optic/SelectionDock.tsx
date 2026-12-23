import { useT } from "@/client/lib/i18n";
import { BookmarkSimpleIcon, CopyIcon } from "@phosphor-icons/react";
import type { KeywordResearchControllerState } from "@/client/features/keywords/page/types";
import {
  copyLines,
  ExportMenu,
  fmtInt,
  SelectionDock as Dock,
} from "@/client/components/optic";

/** The selection bar for keyword ideas: save, export or copy what's selected. */
export function SelectionDock({
  controller,
}: {
  controller: KeywordResearchControllerState;
}) {
  const t = useT();
  const selected = controller.selectedKeywordRows;
  const count = selected.length;
  return (
    <Dock
      count={count}
      total={controller.filteredRows.length}
      onSelectAll={() =>
        controller.setSelectedRows(
          new Set(controller.filteredRows.map((row) => row.keyword)),
        )
      }
      onClear={() => controller.setSelectedRows(new Set())}
    >
      <button
        type="button"
        className="o-btn o-btn-quiet"
        onClick={controller.handleSaveKeywords}
      >
        <BookmarkSimpleIcon aria-hidden />
        <span className="o-t">{t("Save")}</span>
      </button>
      <ExportMenu
        trigger="dock"
        label={
          count === 1
            ? t("Export 1 selected keyword")
            : t("Export {count} selected keywords", { count: fmtInt(count) })
        }
        onExport={controller.exportSelection}
      />
      <button
        type="button"
        className="o-btn o-btn-quiet"
        onClick={() => void copyLines(selected.map((row) => row.keyword))}
      >
        <CopyIcon aria-hidden />
        <span className="o-t">{t("Copy")}</span>
      </button>
    </Dock>
  );
}
