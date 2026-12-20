import { academySocial, addressLine, contact, sites } from "@kapusz/brand/contact";
import { DAYS, TIMES, type BookingRequest } from "./schema";
import { MULTISPORT_DISCOUNT, PACK_SIZE, courtLabel, getAudience, getFormat, quote } from "./pricing";

export interface EmailContent {
  subject: string;
  html: string;
  text: string;
}

const BRAND = "Kapusz Tennis Academy";

/** Logo w PNG (WebP nie działa w Outlooku), hostowane na stronie akademii: apps/academy/public/email. */
const LOGO_URL = `${sites.academy}/email/logo-academy.png`;
const LOGO_WIDTH = 160;
const LOGO_HEIGHT = 100;

/** Kolory z @kapusz/brand/tokens.css; maile potrzebują wartości wpisanych na sztywno. */
const C = {
  night: "#0b0b0c",
  ink: "#1c1a18",
  snow: "#f4f1ec",
  white: "#ffffff",
  gray600: "#6f6a64",
  gray500: "#8a847d",
  gray400: "#a6a09a",
  gray300: "#dcd6cd",
  gray200: "#ebe6de",
  gray100: "#f3efe9",
  line: "#2a2826",
  accent: "#a79383",
  accentDeep: "#8a7563",
} as const;

const FONT = `-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif`;

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function listOrDash(values: string[]) {
  return values.length > 0 ? values.join(", ") : "bez preferencji";
}

type Row = { label: string; value: string; long?: boolean };

/** Wiersze podsumowania zgłoszenia, wspólne dla obu maili. */
function summaryRows(request: BookingRequest): Row[] {
  const audience = getAudience(request.audience);
  const format = getFormat(request.format);
  const pack = request.billing === "pack10" ? format.pack : undefined;
  const perPerson = format.players === 1 ? "" : " / os.";
  const days = DAYS.filter((d) => request.days.includes(d.id)).map((d) => d.name);
  const times = TIMES.filter((t) => request.times.includes(t.id)).map((t) => `${t.name.toLowerCase()} (${t.hint})`);

  const price = pack
    ? `${pack.price} zł${perPerson} za pakiet (${pack.perSession} zł za trening) + ${courtLabel(format)}`
    : `${format.price} zł${perPerson} za trening + ${courtLabel(format)}`;

  return [
    { label: "Kto trenuje", value: `${audience.name} (${audience.sub})` },
    { label: "Trening", value: `${format.longName} · ${pack ? `pakiet ${PACK_SIZE} treningów` : "pojedynczy trening"}` },
    { label: "Cena", value: price },
    ...(request.multisport
      ? [{ label: "Multisport", value: `Tak — rabat ${MULTISPORT_DISCOUNT} zł na wynajęcie kortu` }]
      : []),
    { label: "Preferowane dni", value: listOrDash(days) },
    { label: "Preferowana pora", value: listOrDash(times) },
  ];
}

interface Action {
  label: string;
  href: string;
  primary?: boolean;
}

interface Layout {
  /** Tekst podglądu w skrzynce (ukryty w treści). */
  preheader: string;
  eyebrow: string;
  title: string;
  /** Nagłówek wersji tekstowej, gdy sam tytuł bez kontekstu (eyebrow) byłby niejasny. */
  textTitle?: string;
  intro: string;
  rows: Row[];
  actions?: Action[];
  note?: { title: string; text: string };
  footer: string;
}

function rowHtml({ label, value, long }: Row, last: boolean) {
  const border = last ? "" : `border-bottom:1px solid ${C.gray200};`;
  const valueStyle = long
    ? `margin-top:8px;padding:14px 16px;background:${C.gray100};border-left:3px solid ${C.accent};border-radius:0 10px 10px 0;font-size:15px;line-height:1.55;font-weight:400;color:${C.ink};white-space:pre-line`
    : `margin-top:4px;font-size:16px;line-height:1.45;font-weight:600;color:${C.ink}`;
  return `
              <tr>
                <td style="padding:14px 0;${border}">
                  <div style="font-size:11px;line-height:1.4;font-weight:600;letter-spacing:.16em;text-transform:uppercase;color:${C.gray500}">${escapeHtml(label)}</div>
                  <div style="${valueStyle}">${escapeHtml(value)}</div>
                </td>
              </tr>`;
}

