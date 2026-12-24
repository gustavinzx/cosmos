export type SkyCalendarCategory = "eclipse" | "meteoro" | "estacao";

export interface SkyCalendarEvent {
  id: string;
  dateIso: string;
  titlePt: string;
  category: SkyCalendarCategory;
  visibilityPt: string;
  descriptionPt: string;
  source: {
    name: string;
    url: string;
  };
}

const NASA_ECLIPSE = {
  name: "NASA Eclipse Web Site",
  url: "https://eclipse.gsfc.nasa.gov/",
};

const IMO_METEORS = {
  name: "International Meteor Organization (IMO)",
  url: "https://www.imo.net/",
};

const USNO_SEASONS = {
  name: "U.S. Naval Observatory (Seasons)",
  url: "https://aa.usno.navy.mil/data/Earth_Seasons",
};

export const SKY_CALENDAR_EVENTS_2026_2027: readonly SkyCalendarEvent[] = [
  {
    id: "eq-mar-2026",
    dateIso: "2026-03-20",
    titlePt: "Equinócio de Outono (Hemisfério Sul)",
    category: "estacao",
    visibilityPt: "Global",
    descriptionPt:
      "Sol cruza o equador celeste rumo ao norte; dia e noite têm duração quase igual em todo o planeta.",
    source: USNO_SEASONS,
  },
  {
    id: "lira-2026",
    dateIso: "2026-04-22",
    titlePt: "Pico da chuva de meteoros Líridas",
    category: "meteoro",
    visibilityPt: "Melhor após a meia-noite",
    descriptionPt:
      "Detritos do cometa C/1861 G1 Thatcher; taxa média de ~18 meteoros/h em céu escuro.",
    source: IMO_METEORS,
  },
  {
    id: "eta-aquaridas-2026",
    dateIso: "2026-05-06",
    titlePt: "Pico das Eta Aquáridas",
    category: "meteoro",
    visibilityPt: "Favorece o Hemisfério Sul",
    descriptionPt:
      "Uma das melhores chuvas para o Brasil, originada de poeira do famoso cometa Halley.",
    source: IMO_METEORS,
  },
  {
    id: "solst-jun-2026",
    dateIso: "2026-06-21",
    titlePt: "Solstício de Inverno (Hemisfério Sul)",
    category: "estacao",
    visibilityPt: "Global",
    descriptionPt:
      "Noite mais longa do ano ao sul do Equador; início do inverno astronômico no Brasil.",
    source: USNO_SEASONS,
  },
  {
    id: "eclipse-solar-ago-2026",
    dateIso: "2026-08-12",
    titlePt: "Eclipse Solar Total",
    category: "eclipse",
    visibilityPt: "Groenlândia, Islândia e Espanha",
    descriptionPt:
      "Faixa de totalidade cruza o Atlântico Norte e a Península Ibérica (não visível no Brasil).",
    source: NASA_ECLIPSE,
  },
  {
    id: "perseidas-2026",
    dateIso: "2026-08-12",
    titlePt: "Pico da chuva de meteoros Perseidas",
    category: "meteoro",
    visibilityPt: "Norte e Nordeste do Brasil (radiante baixo)",
    descriptionPt:
      "Detritos do cometa 109P/Swift-Tuttle, tradicionalmente com alta taxa de meteoros brilhantes.",
    source: IMO_METEORS,
  },
  {
    id: "eclipse-lunar-ago-2026",
    dateIso: "2026-08-28",
    titlePt: "Eclipse Lunar Parcial",
    category: "eclipse",
    visibilityPt: "Américas (inclui Brasil), Europa e África",
    descriptionPt:
      "Eclipse parcial profundo com grande fração do disco lunar mergulhada na umbra terrestre.",
    source: NASA_ECLIPSE,
  },
  {
    id: "orionidas-2026",
    dateIso: "2026-10-21",
    titlePt: "Pico da chuva de meteoros Oriônidas",
    category: "meteoro",
    visibilityPt: "Todo o Brasil após 01h",
    descriptionPt:
      "Segunda passagem anual da Terra pela trilha de detritos deixada pelo cometa Halley.",
    source: IMO_METEORS,
  },
  {
    id: "geminidas-2026",
    dateIso: "2026-12-14",
    titlePt: "Pico da chuva de meteoros Gemínidas",
    category: "meteoro",
    visibilityPt: "Todo o Brasil",
    descriptionPt:
      "Considerada a chuva anual mais intensa (~120 meteoros/h em condições ideais), oriunda do asteroide 3200 Phaethon.",
    source: IMO_METEORS,
  },
  {
    id: "solst-dez-2026",
    dateIso: "2026-12-21",
    titlePt: "Solstício de Verão (Hemisfério Sul)",
    category: "estacao",
    visibilityPt: "Global",
    descriptionPt:
      "Dia mais longo do ano no Brasil; o Sol atinge sua declinação mais ao sul (-23,44°).",
    source: USNO_SEASONS,
  },
  {
    id: "quadrantidas-2027",
    dateIso: "2027-01-03",
    titlePt: "Pico das Quadrântidas",
    category: "meteoro",
    visibilityPt: "Favorece latitudes norte/equatoriais",
    descriptionPt:
      "Janela de pico estreita (~6 horas) ligada ao objeto rochoso 2003 EH1.",
    source: IMO_METEORS,
  },
  {
    id: "eclipse-solar-fev-2027",
    dateIso: "2027-02-06",
    titlePt: "Eclipse Solar Anular",
    category: "eclipse",
    visibilityPt: "Sul da América do Sul e África Ocidental",
    descriptionPt:
      "Anularidade sobre Chile e Argentina; eclipse parcial visível em parte do Brasil.",
    source: NASA_ECLIPSE,
  },
  {
    id: "eclipse-solar-ago-2027",
    dateIso: "2027-08-02",
    titlePt: "Eclipse Solar Total (longa duração)",
    category: "eclipse",
    visibilityPt: "Norte da África, Oriente Médio e sul da Europa",
    descriptionPt:
      "Um dos eclipses totais mais longos do século XXI (~6 min 23 s de totalidade perto de Luxor).",
    source: NASA_ECLIPSE,
  },
];
