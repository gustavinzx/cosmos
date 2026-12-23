export type RadioStationId =
  "orbital-ambient" | "saturn-plasma" | "vela-pulsar" | "perseus-black-hole";

export interface RadioStation {
  id: RadioStationId;
  titlePt: string;
  frequencyLabel: string;
  descriptionPt: string;
  disclosurePt: string;
  source: {
    name: string;
    url: string;
  };
}

export const COSMOS_RADIO_STATIONS: readonly RadioStation[] = [
  {
    id: "orbital-ambient",
    titlePt: "Trilha Orbital Cosmos",
    frequencyLabel: "CH-01 · 146,8 Hz",
    descriptionPt:
      "Acordes espaciais suaves gerados por osciladores senoidais e triangulares.",
    disclosurePt: "Trilha procedural original (Web Audio)",
    source: {
      name: "Cosmos Sound Engine",
      url: "https://science.nasa.gov/",
    },
  },
  {
    id: "saturn-plasma",
    titlePt: "Ondas de Plasma de Saturno",
    frequencyLabel: "CH-02 · CASSINI",
    descriptionPt:
      "Varredura filtrada inspirada na conversão em áudio de emissões de rádio da magnetosfera de Saturno.",
    disclosurePt: "Síntese educativa inspirada em dados Voyager/Cassini",
    source: {
      name: "NASA — Saturn Radio Emissions",
      url: "https://science.nasa.gov/mission/cassini/",
    },
  },
  {
    id: "vela-pulsar",
    titlePt: "Pulsar de Vela (11,2 Hz)",
    frequencyLabel: "CH-03 · 11,2 rotações/s",
    descriptionPt:
      "Pulsação rítmica na cadência real de rotação da estrela de nêutrons Vela (PSR B0833-45).",
    disclosurePt: "Síntese educativa Web Audio (cadência real)",
    source: {
      name: "NASA Chandra — Sonification Archive",
      url: "https://chandra.si.edu/sound/",
    },
  },
  {
    id: "perseus-black-hole",
    titlePt: "Ondas de Pressão de Perseu",
    frequencyLabel: "CH-04 · 53 Hz (sub-harmônico)",
    descriptionPt:
      "Ressonância grave inspirada na sonificação das ondas de pressão no gás quente do Aglomerado de Perseu.",
    disclosurePt: "Síntese educativa inspirada no Chandra X-ray",
    source: {
      name: "NASA Chandra — Perseus Cluster Sonification",
      url: "https://chandra.si.edu/sound/",
    },
  },
];
