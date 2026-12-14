/** Setups públicos de ejemplo. Cuando haya backend vendrán de la base de datos. */

export const SETUP_CLASSES = ["gt3", "proto", "formula", "touring"] as const;
export type SetupClass = (typeof SETUP_CLASSES)[number];
export type SetupKind = "race" | "qualy" | "wet";
export type Weather = "sun" | "clouds" | "rain";
export type Rubber = "low" | "medium" | "high";
export type TimeOfDay = "morning" | "afternoon" | "evening" | "night";

/** Foto del coche con licencia libre de Wikimedia Commons. Todas están recortadas a 16:9 y 1280×720. */
export type CarPhoto = { src: string; author: string; license: string; source: string };

export type PublicSetup = {
  id: string;
  class: SetupClass;
  /** Nombre exacto del coche en iRacing. */
  car: string;
  track: string;
  layout: string;
  kind: SetupKind;
  lapTime: string;
  conditions: { trackTemp: number; airTemp: number; weather: Weather; rubber: Rubber; time: TimeOfDay };
  photo: CarPhoto;
  author: string;
  downloads: number;
};

const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;

export const publicSetups: PublicSetup[] = [
  {
    id: "spa-911-gt3-r",
    class: "gt3",
    car: "Porsche 911 GT3 R (992)",
    track: "Spa-Francorchamps",
    layout: "Grand Prix",
    kind: "race",
    lapTime: "2:17,884",
    conditions: { trackTemp: 31, airTemp: 22, weather: "clouds", rubber: "high", time: "afternoon" },
    photo: {
      src: "/cars/porsche-911-gt3-r-992.webp",
      author: "Chaos12041",
      license: "CC BY-SA 4.0",
      source: commons("Porsche_rutronik.jpg"),
    },
    author: "m.okafor",
    downloads: 4120,
  },
  {
    id: "monza-963",
    class: "proto",
    car: "Porsche 963 GTP",
    track: "Monza",
    layout: "Grand Prix",
    kind: "qualy",
    lapTime: "1:38,215",
    conditions: { trackTemp: 38, airTemp: 27, weather: "sun", rubber: "medium", time: "afternoon" },
    photo: {
      src: "/cars/porsche-963-gtp.webp",
      author: "MarcelX42",
      license: "CC BY-SA 4.0",
      source: commons("2023_6_Hours_of_Spa-Francorchamps_Porsche_Penske_Motorsport_Porsche_963_No.6_(DSC06987).jpg"),
    },
    author: "lucia.r",
    downloads: 2380,
  },
  {
    id: "suzuka-f4",
    class: "formula",
    car: "FIA F4",
    track: "Suzuka",
    layout: "Grand Prix",
    kind: "race",
    lapTime: "2:13,402",
    conditions: { trackTemp: 26, airTemp: 19, weather: "clouds", rubber: "medium", time: "morning" },
    photo: {
      src: "/cars/fia-f4.webp",
      author: "Darrell Martin",
      license: "CC0",
      source: commons("Deagen_Fairclough_-_Team_JHR_Developments_(53080515080).jpg"),
    },
    author: "kenta_s",
    downloads: 3015,
  },
  {
    id: "atlanta-m4-gt3",
    class: "gt3",
    car: "BMW M4 GT3",
    track: "Road Atlanta",
    layout: "Full Course",
    kind: "race",
    lapTime: "1:22,961",
    conditions: { trackTemp: 44, airTemp: 30, weather: "sun", rubber: "high", time: "afternoon" },
    photo: {
      src: "/cars/bmw-m4-gt3.webp",
      author: "Calreyn88",
      license: "CC BY-SA 4.0",
      source: commons("2022_BMW_M4_GT3_(19047).jpg"),
    },
    author: "dlaurent",
    downloads: 1870,
  },
  {
    id: "glen-elantra",
    class: "touring",
    car: "Hyundai Elantra N TCR",
    track: "Watkins Glen",
    layout: "Boot",
    kind: "race",
    lapTime: "2:01,337",
    conditions: { trackTemp: 29, airTemp: 21, weather: "sun", rubber: "medium", time: "evening" },
    photo: {
      src: "/cars/hyundai-elantra-n-tcr.webp",
      author: "Calreyn88",
      license: "CC0",
      source: commons("2023_Hyundai_Elantra_N_TCR.jpg"),
    },
    author: "pjanssen",
    downloads: 960,
  },
  {
    id: "interlagos-296-wet",
    class: "gt3",
    car: "Ferrari 296 GT3",
    track: "Interlagos",
    layout: "Grand Prix",
    kind: "wet",
    lapTime: "1:44,120",
    conditions: { trackTemp: 18, airTemp: 16, weather: "rain", rubber: "low", time: "afternoon" },
    photo: {
      src: "/cars/ferrari-296-gt3.webp",
      author: "Road Atlanta Turn 5",
      license: "CC BY-SA 4.0",
      source: commons("2025_6_Hours_of_Imola_AF_Corse_Ferrari_296_No.21_-_Heriau,_Mann,_Rovera.jpg"),
    },
    author: "m.okafor",
    downloads: 1290,
  },
  {
    id: "silverstone-cadillac",
    class: "proto",
    car: "Cadillac V-Series.R GTP",
    track: "Silverstone",
    layout: "Grand Prix",
    kind: "race",
    lapTime: "1:49,770",
    conditions: { trackTemp: 23, airTemp: 17, weather: "clouds", rubber: "high", time: "night" },
    photo: {
      src: "/cars/cadillac-v-series-r-gtp.webp",
      author: "MarcelX42",
      license: "CC BY-SA 4.0",
      source: commons("2023_6_Hours_of_Spa-Francorchamps_Cadillac_Racing_Cadillac_V-Series.R_No.3_(DSC07010).jpg"),
    },
    author: "ana.vidal",
    downloads: 1544,
  },
  {
    id: "laguna-ir18",
    class: "formula",
    car: "Dallara IR18",
    track: "Laguna Seca",
    layout: "Full Course",
    kind: "qualy",
    lapTime: "1:06,905",
    conditions: { trackTemp: 35, airTemp: 24, weather: "sun", rubber: "medium", time: "morning" },
    photo: {
      src: "/cars/dallara-ir18.webp",
      author: "Steve from Austin, TX, USA",
      license: "CC BY-SA 2.0",
      source: commons("2019_Indy_car_classic-19_(32520094397).jpg"),
    },
    author: "t.becker",
    downloads: 2204,
  },
  {
    id: "okayama-civic",
    class: "touring",
    car: "Honda Civic Type R TCR",
    track: "Okayama",
    layout: "Full Course",
    kind: "qualy",
    lapTime: "1:37,051",
    conditions: { trackTemp: 33, airTemp: 25, weather: "sun", rubber: "low", time: "morning" },
    photo: {
      src: "/cars/honda-civic-type-r-tcr.webp",
      author: "Poppo154",
      license: "CC BY-SA 4.0",
      source: commons("Stefano_Comini_TCR_Honda_Civic.jpg"),
    },
    author: "kenta_s",
    downloads: 812,
  },
];
