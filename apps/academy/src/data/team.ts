import type { ImageMetadata } from "astro";
import alex from "@kapusz/brand/assets/kta/KTA-2-2.jpg";
import michal from "@kapusz/brand/assets/kta/KTA-3.jpg";
import filip from "@kapusz/brand/assets/kta/KTA-2.jpg";
import kacper from "@kapusz/brand/assets/kta/KTA-4.jpg";
import { coachingYears, yearsWord } from "@kapusz/brand/contact";

// Lata doświadczenia Michała liczone od 2016, tak samo jak na kapusz-tennis.pl.
const michalYears = coachingYears();
const michalYearsLabel = `${michalYears}+ ${yearsWord(michalYears)}`;

export interface Coach {
  name: string;
  /** Imię w bierniku, do przycisku „Poznaj …”. */
  nameAcc: string;
  role: string;
  /** Jedno zdanie: podpis w przewijanej scenie hero i zajawka w karcie trenera. */
  focus: string;
  /** Pełny opis, akapit po akapicie; otwiera się w oknie po kliknięciu w kartę trenera. */
  bio: string[];
  photo: ImageMetadata;
  photoAlt: string;
  /** Kadr portretu w karcie (object-position), gdy domyślny środek ucina głowę. */
  photoPosition?: string;
  headCoach?: boolean;
  /** Te same trzy fakty w każdej karcie (etykiety są w Team.astro). Licencja `null` = brak, wtedy wiersza nie ma. */
  facts: {
    licence: string | null;
    experience: string;
    teaches: string;
  };
  /** 2–3 krótkie etykiety pod nazwiskiem w oknie z pełnym opisem (bez nazw kategorii). */
  tags: string[];
}

// Kolejność = kolejność w scenie hero (głowy w kadrze trenerów: Alex z tyłu po lewej, Michał z przodu,
// Filip z tyłu po prawej, Kacper z tyłu na środku). W sekcji Zespół head coach idzie pierwszy.
export const coaches: [Coach, Coach, Coach, Coach] = [
  {
    name: "Alex Klötzel",
    nameAcc: "Alexa",
    role: "Trener",
    focus: "Sport 24/7, pełne zaangażowanie i zero sztywnej atmosfery.",
    bio: [
      "Alex Klötzel od dziecka jest w świecie sportu, od kilku lat pod trenerskimi skrzydłami Michała, a na co dzień to człowiek, który sportem żyje 24/7.",
      "Trening z Alexem to 100% zaangażowania, solidny progres i zero sztywnej atmosfery. Stawia na kumpelskie podejście: przyjdź na kort, wyłącz głowę od codziennych spraw, odbij kilkadziesiąt piłek i pogadaj z nim o tenisie i nie tylko. Tematów do rozmów na pewno nie zabraknie!",
    ],
    photo: alex,
    photoAlt: "Alex Klötzel, trener Kapusz Tennis Academy",
    facts: { licence: null, experience: "3+ lata", teaches: "Dorośli i dzieci" },
    tags: ["3+ lata doświadczenia", "Sport 24/7", "Kumpelskie podejście"],
  },
  {
    name: "Michał Kapusz",
    nameAcc: "Michała",
    role: "Head coach",
    focus: `Założyciel akademii. Uczy na korcie od ponad ${michalYears} lat.`,
    bio: [
      `Michał Kapusz, założyciel i licencjonowany trener Kapusz Tennis Academy. Na korcie uczy od ponad ${michalYears} lat i to od niego zaczęła się cała akademia.`,
      "Sport ma we krwi od dziecka. Zanim wziął do ręki rakietę, przez lata trenował piłkę nożną. Prowadzi treningi dorosłych i dzieci, indywidualne i grupowe.",
      "Dziś tworzy zespół trenerów, który dzieli jego podejście do tenisa.",
    ],
    photo: michal,
    photoAlt: "Michał Kapusz, head coach Kapusz Tennis Academy",
    headCoach: true,
    facts: { licence: "PZT · ITF", experience: michalYearsLabel, teaches: "Dorośli i dzieci" },
    tags: ["PZT · ITF", `${michalYearsLabel} na korcie`, "Założyciel akademii"],
  },
  {
    name: "Filip Hrycyszyn",
    nameAcc: "Filipa",
    role: "Trener",
    focus: "Instruktor PTR i ITF. Dynamika, dobra energia i indywidualne podejście.",
    bio: [
      "Filip Hrycyszyn od 13 lat ma jedną największą pasję: tenis. Od 4 lat prowadzi treningi, jest instruktorem PTR oraz ITF, a doświadczenie zdobywał zarówno w Polsce, jak i w Anglii.",
      "Lubi pracować z każdym, niezależnie od wieku czy poziomu zaawansowania. Na korcie stawia na dynamikę, pozytywną energię, dobrą atmosferę i indywidualne podejście. Największą satysfakcję daje mu obserwowanie postępów podopiecznych i zarażanie ich pasją do tenisa.",
      "Wierzy, że kluczem do dobrej gry jest przede wszystkim czerpanie z niej przyjemności, bo kiedy grasz z radością, cała reszta przychodzi naturalnie.",
    ],
    photo: filip,
    photoAlt: "Filip Hrycyszyn, trener Kapusz Tennis Academy",
    facts: { licence: "PTR · ITF", experience: "4 lata", teaches: "Dorośli i dzieci" },
    tags: ["PTR · ITF", "13 lat w tenisie", "Polska i Anglia"],
  },
  {
    name: "Kacper Kaszewski",
    nameAcc: "Kacpra",
    role: "Trener",
    focus: "Absolwent AWF we Wrocławiu, instruktor PZT i ITF Level 1.",
    bio: [
      "Kacper Kaszewski gra w tenisa od 5. roku życia. Jest absolwentem AWF we Wrocławiu, licencjonowanym instruktorem tenisa PZT i ukończył kurs instruktora ITF Level 1.",
      "Od ponad 5 lat zdobywa doświadczenie i rozwija swoją pasję do sportu.",
    ],
    photo: kacper,
    photoAlt: "Kacper Kaszewski, trener Kapusz Tennis Academy",
    facts: { licence: "PZT · ITF Level 1", experience: "5+ lat", teaches: "Dorośli i dzieci" },
    tags: ["PZT · ITF Level 1", "AWF Wrocław", "Tenis od 5. roku życia"],
  },
];