function buttonHtml({ label, href, primary }: Action) {
  const style = primary
    ? `background:${C.accent};border:1px solid ${C.accent};color:#000000`
    : `background:${C.white};border:1px solid ${C.gray300};color:${C.ink}`;
  return `<td class="btn" style="padding:0 6px 10px">
                  <a href="${escapeHtml(href)}" style="display:inline-block;${style};border-radius:999px;padding:13px 24px;font-family:${FONT};font-size:15px;font-weight:600;line-height:1.2;text-decoration:none;white-space:nowrap">${escapeHtml(label)}</a>
                </td>`;
}

function layout({ preheader, eyebrow, title, intro, rows, actions = [], note, footer }: Layout) {
  const rowsHtml = rows.map((row, i) => rowHtml(row, i === rows.length - 1)).join("");
  const actionsHtml = actions.length
    ? `
          <tr>
            <td class="px" align="center" style="background:${C.white};padding:4px 40px 26px">
              <table class="btns" role="presentation" cellpadding="0" cellspacing="0"><tr>
                ${actions.map(buttonHtml).join("")}
              </tr></table>
            </td>
          </tr>`
    : "";
  const noteHtml = note
    ? `
          <tr>
            <td class="px" style="background:${C.white};padding:4px 40px 24px">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.snow};border-radius:16px">
                <tr><td style="padding:20px 22px">
                  <div style="font-size:15px;font-weight:600;color:${C.ink}">${escapeHtml(note.title)}</div>
                  <div style="margin-top:6px;font-size:14px;line-height:1.55;color:${C.gray600}">${escapeHtml(note.text)}</div>
                </td></tr>
              </table>
            </td>
          </tr>`
    : "";
  const link = (href: string, label: string) =>
    `<a href="${escapeHtml(href)}" style="color:${C.accent};text-decoration:none">${escapeHtml(label)}</a>`;
  const academyHost = new URL(sites.academy).host;

  return `<!doctype html>
<html lang="pl">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="color-scheme" content="light only" />
    <meta name="supported-color-schemes" content="light only" />
    <title>${escapeHtml(title)}</title>
    <style>
      @media (max-width: 600px) {
        .px { padding-left: 24px !important; padding-right: 24px !important; }
        .hero { padding: 36px 24px 32px !important; }
        .title { font-size: 26px !important; }
        .btns { width: 100% !important; }
        .btn { display: block !important; width: 100% !important; padding: 0 0 10px !important; }
        .btn a { display: block !important; text-align: center !important; }
      }
    </style>
  </head>
  <body style="margin:0;padding:0;background:${C.snow};font-family:${FONT};-webkit-font-smoothing:antialiased">
    <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent">${escapeHtml(preheader)}&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;&#8199;&#847;</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" bgcolor="${C.snow}" style="background:${C.snow}">
      <tr>
        <td align="center" style="padding:32px 12px">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;font-family:${FONT}">
          <tr>
            <td class="hero" align="center" bgcolor="${C.night}" style="background:${C.night};border-radius:24px 24px 0 0;padding:44px 40px 40px">
              <a href="${sites.academy}" style="text-decoration:none"><img src="${LOGO_URL}" width="${LOGO_WIDTH}" height="${LOGO_HEIGHT}" alt="${BRAND}" style="display:block;border:0;width:${LOGO_WIDTH}px;height:auto;color:${C.white};font-size:18px;font-weight:600" /></a>
              <div style="margin:32px auto 0;width:32px;height:1px;background:${C.accent};line-height:1px;font-size:1px">&nbsp;</div>
              <div style="margin-top:22px;font-size:11px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;color:${C.accent}">${escapeHtml(eyebrow)}</div>
              <div class="title" style="margin-top:12px;font-size:30px;line-height:1.15;font-weight:600;letter-spacing:-.02em;color:${C.snow}">${escapeHtml(title)}</div>
              <div style="margin:14px auto 0;max-width:440px;font-size:15px;line-height:1.55;color:${C.gray400}">${escapeHtml(intro)}</div>
            </td>
          </tr>
          <tr>
            <td class="px" style="background:${C.white};padding:18px 40px 24px">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">${rowsHtml}
              </table>
            </td>
          </tr>${noteHtml}${actionsHtml}
          <tr>
            <td class="px" align="center" bgcolor="${C.night}" style="background:${C.night};border-radius:0 0 24px 24px;padding:28px 40px 30px">
              <div style="font-size:13px;font-weight:600;color:${C.snow}">${BRAND}</div>
              <div style="margin-top:6px;font-size:13px;line-height:1.6;color:${C.gray400}">${escapeHtml(addressLine)}<br />${link(`tel:${contact.phone}`, contact.phoneDisplay)} &nbsp;·&nbsp; ${link(`mailto:${contact.email}`, contact.email)}</div>
              <div style="margin-top:14px;font-size:13px;line-height:1.6;color:${C.gray500}">${link(sites.academy, academyHost)} &nbsp;·&nbsp; ${link(academySocial.instagram, "Instagram")} &nbsp;·&nbsp; ${link(academySocial.facebook, "Facebook")}</div>
              <div style="margin:18px auto 0;max-width:420px;padding-top:16px;border-top:1px solid ${C.line};font-size:12px;line-height:1.55;color:${C.gray500}">${escapeHtml(footer)}</div>
            </td>
          </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

function toText({ title, textTitle, intro, rows, note, footer }: Layout) {
  return [
    textTitle ?? title,
    "",
    intro,
    "",
    ...rows.map(({ label, value }) => `${label}: ${value}`),
    ...(note ? ["", `${note.title} ${note.text}`] : []),
    "",
    "—",
    `${BRAND}, ${addressLine}`,
    `${contact.phoneDisplay} · ${contact.email} · ${sites.academy}`,
    footer,
  ].join("\n");
}

function render(content: Layout & { subject: string }): EmailContent {
  return { subject: content.subject, html: layout(content), text: toText(content) };
}

/** Mail do trenera: pełne dane zgłoszenia, odpowiedź trafia do klienta (reply-to). */
export function buildCoachEmail(request: BookingRequest): EmailContent {
  const q = quote(request);
  const audience = getAudience(request.audience);
  const format = getFormat(request.format);
  const phoneHref = `tel:${request.phone.replace(/[^\d+]/g, "")}`;
  const replyHref = `mailto:${request.email}?subject=${encodeURIComponent(`Trening w ${BRAND}`)}`;

  return render({
    subject: `Zapis na trening: ${q.title} — ${request.name}`,
    preheader: `${audience.name} · ${format.longName} · ${request.phone}`,
    eyebrow: "Nowe zgłoszenie",
    title: request.name,
    textTitle: `Nowe zgłoszenie: ${request.name}`,
    intro: "Chce zapisać się na trening. Odpowiedz na tego maila, żeby napisać bezpośrednio do zgłaszającego.",
    rows: [
      { label: "Telefon", value: request.phone },
      { label: "E-mail", value: request.email },
      ...summaryRows(request),
      ...(request.message ? [{ label: "Wiadomość", value: request.message, long: true }] : []),
    ],
    actions: [
      { label: "Zadzwoń", href: phoneHref, primary: true },
      { label: "Odpisz mailem", href: replyHref },
    ],
    footer: `Zgłoszenie wysłane z konfiguratora na ${new URL(sites.academy).host}.`,
  });
}

/** Potwierdzenie dla zgłaszającego. */
export function buildClientEmail(request: BookingRequest): EmailContent {
  const firstName = request.name.split(/\s+/)[0] ?? request.name;

  return render({
    subject: `Otrzymaliśmy Twoje zgłoszenie — ${BRAND}`,
    preheader: "Odezwiemy się, żeby ustalić termin i dobrać trenera.",
    eyebrow: "Zgłoszenie przyjęte",
    title: `Dziękujemy, ${firstName}!`,
    intro: "Dostaliśmy Twoje zgłoszenie na trening. Poniżej jego podsumowanie.",
    rows: summaryRows(request),
    note: {
      title: "Co dalej?",
      text: "Odezwiemy się telefonicznie lub mailowo, żeby ustalić termin i dobrać trenera. Chcesz coś dodać albo zmienić? Po prostu odpisz na tę wiadomość.",
    },
    actions: [
      { label: `Zadzwoń: ${contact.phoneShort}`, href: `tel:${contact.phone}`, primary: true },
      { label: "Zobacz cennik", href: `${sites.academy}/cennik/` },
    ],
    footer: `Dostajesz tę wiadomość, bo wysłałeś(-aś) zgłoszenie na ${new URL(sites.academy).host}.`,
  });
}
