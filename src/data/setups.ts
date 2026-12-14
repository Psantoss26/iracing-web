/** Setups públicos de ejemplo. Cuando haya backend vendrán de la base de datos. */

export const SETUP_CLASSES = ["gt3", "proto", "formula", "touring"] as const;
export type SetupClass = (typeof SETUP_CLASSES)[number];
export type SetupKind = "race" | "qualy" | "wet";

export type PublicSetup = {
  id: string;
  class: SetupClass;
  car: string;
  track: string;
  kind: SetupKind;
  /** 0 = muy estable, 1 = muy ágil. */
  balance: number;
  values: { wing: string; frontArb: string; rearArb: string; brakeBias: string };
  lapTime: string;
  author: string;
  downloads: number;
};

export const publicSetups: PublicSetup[] = [
  {
    id: "spa-gt3-mid",
    class: "gt3",
    car: "GT3 de motor central",
    track: "Spa-Francorchamps",
    kind: "race",
    balance: 0.3,
    values: { wing: "6", frontArb: "3", rearArb: "2", brakeBias: "54,2 %" },
    lapTime: "2:17,884",
    author: "m.okafor",
    downloads: 4120,
  },
  {
    id: "monza-proto",
    class: "proto",
    car: "Prototipo de resistencia",
    track: "Monza",
    kind: "qualy",
    balance: 0.72,
    values: { wing: "2", frontArb: "4", rearArb: "4", brakeBias: "56,0 %" },
    lapTime: "1:38,215",
    author: "lucia.r",
    downloads: 2380,
  },
  {
    id: "suzuka-f4",
    class: "formula",
    car: "Monoplaza de iniciación",
    track: "Suzuka",
    kind: "race",
    balance: 0.55,
    values: { wing: "9", frontArb: "2", rearArb: "3", brakeBias: "58,5 %" },
    lapTime: "2:11,402",
    author: "kenta_s",
    downloads: 3015,
  },
  {
    id: "atlanta-gt3-front",
    class: "gt3",
    car: "GT3 de motor delantero",
    track: "Road Atlanta",
    kind: "race",
    balance: 0.45,
    values: { wing: "8", frontArb: "2", rearArb: "3", brakeBias: "53,6 %" },
    lapTime: "1:22,961",
    author: "dlaurent",
    downloads: 1870,
  },
  {
    id: "glen-touring",
    class: "touring",
    car: "Turismo de tracción delantera",
    track: "Watkins Glen",
    kind: "race",
    balance: 0.62,
    values: { wing: "—", frontArb: "1", rearArb: "5", brakeBias: "61,0 %" },
    lapTime: "2:01,337",
    author: "pjanssen",
    downloads: 960,
  },
  {
    id: "interlagos-gt3-wet",
    class: "gt3",
    car: "GT3 de motor central",
    track: "Interlagos",
    kind: "wet",
    balance: 0.15,
    values: { wing: "10", frontArb: "1", rearArb: "1", brakeBias: "55,8 %" },
    lapTime: "1:44,120",
    author: "m.okafor",
    downloads: 1290,
  },
  {
    id: "silverstone-proto",
    class: "proto",
    car: "Prototipo de resistencia",
    track: "Silverstone",
    kind: "race",
    balance: 0.4,
    values: { wing: "5", frontArb: "3", rearArb: "2", brakeBias: "55,4 %" },
    lapTime: "1:49,770",
    author: "ana.vidal",
    downloads: 1544,
  },
  {
    id: "laguna-formula",
    class: "formula",
    car: "Monoplaza de alas grandes",
    track: "Laguna Seca",
    kind: "qualy",
    balance: 0.8,
    values: { wing: "14", frontArb: "5", rearArb: "4", brakeBias: "57,2 %" },
    lapTime: "1:07,905",
    author: "t.becker",
    downloads: 2204,
  },
  {
    id: "okayama-touring",
    class: "touring",
    car: "Turismo de tracción delantera",
    track: "Okayama",
    kind: "qualy",
    balance: 0.7,
    values: { wing: "—", frontArb: "2", rearArb: "6", brakeBias: "60,4 %" },
    lapTime: "1:37,051",
    author: "kenta_s",
    downloads: 812,
  },
];
