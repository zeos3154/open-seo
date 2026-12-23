import { useT } from "@/client/lib/i18n";
import { CheckIcon, PencilSimpleIcon, TrashIcon } from "@phosphor-icons/react";
import { DomainFavicon } from "@/client/features/ai-visibility/DomainFavicon";
import { Btn } from "@/client/components/optic";
import { Input } from "@/client/components/ui/input";

export type WebsiteCompetitor = {
  id: string;
  name: string;
  domain: string;
  notes: string;
};

export function WebsiteCompetitorRow({
  competitor,
  index,
  editing,
  onChange,
  onEdit,
  onRemove,
}: {
  competitor: WebsiteCompetitor;
  index: number;
  editing: boolean;
  onChange: (competitor: WebsiteCompetitor) => void;
  onEdit: () => void;
  onRemove: () => void;
}) {
  const t = useT();
  return (
    <tr>
      <td>
        <span className="flex items-center gap-2">
          <DomainFavicon domain={competitor.domain} />
          {editing ? (
            <Input
              autoFocus
              aria-label={t("Competitor {arg0} name", { arg0: index + 1 })}
              placeholder={t("Competitor name")}
              maxLength={120}
              value={competitor.name}
              onChange={(event) =>
                onChange({ ...competitor, name: event.target.value })
              }
            />
          ) : (
            <span className="font-medium">
              {competitor.name || competitor.domain}
            </span>
          )}
        </span>
      </td>
      <td>
        {editing ? (
          <Input
            aria-label={t("Competitor {arg0} website", { arg0: index + 1 })}
            placeholder="example.com"
            maxLength={255}
            value={competitor.domain}
            onChange={(event) =>
              onChange({ ...competitor, domain: event.target.value, notes: "" })
            }
          />
        ) : (
          <span className="o-setup-muted">{competitor.domain}</span>
        )}
      </td>
      <td className="w-20">
        <div className="flex items-center justify-end gap-1">
          <Btn
            variant="quiet"
            size="sm"
            className="o-icon-btn"
            aria-label={
              editing
                ? t("Done editing competitor")
                : t("Edit {arg0}", {
                    arg0: competitor.name || competitor.domain,
                  })
            }
            disabled={editing && !competitor.domain.trim()}
            onClick={onEdit}
          >
            {editing ? (
              <CheckIcon aria-hidden />
            ) : (
              <PencilSimpleIcon aria-hidden />
            )}
          </Btn>
          <Btn
            variant="quiet"
            size="sm"
            className="o-icon-btn"
            aria-label={t("Remove {arg0}", {
              arg0:
                competitor.name ||
                competitor.domain ||
                t("competitor {arg0}", { arg0: index + 1 }),
            })}
            onClick={onRemove}
          >
            <TrashIcon aria-hidden />
          </Btn>
        </div>
      </td>
    </tr>
  );
}
