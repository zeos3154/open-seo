import { translateCurrent } from "@/client/lib/i18n";
import { toast } from "sonner";
import { copyText } from "@/client/lib/clipboard";

/**
 * Copies one item per line and confirms with a toast: the item itself when
 * there is one, else the count ("Copied 12 keywords").
 */
export async function copyLines(
  lines: string[],
  noun: { one: string; many: string } = { one: "keyword", many: "keywords" },
) {
  try {
    await copyText(lines.join("\n"));
    toast.success(
      lines.length === 1
        ? translateCurrent("Copied “{arg0}”", { arg0: lines[0] })
        : translateCurrent("Copied {arg0} {arg1}", {
            arg0: lines.length,
            arg1: translateCurrent(lines.length === 1 ? noun.one : noun.many),
          }),
    );
  } catch {
    toast.error(translateCurrent("Couldn't copy to the clipboard"));
  }
}
