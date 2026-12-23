import { useT } from "@/client/lib/i18n";
import { useId, useState } from "react";
import {
  ClockCounterClockwiseIcon,
  NotePencilIcon,
  PencilSimpleIcon,
} from "@phosphor-icons/react";
import {
  Panel,
  PanelHead,
  SectionMessage,
  Spinner,
} from "@/client/components/optic";
import {
  useContextUpdate,
  type ProjectContextData,
} from "@/client/features/projects/project-context/shared";
import { PROSE_MAX_CHARS } from "@/types/schemas/projectContext";
import { Field, TextArea, TextInput } from "../fields";
import { provenance } from "./provenance";
import { RemoveButton } from "./RemoveButton";

type CustomSection = ProjectContextData["customSections"][number];

/** Research log entries shown before "Show all". */
const LOG_PREVIEW = 8;

const dateFormat = new Intl.DateTimeFormat("en-US", {
  dateStyle: "medium",
  timeZone: "UTC",
});

/** "2026-11-28" reads as "Nov 28, 2026". */
function formatEntryDate(date: string) {
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ? date : dateFormat.format(parsed);
}

/** Notes an agent wrote that fit none of the sections above. */
export function CustomSectionsPanel({
  projectId,
  customSections,
}: {
  projectId: string;
  customSections: CustomSection[];
}) {
  const t = useT();
  const update = useContextUpdate(projectId);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);

  return (
    <Panel className="o-cx-panel" labelledBy="cx-custom-title">
      <div id="cx-custom" className="o-cx-anchor" />
      <PanelHead
        id="cx-custom-title"
        title={t("Custom sections")}
        count={customSections.length > 0 ? customSections.length : null}
      />
      {customSections.length === 0 ? (
        <SectionMessage
          compact
          icon={NotePencilIcon}
          title={t("Nothing here yet")}
          divider
        >
          {t(
            "Agents add a section when they learn something important that has nowhere else to live.",
          )}
        </SectionMessage>
      ) : (
        <ul className="o-cx-rows">
          {customSections.map((custom) => {
            const title = custom.title ?? custom.slug;
            return editingSlug === custom.slug ? (
              <li key={custom.slug} className="o-cx-row o-cx-editing">
                <CustomSectionForm
                  custom={custom}
                  pending={update.isPending}
                  onCancel={() => setEditingSlug(null)}
                  onSave={(nextTitle, content) =>
                    update.mutate(
                      [
                        {
                          customSection: custom.slug,
                          title: nextTitle,
                          content,
                        },
                      ],
                      { onSuccess: () => setEditingSlug(null) },
                    )
                  }
                />
              </li>
            ) : (
              <li key={custom.slug} className="o-cx-row">
                <div className="o-cx-entry-main">
                  <p className="o-cx-entry-title">
                    <b>{title}</b>
                  </p>
                  <p className="o-cx-text o-cx-prose">{custom.content}</p>
                  <p className="o-cx-by">
                    {provenance(custom.updatedBy, custom.updatedAt)}
                  </p>
                </div>
                <span className="o-cx-acts">
                  <button
                    type="button"
                    className="o-btn o-btn-quiet o-sm o-icon-btn"
                    disabled={update.isPending}
                    aria-label={t("Edit {arg0}", { arg0: title })}
                    title={t("Edit")}
                    onClick={() => setEditingSlug(custom.slug)}
                  >
                    <PencilSimpleIcon aria-hidden />
                  </button>
                  <RemoveButton
                    label={t("Delete {arg0}", { arg0: title })}
                    confirmLabel={t("Delete")}
                    pending={update.isPending}
                    onConfirm={() =>
                      update.mutate([{ deleteCustomSection: custom.slug }])
                    }
                  />
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </Panel>
  );
}

function CustomSectionForm({
  custom,
  pending,
  onCancel,
  onSave,
}: {
  custom: CustomSection;
  pending: boolean;
  onCancel: () => void;
  onSave: (title: string, content: string) => void;
}) {
  const t = useT();
  const id = useId();
  const [title, setTitle] = useState(custom.title ?? "");
  const [content, setContent] = useState(custom.content);

  return (
    <form
      className="o-cx-form"
      aria-label={t("Edit {arg0}", { arg0: custom.title ?? custom.slug })}
      onSubmit={(event) => {
        event.preventDefault();
        if (pending || !content.trim()) return;
        onSave(title.trim() || custom.slug, content);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
      }}
    >
      <Field id={`${id}-title`} label={t("Title")}>
        <TextInput
          id={`${id}-title`}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder={custom.slug}
          maxLength={120}
        />
      </Field>
      <Field
        id={`${id}-content`}
        label={t("Content")}
        count={{ value: content.length, max: PROSE_MAX_CHARS }}
      >
        <TextArea
          id={`${id}-content`}
          autoFocus
          value={content}
          onChange={(event) => setContent(event.target.value)}
          rows={4}
          maxLength={PROSE_MAX_CHARS}
        />
      </Field>
      <div className="o-cx-form-acts">
        <button
          type="button"
          className="o-btn o-btn-quiet o-sm"
          disabled={pending}
          onClick={onCancel}
        >
          {t("Cancel")}
        </button>
        <button
          type="submit"
          className="o-btn o-btn-primary o-sm"
          disabled={pending || !content.trim()}
        >
          {pending ? <Spinner size="xs" /> : null}
          {t("Save")}
        </button>
      </div>
    </form>
  );
}

/** What has already been looked up, so nobody buys the same data twice. */
export function ResearchLogPanel({
  projectId,
  researchLog,
}: {
  projectId: string;
  researchLog: ProjectContextData["researchLog"];
}) {
  const t = useT();
  const update = useContextUpdate(projectId);
  const [showAll, setShowAll] = useState(false);
  const shown = showAll ? researchLog : researchLog.slice(0, LOG_PREVIEW);

  return (
    <Panel className="o-cx-panel" labelledBy="cx-log-title">
      <div id="cx-log" className="o-cx-anchor" />
      <PanelHead
        id="cx-log-title"
        title={t("Research log")}
        count={researchLog.length > 0 ? researchLog.length : null}
      />
      {researchLog.length === 0 ? (
        <SectionMessage
          compact
          icon={ClockCounterClockwiseIcon}
          title={t("Nothing logged yet")}
          divider
        >
          {t("Agents record paid research here as they run it.")}
        </SectionMessage>
      ) : (
        <>
          <ul className="o-cx-rows o-cx-log">
            {shown.map((entry) => (
              <li key={entry.id} className="o-cx-row">
                <time className="o-cx-date" dateTime={entry.entryDate}>
                  {formatEntryDate(entry.entryDate)}
                </time>
                <div className="o-cx-entry-main">
                  <p className="o-cx-text o-cx-ink">{entry.summary}</p>
                  <p className="o-cx-by">{provenance(entry.createdBy)}</p>
                </div>
                <span className="o-cx-acts">
                  <RemoveButton
                    label={t("Delete log entry from {arg0}", {
                      arg0: entry.entryDate,
                    })}
                    confirmLabel={t("Delete")}
                    pending={update.isPending}
                    onConfirm={() =>
                      update.mutate([{ removeResearchLog: [entry.id] }])
                    }
                  />
                </span>
              </li>
            ))}
          </ul>
          {researchLog.length > LOG_PREVIEW ? (
            <footer className="o-res-foot">
              <span>
                {showAll
                  ? t("All {arg0} entries", { arg0: researchLog.length })
                  : t("Latest {arg0} of {arg1}", {
                      arg0: LOG_PREVIEW,
                      arg1: researchLog.length,
                    })}
              </span>
              <button
                type="button"
                className="o-btn o-btn-quiet o-sm"
                onClick={() => setShowAll(!showAll)}
              >
                {showAll
                  ? t("Show fewer")
                  : t("Show all {arg0}", { arg0: researchLog.length })}
              </button>
            </footer>
          ) : null}
        </>
      )}
    </Panel>
  );
}
