import { translateCurrent, useT } from "@/client/lib/i18n";
import { useId, useState } from "react";
import { sortBy } from "remeda";
import {
  AtIcon,
  CheckIcon,
  CaretDownIcon,
  SlidersHorizontalIcon,
  XIcon,
} from "@phosphor-icons/react";
import { cn } from "cn";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/client/components/ui/popover";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/client/components/ui/combobox";
import type { PromptExplorerSearch } from "@/client/features/ai-search/promptExplorerQuery";
import {
  WEB_SEARCH_COUNTRY_CODES,
  ignoresWebSearchCountry,
  supportsWebSearchCountry,
} from "@/shared/prompt-search-countries";
import {
  formatCountryLabel,
  formatModelLabel,
} from "@/shared/prompt-explorer-labels";
import {
  PROMPT_EXPLORER_MODELS,
  type PromptExplorerModel,
  type WebSearchCountrySelection,
} from "@/types/schemas/ai-search";
import { ModelIcon, ToggleRow } from "./marks";

/** The search bar's menus: models, brand, and web search options. */

type Form = PromptExplorerSearch;
type Update = <K extends keyof Form>(key: K, value: Form[K]) => void;

const COUNTRY_ITEMS: Array<{
  value: WebSearchCountrySelection;
  label: string;
}> = [
  {
    value: "default",
    get label() {
      return translateCurrent("No country");
    },
  },
  ...sortBy(
    WEB_SEARCH_COUNTRY_CODES.map((code) => ({
      value: code,
      label: formatCountryLabel(code),
    })),
    (item) => item.label,
  ),
];

function countryNote(
  model: PromptExplorerModel,
  form: Form,
  blocked: PromptExplorerModel[],
) {
  if (!form.webSearch || form.webSearchCountryCode === "default") return null;
  if (blocked.includes(model))
    return translateCurrent("Can't search from {arg0}", {
      arg0: formatCountryLabel(form.webSearchCountryCode),
    });
  if (ignoresWebSearchCountry(model))
    return translateCurrent("Answers without the country");
  return null;
}

export function ModelsMenu({
  form,
  update,
  blocked,
  runnable,
}: {
  form: Form;
  update: Update;
  blocked: PromptExplorerModel[];
  runnable: PromptExplorerModel[];
}) {
  const t = useT();
  const label =
    runnable.length === 0
      ? t("No model")
      : runnable.length === 1
        ? formatModelLabel(runnable[0])
        : runnable.length === PROMPT_EXPLORER_MODELS.length
          ? t("All models")
          : `${runnable.length} models`;
  const toggle = (model: PromptExplorerModel) =>
    update(
      "models",
      form.models.includes(model)
        ? form.models.filter((m) => m !== model)
        : [...form.models, model],
    );

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="o-btn o-btn-quiet pe-chip"
            aria-label={t("Models: {arg0}", {
              arg0: runnable.map(formatModelLabel).join(", ") || t("None"),
            })}
          />
        }
      >
        <span className="pe-model-ics" aria-hidden>
          {runnable.map((model) => (
            <ModelIcon key={model} k={model} />
          ))}
        </span>
        <span>{label}</span>
        <CaretDownIcon aria-hidden />
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        className="o-pop pe-pop gap-0"
      >
        <div className="o-pop-h">
          <b>{t("Models")}</b>
        </div>
        <div className="o-radio-list" role="group" aria-label={t("Models")}>
          {PROMPT_EXPLORER_MODELS.map((model) => {
            const unavailable = blocked.includes(model);
            const on = form.models.includes(model) && !unavailable;
            // At least one model stays chosen.
            const last = on && runnable.length === 1;
            const note = countryNote(model, form, blocked);
            return (
              <button
                key={model}
                type="button"
                role="checkbox"
                className="o-radio pe-model-opt"
                aria-checked={on}
                aria-disabled={last || undefined}
                disabled={unavailable}
                title={last ? t("Keep at least one model") : undefined}
                onClick={() => {
                  if (!last) toggle(model);
                }}
              >
                <span className="pe-model-opt-main">
                  <ModelIcon k={model} />
                  <span>
                    <b>{formatModelLabel(model)}</b>
                    {note ? <small>{note}</small> : null}
                  </span>
                </span>
                <CheckIcon aria-hidden />
              </button>
            );
          })}
        </div>
      </PopoverContent>
    </Popover>
  );
}

/**
 * Optional brand to look for in each answer. Empty reads "Brand"; once set, the
 * name shows and a clear button takes the chevron's place.
 */
