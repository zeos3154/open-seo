import { translateCurrent } from "@/client/lib/i18n";
import { formatRelativeTime } from "@/client/lib/relative-time";
import type { ContextAuthor } from "@/types/schemas/projectContext";

const AUTHOR_LABELS: Record<ContextAuthor, string> = {
  get user() {
    return translateCurrent("you");
  },
  get agent() {
    return translateCurrent("the agent");
  },
  get mcp() {
    return translateCurrent("your AI client");
  },
};

/** "Updated by you · 2 hours ago": who last wrote a piece of context. */
export function provenance(by: ContextAuthor, at?: string): string {
  return at
    ? translateCurrent("Updated by {arg0} · {arg1}", {
        arg0: AUTHOR_LABELS[by],
        arg1: formatRelativeTime(at),
      })
    : translateCurrent("Added by {arg0}", { arg0: AUTHOR_LABELS[by] });
}
