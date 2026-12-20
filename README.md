# Kapusz — monorepo

Dwie strony jednej marki, wspólna identyfikacja (kierunek D z canvasa „Kapusz Tennis Academy”).

```
apps/
  kapusz-tenis/   kapusz-tennis.pl — strona trenera i blog (Astro, statyczna)
  academy/        Kapusz Tennis Academy — strona akademii z konfiguratorem (Astro + funkcja Netlify)
packages/
  brand/          tokeny CSS, fonty (self-hosted), style bazowe, logo, dane kontaktowe
  ui/             wspólne komponenty Astro: nawigacja, stopka, statystyki, opinie, ujawnianie przy przewijaniu
  booking/        logika zgłoszeń bez frameworka: cennik, walidacja (zod), treść maili, wysyłka (Resend)
```

## Komendy

Wymagany Node 22 (`.nvmrc`). Wszystko uruchamiasz z katalogu głównego:

| Komenda | Co robi |
| --- | --- |
| `npm install` | instaluje zależności wszystkich pakietów |
| `npm run dev:tenis` | dev server kapusz-tennis.pl |
| `npm run dev:academy` | dev server akademii |
| `npm run build` | build obu stron |
| `npm run check` | sprawdzanie typów (Astro + TypeScript) |
| `npm test` | testy (`packages/booking`) |

## Gdzie co zmieniać

- **Kolory, typografia, promienie** — `packages/brand/src/tokens.css`. Zmiana działa na obu stronach.
- **Ceny** — `packages/booking/src/pricing.ts`. Z tego pliku korzystają konfigurator akademii, `/cennik` i maile.
- **Opinie klientów** — `packages/ui/src/testimonials.ts`.
- **Telefon, e-mail, adres, social media** — `packages/brand/src/contact.ts`.
- **Wpisy bloga** — `apps/kapusz-tenis/src/content/blog/*.mdx`. Nazwa pliku to adres wpisu. Zdjęcia trafiają do `apps/kapusz-tenis/public/`, a galerię i sponsorów wstawiasz w treści przez `<Gallery images={frontmatter.gallery} />` i `<Sponsors items={frontmatter.sponsors} />`.
- **Trenerzy akademii** — `apps/academy/src/data/team.ts`.
- **Informacje przed zapisem (akademia)** — `apps/academy/src/data/info.ts`: obiekt i zdjęcia, FAQ. Pole `null` nie pokazuje się na produkcji, a w dev widać w jego miejscu ramkę „Do uzupełnienia”.
- **Cena kortu** — `COURT_PRICE` w `packages/booking/src/pricing.ts`. Dopóki jest `null`, ceny pokazują udział („¼ ceny kortu”), po uzupełnieniu kwotę za osobę.

## Formularz zgłoszeń (akademia)

`POST /api/booking` → `handleBookingSubmission` z `@kapusz/booking/server`, który:

1. odrzuca boty (ukryte pole i zbyt szybkie wysłanie formularza),
2. waliduje dane schematem zod i oblicza cenę po stronie serwera,
3. wysyła przez Resend zgłoszenie do trenera (reply-to: klient) i potwierdzenie do klienta.

Zmienne środowiskowe (Netlify → Site configuration → Environment variables; lokalnie `apps/academy/.env`, wzór w `.env.example`):

| Zmienna | Opis |
| --- | --- |
| `RESEND_API_KEY` | klucz API Resend. Lokalnie bez klucza maile są tylko wypisywane w konsoli |
| `BOOKING_FROM` | nadawca w domenie zweryfikowanej w Resend (domyślnie `Kapusz Tennis Academy <zapisy@kapusz-tennis.pl>`) |
| `BOOKING_TO` | skrzynka trenera (domyślnie kapusztenis@gmail.com) |
| `SITE_URL` | publiczny adres akademii |

Logika nie zależy od Astro, więc przy rozbudowie backendu (baza zgłoszeń, płatności, panel) można ją przenieść do osobnej aplikacji `apps/api` bez przepisywania.

## Deploy (Netlify)

Każda strona to osobny site Netlify podpięty do tego samego repo:

| Site | Base directory | Package directory | Konfiguracja |
| --- | --- | --- | --- |
| kapusz-tennis.pl (obecnie) | `apps/kapusz-tenis/legacy-vite` | puste | `apps/kapusz-tenis/legacy-vite/netlify.toml` |
| kapusz-tennis.pl (po przejściu na nową wersję) | `/` | `apps/kapusz-tenis` | `apps/kapusz-tenis/netlify.toml` |
| akademia | `/` | `apps/academy` | `apps/academy/netlify.toml` |

Deploy jest pomijany, gdy commit nie dotyka danej aplikacji ani `packages/` (`ignore` w `netlify.toml`).

### Przejście kapusz-tennis.pl na nową wersję

Do tego czasu produkcja buduje starą aplikację z `apps/kapusz-tenis/legacy-vite/`. Zmiany treści na żywej stronie (np. nowy wpis) wprowadzasz tam, a jeśli mają zostać po przejściu, także w `apps/kapusz-tenis/`.

1. Netlify → site kapusz-tennis.pl → Build settings: Base directory `/`, Package directory `apps/kapusz-tenis`; wyczyść Build command i Publish directory (ustawia je `netlify.toml`).
2. Deploys → Trigger deploy → Clear cache and deploy site.
3. Po udanym wdrożeniu usuń `apps/kapusz-tenis/legacy-vite/`.

## Migracja z poprzedniej wersji

- Stara aplikacja Vite + `vite-plugin-ssr` leży w `apps/kapusz-tenis/legacy-vite/` i do czasu przejścia (patrz wyżej) obsługuje produkcję kapusz-tennis.pl. Lokalnie: `cd apps/kapusz-tenis/legacy-vite && npm ci && npm run build` (Node 18, wynik w `dist/client`).
- Adresy URL, tytuły, opisy, canonicale, dane strukturalne i `sitemap.xml` zostały zachowane 1:1.
- Poprzednia wersja instalowała service workera (PWA). `public/sw.js` i `public/registerSW.js` wyrejestrowują go i czyszczą cache u powracających odwiedzających. Zostaw je na kilka miesięcy.
