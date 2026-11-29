/**
 * Układ neonu z intro, dopasowany do szyldu na zdjęciach tła hero (facility.jpg, facility-mobile.jpg).
 * Wygenerowane z pomiarów szyldu na zdjęciach źródłowych; po zmianie zdjęć albo ich kadru
 * trzeba zmierzyć szyld na nowo.
 *
 * - VIEW_BOXES: granice każdej części logo w układzie logo-paths.ts,
 * - SIGN_LAYOUTS: położenie części w % prostokąta szyldu [left, top, width, height],
 * - SIGN_ANCHORS: prostokąt szyldu w % kadru tła (.plate) [left, top, width, height].
 */
export type NeonPartId =
  "stem" | "stroke" | "ball" | "sub" | "lineL" | "lineR" | "l0" | "l1" | "l2" | "l3" | "l4" | "l5";

export const VIEW_BOXES: Record<NeonPartId, string> = {
  stem: "683 25 697 724",
  stroke: "786 23 620 424",
  ball: "1244 251 242 245",
  sub: "345 1242 1412 71",
  lineL: "22 1273 253 10",
  lineR: "1826 1273 254 10",
  l0: "213 894 215 227",
  l1: "505 891 245 230",
  l2: "848 894 177 226",
  l3: "1139 894 200 230",
  l4: "1452 890 173 234",
  l5: "1719 894 186 226",
};

export interface SignLayout {
  /** Szerokość do wysokości prostokąta szyldu. */
  aspect: number;
  parts: Record<NeonPartId, [number, number, number, number]>;
}

export const SIGN_LAYOUTS: Record<"desktop" | "mobile", SignLayout> = {
  desktop: {
    aspect: 2.378,
    parts: {
      stem: [38.798, 0.142, 20.87, 51.551],
      stroke: [41.882, 0, 18.564, 30.19],
      ball: [55.595, 16.234, 7.246, 17.445],
      l0: [20.219, 66.345, 6.557, 16.464],
      l1: [30.055, 65.427, 8.197, 18.299],
      l2: [42.623, 65.451, 6.011, 18.251],
      l3: [53.005, 65.61, 6.557, 17.933],
      l4: [64.183, 64.831, 6.06, 19.492],
      l5: [73.77, 65.103, 6.557, 18.947],
      sub: [21.858, 93.335, 55.738, 6.665],
      lineL: [0, 96.198, 18.579, 0.939],
      lineR: [81.421, 96.198, 18.579, 0.939],
    },
  },
  mobile: {
    aspect: 2.5156,
    parts: {
      stem: [39.597, 0.143, 19.807, 51.756],
      stroke: [42.524, 0, 17.618, 30.31],
      ball: [55.539, 16.299, 6.877, 17.514],
      l0: [22.148, 66.045, 6.04, 16.043],
      l1: [32.215, 66.986, 6.711, 15.85],
      l2: [43.082, 65.625, 5.782, 18.572],
      l3: [52.495, 65.625, 6.42, 18.572],
      l4: [63.13, 63.937, 5.954, 20.26],
      l5: [72.483, 64.835, 6.04, 18.463],
      sub: [27.517, 93.718, 49.664, 6.282],
      lineL: [0, 96.416, 19.463, 0.885],
      lineR: [81.208, 96.416, 18.792, 0.885],
    },
  },
};

export const SIGN_ANCHORS: Record<"desktop" | "mobile", [number, number, number, number]> = {
  desktop: [44.1567, 11.5951, 12.1514, 8.178],
  mobile: [42.0829, 11.8763, 15.8342, 4.2858],
};