export function BrandField({
  value,
  onChange,
  suggestions,
}: {
  value: string;
  onChange: (value: string) => void;
  suggestions: string[];
}) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const id = useId();
  const set = value.trim() !== "";
  const picks = suggestions.filter(
    (name) => name.toLowerCase() !== value.trim().toLowerCase(),
  );
  return (
    <div className="o-market">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger
          render={
            <button
              type="button"
              className={cn(
                "o-btn o-btn-quiet pe-chip min-w-0",
                set ? "pe-chip-set" : "pe-chip-empty",
              )}
              aria-label={
                set
                  ? t("Highlighted brand: {arg0}", { arg0: value })
                  : t("Highlight a brand")
              }
            />
          }
        >
          <AtIcon aria-hidden />
          <span className="pe-chip-text">{set ? value : t("Brand")}</span>
          {set ? null : <CaretDownIcon aria-hidden />}
        </PopoverTrigger>
        <PopoverContent
          align="end"
          sideOffset={10}
          className="o-pop pe-pop gap-0"
        >
          <div className="o-pop-h">
            <b>{t("Highlight a brand")}</b>
            <span>{t("Optional")}</span>
          </div>
          <div className="o-pop-field">
            <label className="o-field" htmlFor={id}>
              <AtIcon aria-hidden />
              <input
                id={id}
                value={value}
                placeholder={t("A brand name, like Ahrefs")}
                autoComplete="off"
                spellCheck={false}
                onChange={(event) => onChange(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    setOpen(false);
                  }
                }}
              />
            </label>
          </div>
          {picks.length > 0 ? (
            <div className="o-pop-field">
              <span className="o-pop-label">{t("Suggestions")}</span>
              <div className="pe-picks">
                {picks.map((name, index) => (
                  <button
                    key={name}
                    type="button"
                    className="o-preset"
                    onClick={() => {
                      onChange(name);
                      setOpen(false);
                    }}
                  >
                    {name}
                    {index === 0 && suggestions[0] === name ? (
                      <span className="pe-pick-note">{t("yours")}</span>
                    ) : null}
                  </button>
                ))}
              </div>
            </div>
          ) : null}
        </PopoverContent>
      </Popover>
      {set ? (
        <button
          type="button"
          className="o-clear"
          aria-label={t("Clear brand")}
          onClick={() => onChange("")}
        >
          <XIcon aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

/** Web search and its country. They apply to the next ask. */
export function AskOptions({
  form,
  update,
  defaultCountry,
}: {
  form: Form;
  update: Update;
  defaultCountry: WebSearchCountrySelection;
}) {
  const t = useT();
  const webId = useId();
  const countryId = useId();
  const changed = [
    !form.webSearch,
    form.webSearch && form.webSearchCountryCode !== defaultCountry,
  ].filter(Boolean).length;
  // Countries no chosen model can use are left out, except the current one.
  const items = COUNTRY_ITEMS.filter(
    (item) =>
      item.value === "default" ||
      item.value === form.webSearchCountryCode ||
      form.models.some((model) => supportsWebSearchCountry(model, item.value)),
  );

  return (
    <Popover>
      <PopoverTrigger
        render={
          <button
            type="button"
            className="o-btn o-btn-quiet"
            aria-label={
              changed > 0
                ? t("Options, {arg0} changed", { arg0: changed })
                : t("Options")
            }
          />
        }
      >
        <SlidersHorizontalIcon aria-hidden />
        <span className="o-lbl">{t("Options")}</span>
        {changed > 0 ? <span className="o-badge">{changed}</span> : null}
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={10}
        className="o-pop pe-pop gap-0"
      >
        <div className="o-pop-h">
          <b>{t("Options")}</b>
          <span>{t("Apply to your next ask")}</span>
        </div>
        <ToggleRow
          id={webId}
          label={t("Let models search the web")}
          help={t("Answers can then cite their sources.")}
          checked={form.webSearch}
          onChange={(checked) => update("webSearch", checked)}
        />
        <div className="o-pop-sep" />
        <div
          className="o-pop-field"
          data-disabled={form.webSearch ? undefined : ""}
        >
          <label className="o-pop-label" htmlFor={countryId}>
            {t("Search from a country")}
          </label>
          <Combobox
            items={items}
            value={
              COUNTRY_ITEMS.find(
                (item) => item.value === form.webSearchCountryCode,
              ) ?? null
            }
            itemToStringLabel={(item) => item.label}
            autoHighlight
            onValueChange={(item) => {
              if (item) update("webSearchCountryCode", item.value);
            }}
            disabled={!form.webSearch}
          >
            <ComboboxInput
              id={countryId}
              placeholder={t("Search countries")}
              className="w-full"
            />
            <ComboboxContent>
              <ComboboxEmpty>
                {t("No supported country matches.")}
              </ComboboxEmpty>
              <ComboboxList>
                {(item: (typeof COUNTRY_ITEMS)[number]) => (
                  <ComboboxItem key={item.value} value={item}>
                    {item.label}
                  </ComboboxItem>
                )}
              </ComboboxList>
            </ComboboxContent>
          </Combobox>
          {form.webSearch ? null : (
            <p className="pe-pop-hint">
              {t("Turn on web search to choose a country.")}
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
