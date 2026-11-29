/** Zgoda na pliki cookies zewnętrznych usług (mapa Google), zapisana w przeglądarce. */
export type Consent = "maps" | "necessary";

const KEY = "kapusz-consent";
export const CONSENT_EVENT = "kapusz:consent";

export function getConsent(): Consent | null {
  try {
    const value = localStorage.getItem(KEY);
    return value === "maps" || value === "necessary" ? value : null;
  } catch {
    return null;
  }
}

export function setConsent(value: Consent) {
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* bez zapisu: wybór działa do odświeżenia strony */
  }
  window.dispatchEvent(new CustomEvent<Consent>(CONSENT_EVENT, { detail: value }));
}
