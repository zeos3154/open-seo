import * as Config from "effect/Config";
import * as Effect from "effect/Effect";

const readHostname = (name: string) =>
  Effect.gen(function* () {
    const hostname = (yield* Config.string(name).pipe(Config.withDefault("")))
      .trim()
      .toLowerCase();
    if (hostname && !/^[a-z0-9.-]+$/.test(hostname)) {
      return yield* Effect.die(
        new Error(`${name} must be a bare hostname (seo.example.com).`),
      );
    }
    return hostname;
  });

/** Hosted prod uses fixed domains; only the selfhost stage reads the legacy alias. */
export const readCustomDomain = (stage: string, prod: boolean) =>
  Effect.gen(function* () {
    if (prod) return "";
    const custom = yield* readHostname("CUSTOM_DOMAIN");
    const legacy =
      stage === "selfhost" ? yield* readHostname("SELFHOST_DOMAIN") : "";
    if (custom && legacy && custom !== legacy) {
      return yield* Effect.die(
        new Error(
          "CUSTOM_DOMAIN and SELFHOST_DOMAIN specify different hostnames. Set only CUSTOM_DOMAIN to the hostname you intend to keep, or make the values match, before deploying.",
        ),
      );
    }
    return custom || legacy;
  });
