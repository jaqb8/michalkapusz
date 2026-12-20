/** Dane kontaktowe i adresy wspólne dla obu stron marki. */

export const contact = {
  person: "Michał Kapusz",
  phone: "+48605242945",
  phoneDisplay: "+48 605 242 945",
  phoneShort: "605 242 945",
  email: "kontakt@kapusz-tennis.pl",
  address: {
    street: "Lotnicza 72",
    postalCode: "54-155",
    city: "Wrocław",
    region: "Dolnośląskie",
    country: "PL",
  },
  geo: {
    latitude: "51.131637714012406",
    longitude: "16.959897082124968",
  },
} as const;

export const social = {
  instagram: "https://instagram.com/michal_kapusz",
  instagramHandle: "@michal_kapusz",
  instagramDm: "https://ig.me/m/michal_kapusz",
  facebook: "https://www.facebook.com/michal.kapusz/",
  messenger: "https://m.me/michal.kapusz",
} as const;

/** Konta Kapusz Tennis Academy (strona akademii). */
export const academySocial = {
  instagram: "https://www.instagram.com/kapusz.tennis.academy/",
  instagramHandle: "@kapusz.tennis.academy",
  instagramDm: "https://ig.me/m/kapusz.tennis.academy",
  facebook: "https://www.facebook.com/profile.php?id=61595180513098",
  messenger: "https://m.me/61595180513098",
} as const;

/** Dane działalności (CEIDG): polityka prywatności i dokumenty. */
export const business = {
  owner: "Michał Kapusz",
  name: "Michał Kapusz Tennis",
  nip: "6121849737",
  regon: "540663113",
} as const;

export const addressLine = `${contact.address.street}, ${contact.address.postalCode} ${contact.address.city}`;

export const sites = {
  tenis: "https://kapusz-tennis.pl",
  // Domena akademii (na Netlify można ją nadpisać zmienną SITE_URL w apps/academy).
  academy: "https://akademia.kapusz-tennis.pl",
} as const;

/** Rok, od którego Michał prowadzi treningi; z niego liczone są lata doświadczenia. */
export const coachingSince = 2016;

/** Pełne lata doświadczenia Michała w danym roku (2026 → 10, 2027 → 11). Liczone przy buildzie strony. */
export function coachingYears(year = new Date().getFullYear()): number {
  return year - coachingSince;
}

/** „lata” po 2–4 (poza 12–14), w pozostałych przypadkach „lat”: 10+ lat, 22+ lata. */
export function yearsWord(n: number): "lat" | "lata" {
  const last = n % 10;
  const lastTwo = n % 100;
  return last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14) ? "lata" : "lat";
}
