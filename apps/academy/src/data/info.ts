import type { ImageMetadata } from "astro";
import { MULTISPORT_DISCOUNT, PACK_SIZE } from "@kapusz/booking";
import hallNet from "../assets/facility/hall-net.jpg";
import hallBaseline from "../assets/facility/hall-baseline.jpg";
import hallCourt from "../assets/facility/hall-court.jpg";

/*
 * Treści akademii, które odpowiadają na pytania przed zapisem.
 * `null` = jeszcze do uzupełnienia: na produkcji taki element się nie pokazuje,
 * a w trybie dev widać w jego miejscu ramkę „Do uzupełnienia”.
 */

/** Jak pracujemy: 3–4 konkretne punkty pod nagłówkiem sekcji Zespół. */
export const method: { title: string | null; text: string | null }[] = [
  // TODO: np. { title: "Plan rozwoju", text: "Każdy zawodnik ma plan na sezon, wspólny dla wszystkich trenerów." }
  { title: null, text: null },
  { title: null, text: null },
  { title: null, text: null },
];

/** Gdzie trenujemy: karta obiektu w sekcji Kontakt. */
export const facility: {
  name: string;
  /** Jedna linia pod nazwą, jak kategoria na karcie w Google. */
  tagline: string;
  website: string;
  /** Krótkie fakty, np. „Hala całoroczna”, „Bezpłatny parking”. */
  facts: (string | null)[];
  /** Zdjęcia obiektu (import z src/assets): pierwsze jest duże na karcie, wszystkie są w galerii. */
  photos: { src: ImageMetadata; alt: string }[];
} = {
  name: "Lotnicza Tennis Club",
  tagline: "Kryte korty z mączki ceglanej",
  website: "https://www.lotniczatennisclub.pl/",
  // Za lotniczatennisclub.pl/obiekt.
  facts: ["6 kortów: 4 w termoizolowanej hali, 2 pod balonem", "Gra przez cały rok", "Teren MOSiR przy ul. Lotniczej"],
  photos: [
    { src: hallNet, alt: "Hala Lotnicza Tennis Club: korty z mączki ceglanej pod białym dachem, siatka z logo klubu" },
    { src: hallBaseline, alt: "Kort z mączki w hali Lotnicza Tennis Club widziany z linii końcowej" },
    { src: hallCourt, alt: "Pusty kort z mączki ceglanej w hali pod balonem w Lotnicza Tennis Club" },
  ],
};

/** Najczęstsze pytania. Pytanie bez odpowiedzi nie pokazuje się na produkcji. */
export const faq: { q: string; a: string | null }[] = [
  {
    q: "Od jakiego wieku dziecko może zacząć?",
    a: "Od 4 lat. Najmłodsi zaczynają od mini tenisa: koordynacji, zabawy i pierwszych odbić na mniejszym korcie.",
  },
  // TODO: uzupełnić odpowiedzi poniżej.
  { q: "Czy trzeba mieć własną rakietę?", a: null },
  {
    q: "Czy treningi odbywają się zimą?",
    a: "Tak, przez cały rok. Trenujemy na krytych kortach z mączki ceglanej w Lotnicza Tennis Club: 4 korty są w termoizolowanej hali, 2 pod balonem.",
  },
  { q: "Co, jeśli nie mogę przyjść na trening?", a: null },
  {
    q: "Czy honorujecie kartę Multisport?",
    a: `Tak. Z kartą Multisport trening jest tańszy o ${MULTISPORT_DISCOUNT} zł — zaznacz ją w formularzu zgłoszenia.`,
  },
  {
    q: "Jak płacić za treningi?",
    // TODO: dopisać formę płatności (gotówka, przelew, BLIK?).
    a: null,
  },
  {
    q: `Czy są pakiety ${PACK_SIZE} treningów?`,
    a: `Tak, dla treningów indywidualnych i Duo. Pakiet obniża cenę jednego treningu — szczegóły w pełnym cenniku.`,
  },
];
