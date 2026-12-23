import { translateCurrent, useT } from "@/client/lib/i18n";
import { useState } from "react";
import { revalidateLogic } from "@tanstack/react-form";
import { z } from "zod";
import { TimeZoneCombobox } from "@/client/components/TimeZoneCombobox";
import { useAppForm } from "@/client/components/form/useAppForm";
import { Field, FieldLabel } from "@/client/components/ui/field";
import type { ApiKeySetupProps } from "@/client/features/analytics/ApiKeyConnectionCard";
import { getStandardErrorMessage } from "@/client/lib/error-messages";
import {
  AnalyticsSetupProblem,
  PLAUSIBLE_CLOUD_HOST,
} from "@/shared/analytics";
import { connectPlausible } from "@/serverFunctions/plausible";

// Plausible setup in one step: Plausible's Stats API names a site by its
// domain and can't list sites on Community Edition, so the member types it,
// with the site's time zone, which the Stats API doesn't return.

enum Location {
  Cloud = "cloud",
  SelfHosted = "self_hosted",
}

const LOCATIONS = [
  {
    value: Location.Cloud,
    get label() {
      return translateCurrent("Plausible Cloud");
    },
  },
  {
    value: Location.SelfHosted,
    get label() {
      return translateCurrent("Community Edition");
    },
  },
];

// Behind an Every App gateway the gateway holds the key, so none is entered.
const setupSchema = (keyOnGateway: boolean) =>
  z
    .object({
      location: z.enum(Location),
      host: z.string().trim(),
      apiKey: keyOnGateway
        ? z.string()
        : z
            .string()
            .trim()
            .regex(
              /^[\x21-\x7e]{10,500}$/,
              translateCurrent("Paste a Plausible Stats API key."),
            ),
      siteDomain: z
        .string()
        .trim()
        .regex(
          /^[-./_:\p{L}\d]{1,253}$/u,
          translateCurrent(
            "Enter the site's domain as Plausible shows it, such as example.com.",
          ),
        ),
      timeZone: z.string().min(1),
    })
    .refine(
      (value) =>
        value.location !== Location.SelfHosted || value.host.length > 0,
      {
        path: ["host"],
        message: translateCurrent("Enter your Plausible address."),
      },
    );

const PROBLEM_COPY: Record<AnalyticsSetupProblem, string> = {
  get [AnalyticsSetupProblem.HostRejected]() {
    return translateCurrent(
      "OpenSEO can't reach that address. Use your instance's public https address.",
    );
  },
  get [AnalyticsSetupProblem.SelfHostedUnavailable]() {
    return translateCurrent(
      "This OpenSEO install can connect Plausible Cloud only.",
    );
  },
  // Plausible answers the same way for a wrong key and a site it can't read.
  get [AnalyticsSetupProblem.KeyRejected]() {
    return translateCurrent(
      "Plausible rejected this key for that site. Check the domain matches the site in Plausible and the key is a Stats API key.",
    );
  },
  get [AnalyticsSetupProblem.PlanRequired]() {
    return translateCurrent(
      "This Plausible plan doesn't include the Stats API. On Plausible Cloud it's part of the Business plan.",
    );
  },
  get [AnalyticsSetupProblem.SiteNotFound]() {
    return translateCurrent("Plausible has no site with that domain.");
  },
  get [AnalyticsSetupProblem.Unreachable]() {
    return translateCurrent(
      "Couldn't reach Plausible. Check the address and try again.",
    );
  },
};

export function PlausibleSetupForm({
  projectId,
  keyOnGateway,
  secondaryAction,
  onConnected,
}: ApiKeySetupProps) {
  const t = useT();
  const [formError, setFormError] = useState<string | null>(null);
  const defaultValues: {
    location: Location;
    host: string;
    apiKey: string;
    siteDomain: string;
    timeZone: string;
  } = {
    location: Location.Cloud,
    host: "",
    apiKey: "",
    siteDomain: "",
    timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  };
  const form = useAppForm({
    defaultValues,
    validationLogic: revalidateLogic(),
    validators: { onDynamic: setupSchema(keyOnGateway) },
    onSubmit: async ({ value }) => {
      setFormError(null);
      const result = await connectPlausible({
        data: {
          projectId,
          host:
            value.location === Location.SelfHosted
              ? value.host.trim()
              : PLAUSIBLE_CLOUD_HOST,
          apiKey: keyOnGateway ? null : value.apiKey.trim(),
          siteDomain: value.siteDomain.trim(),
          timeZone: value.timeZone,
        },
      }).catch((error: unknown) => {
        setFormError(getStandardErrorMessage(error));
        return null;
      });
      if (!result) return;
      if (result.ok) {
        onConnected();
        return;
      }
      const message = PROBLEM_COPY[result.problem];
      if (result.problem === AnalyticsSetupProblem.HostRejected)
        form.setErrorMap({ onSubmit: { fields: { host: message } } });
      else setFormError(message);
    },
  });

  return (
    <form.AppForm>
      <form.Form className="o-an-form">
        <form.AppField name="location">
          {(field) => (
            <field.SelectField
              label={t("Plausible instance")}
              items={LOCATIONS}
            />
          )}
        </form.AppField>
        <form.Subscribe selector={(state) => state.values.location}>
          {(location) =>
            location === Location.SelfHosted ? (
              <form.AppField name="host">
                {(field) => (
                  <field.TextField
                    label={t("Plausible address")}
                    placeholder="https://plausible.example.com"
                    inputMode="url"
                    autoComplete="off"
                  />
                )}
              </form.AppField>
            ) : null
          }
        </form.Subscribe>
        {keyOnGateway ? null : (
          <form.AppField name="apiKey">
            {(field) => (
              <field.TextField
                label={t("Stats API key")}
                type="password"
                autoComplete="off"
                description={t(
                  "Create one in Plausible under Account settings, API keys.",
                )}
              />
            )}
          </form.AppField>
        )}
        <form.AppField name="siteDomain">
          {(field) => (
            <field.TextField
              label={t("Site domain")}
              placeholder="example.com"
              autoComplete="off"
              description={t("As it appears in your Plausible site list.")}
            />
          )}
        </form.AppField>
        <form.AppField name="timeZone">
          {(field) => (
            <Field>
              <FieldLabel htmlFor="plausible-time-zone">
                {t("Site time zone")}
              </FieldLabel>
              <TimeZoneCombobox
                id="plausible-time-zone"
                value={field.state.value}
                onChange={field.handleChange}
              />
            </Field>
          )}
        </form.AppField>
        {formError ? (
          <p role="alert" className="o-ws-hint o-ws-error">
            {formError}
          </p>
        ) : null}
        <div className="o-an-form-actions">
          {secondaryAction}
          <form.SubmitButton>{t("Connect")}</form.SubmitButton>
        </div>
      </form.Form>
    </form.AppForm>
  );
}
