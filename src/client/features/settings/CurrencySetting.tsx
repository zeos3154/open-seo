import { translateCurrent, useT } from "@/client/lib/i18n";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Seg } from "@/client/components/optic";
import { setCurrency } from "@/serverFunctions/currency";
import { Currency, CURRENCY_NAMES } from "@/shared/currency";
import { currencyQueryOptions } from "./currencyQueries";
import { Row } from "./optic/layout";

const CURRENCY_OPTIONS = [
  {
    value: Currency.Usd,
    get label() {
      return translateCurrent("USD");
    },
  },
  {
    value: Currency.Eur,
    get label() {
      return translateCurrent("EUR");
    },
  },
  {
    value: Currency.Gbp,
    get label() {
      return translateCurrent("GBP");
    },
  },
];

export function CurrencySetting() {
  const t = useT();
  const queryClient = useQueryClient();
  const query = useQuery(currencyQueryOptions());
  const save = useMutation({
    mutationFn: (currency: Currency) => setCurrency({ data: { currency } }),
    onSuccess: async (_, currency) => {
      // Switching currency needs the matching exchange rate.
      await queryClient.invalidateQueries({
        queryKey: currencyQueryOptions().queryKey,
      });
      toast.success(
        t("CPC now shows in {arg0}", { arg0: CURRENCY_NAMES[currency] }),
      );
    },
    onError: () => toast.error(t("We couldn't save your currency.")),
  });

  return (
    <Row label={t("Currency")}>
      {query.data ? (
        <Seg
          label={t("Currency")}
          options={CURRENCY_OPTIONS.map((option) => ({
            ...option,
            disabled: save.isPending,
          }))}
          value={save.isPending ? save.variables : query.data.currency}
          onChange={(currency) => {
            if (currency !== query.data.currency) save.mutate(currency);
          }}
        />
      ) : (
        // Keeps the row's height while the saved currency loads.
        <span className="o-ghost" style={{ width: 160, height: 32 }} />
      )}
    </Row>
  );
}
