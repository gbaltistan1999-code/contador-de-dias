/** Preferências de cookies/armazenamento (LGPD). Guardadas apenas no navegador. */

export const CONSENT_STORAGE_KEY = "cdd-consent";
/** Aumente quando mudar as categorias ou os serviços — o banner volta a aparecer. */
export const CONSENT_VERSION = 1;

export interface ConsentChoice {
  version: number;
  necessary: true;
  analytics: boolean;
  marketing: boolean;
  /** Data ISO da escolha. */
  savedAt: string;
}

export function makeConsent(analytics: boolean, marketing: boolean): ConsentChoice {
  return { version: CONSENT_VERSION, necessary: true, analytics, marketing, savedAt: new Date().toISOString() };
}

export function parseConsent(raw: string | null): ConsentChoice | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw) as Partial<ConsentChoice>;
    if (data.version !== CONSENT_VERSION) return null;
    return {
      version: CONSENT_VERSION,
      necessary: true,
      analytics: data.analytics === true,
      marketing: data.marketing === true,
      savedAt: typeof data.savedAt === "string" ? data.savedAt : "",
    };
  } catch {
    return null;
  }
}

export function readConsentRaw(): string | null {
  try {
    return window.localStorage.getItem(CONSENT_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function writeConsent(choice: ConsentChoice | null): boolean {
  try {
    if (choice) window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(choice));
    else window.localStorage.removeItem(CONSENT_STORAGE_KEY);
    return true;
  } catch {
    return false;
  }
}
