import type { Lang } from "@/lib/i18n/languages";
import { as } from "@/lib/i18n/as";
import { bn } from "@/lib/i18n/bn";
import { brx } from "@/lib/i18n/brx";
import { doi } from "@/lib/i18n/doi";
import { en, type MessageKey, type Messages } from "@/lib/i18n/en";
import { gu } from "@/lib/i18n/gu";
import { hi } from "@/lib/i18n/hi";
import { kn } from "@/lib/i18n/kn";
import { kok } from "@/lib/i18n/kok";
import { ks } from "@/lib/i18n/ks";
import { mai } from "@/lib/i18n/mai";
import { ml } from "@/lib/i18n/ml";
import { mni } from "@/lib/i18n/mni";
import { mr } from "@/lib/i18n/mr";
import { ne } from "@/lib/i18n/ne";
import { or } from "@/lib/i18n/or";
import { pa } from "@/lib/i18n/pa";
import { sa } from "@/lib/i18n/sa";
import { sat } from "@/lib/i18n/sat";
import { sd } from "@/lib/i18n/sd";
import { ta } from "@/lib/i18n/ta";
import { te } from "@/lib/i18n/te";
import { ur } from "@/lib/i18n/ur";

export type { MessageKey, Messages };

const catalog: Record<Lang, Messages> = {
  en,
  hi,
  gu,
  mr,
  bn,
  ta,
  te,
  kn,
  ml,
  pa,
  or,
  as,
  ur,
  ne,
  kok,
  mai,
  sa,
  sd,
  ks,
  doi,
  mni,
  brx,
  sat,
};

export function translate(
  lang: Lang,
  key: MessageKey,
  vars?: Record<string, string>,
): string {
  let text = catalog[lang]?.[key] ?? catalog.en[key];
  if (vars) {
    for (const [name, value] of Object.entries(vars)) {
      text = text.replaceAll(`{${name}}`, value);
    }
  }
  return text;
}
