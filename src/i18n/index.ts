import { cookies } from "next/headers";
import { messages, type Locale, type Messages } from "./messages";

export function getLocale(): Locale {
  const v = cookies().get("NEXT_LOCALE")?.value;
  return v === "en" ? "en" : "fr";
}

export function getMessages(locale?: Locale): Messages {
  return messages[locale || getLocale()] as Messages;
}

export type { Locale, Messages };
