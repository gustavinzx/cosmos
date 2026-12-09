import type { SourceRef } from "./schema.ts";

export const SOURCES = {
  nasaPlanetaryFactSheet: {
    name: "NASA NSSDC Planetary Fact Sheet",
    url: "https://nssdc.gsfc.nasa.gov/planetary/factsheet/",
  },
  jplPlanetsPhys: {
    name: "NASA/JPL Solar System Dynamics — Planetary Physical Parameters",
    url: "https://ssd.jpl.nasa.gov/planets/phys_par.html",
  },
  jplSatsPhys: {
    name: "NASA/JPL Solar System Dynamics — Planetary Satellite Physical Parameters",
    url: "https://ssd.jpl.nasa.gov/sats/phys_par/",
  },
  sun: {
    name: "NASA Science — Sun Facts",
    url: "https://science.nasa.gov/sun/facts/",
  },
  mercury: {
    name: "NASA Science — Mercury Facts",
    url: "https://science.nasa.gov/mercury/facts/",
  },
  venus: {
    name: "NASA Science — Venus Facts",
    url: "https://science.nasa.gov/venus/facts/",
  },
  earth: {
    name: "NASA Science — Earth Facts",
    url: "https://science.nasa.gov/earth/facts/",
  },
  mars: {
    name: "NASA Science — Mars Facts",
    url: "https://science.nasa.gov/mars/facts/",
  },
  jupiter: {
    name: "NASA Science — Jupiter Facts",
    url: "https://science.nasa.gov/jupiter/facts/",
  },
  saturn: {
    name: "NASA Science — Saturn Facts",
    url: "https://science.nasa.gov/saturn/facts/",
  },
  uranus: {
    name: "NASA Science — Uranus Facts",
    url: "https://science.nasa.gov/uranus/facts/",
  },
  neptune: {
    name: "NASA Science — Neptune Facts",
    url: "https://science.nasa.gov/neptune/facts/",
  },
  moon: {
    name: "NASA Science — Moon Facts",
    url: "https://science.nasa.gov/moon/facts/",
  },
  phobos: {
    name: "NASA Science — Phobos",
    url: "https://science.nasa.gov/mars/moons/phobos/",
  },
  deimos: {
    name: "NASA Science — Deimos",
    url: "https://science.nasa.gov/mars/moons/deimos/",
  },
  io: {
    name: "NASA Science — Io",
    url: "https://science.nasa.gov/jupiter/jupiter-moons/io/",
  },
  europa: {
    name: "NASA Science — Europa",
    url: "https://science.nasa.gov/jupiter/jupiter-moons/europa/",
  },
  ganymede: {
    name: "NASA Science — Ganymede",
    url: "https://science.nasa.gov/jupiter/jupiter-moons/ganymede/",
  },
  callisto: {
    name: "NASA Science — Callisto",
    url: "https://science.nasa.gov/jupiter/jupiter-moons/callisto/",
  },
  titan: {
    name: "NASA Science — Titan",
    url: "https://science.nasa.gov/saturn/moons/titan/",
  },
  enceladus: {
    name: "NASA Science — Enceladus",
    url: "https://science.nasa.gov/saturn/moons/enceladus/",
  },
  triton: {
    name: "NASA Science — Triton",
    url: "https://science.nasa.gov/neptune/neptune-moons/triton/",
  },
  ceres: {
    name: "NASA Science — Ceres",
    url: "https://science.nasa.gov/dwarf-planets/ceres/",
  },
  pluto: {
    name: "NASA Science — Pluto",
    url: "https://science.nasa.gov/dwarf-planets/pluto/",
  },
  eris: {
    name: "NASA Science — Eris",
    url: "https://science.nasa.gov/dwarf-planets/eris/",
  },
  haumea: {
    name: "NASA Science — Haumea",
    url: "https://science.nasa.gov/dwarf-planets/haumea/",
  },
  makemake: {
    name: "NASA Science — Makemake",
    url: "https://science.nasa.gov/dwarf-planets/makemake/",
  },
  asteroidBelt: {
    name: "NASA Science — Asteroids",
    url: "https://science.nasa.gov/solar-system/asteroids/",
  },
  kuiperBelt: {
    name: "NASA Science — Kuiper Belt",
    url: "https://science.nasa.gov/solar-system/kuiper-belt/",
  },
  oortCloud: {
    name: "NASA Science — Oort Cloud",
    url: "https://science.nasa.gov/solar-system/oort-cloud/",
  },
  galaxiesOverview: {
    name: "NASA Science — Galaxies",
    url: "https://science.nasa.gov/universe/galaxies/",
  },
  milkyWay: {
    name: "NASA Science — The Milky Way Galaxy",
    url: "https://science.nasa.gov/resource/the-milky-way-galaxy/",
  },
  messier31: {
    name: "NASA Hubble — Messier 31 (Andromeda)",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-31/",
  },
  messier33: {
    name: "NASA Hubble — Messier 33 (Triangulum)",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-33/",
  },
  messier81: {
    name: "NASA Hubble — Messier 81",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-81/",
  },
  messier51: {
    name: "NASA Hubble — Messier 51 (Whirlpool)",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-51/",
  },
  messier101: {
    name: "NASA Hubble — Messier 101 (Pinwheel)",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-101/",
  },
  messier104: {
    name: "NASA Hubble — Messier 104 (Sombrero)",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-104/",
  },
  messier87: {
    name: "NASA Hubble — Messier 87",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/messier-87/",
  },
  centaurusA: {
    name: "NASA Hubble — Caldwell 77 (Centaurus A)",
    url: "https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-77/",
  },
  ngc1300: {
    name: "ESA/Hubble — Barred Spiral Galaxy NGC 1300",
    url: "https://esahubble.org/images/opo0501a/",
  },
  chandraM51Planet: {
    name: "NASA Chandra X-ray Observatory — M51-ULS-1b Candidate (2021)",
    url: "https://chandra.harvard.edu/press/21_releases/press_102521.html",
  },
  missionGalileo: {
    name: "NASA Science — Galileo Mission",
    url: "https://science.nasa.gov/mission/galileo/",
  },
  missionSpitzer: {
    name: "NASA Science — Spitzer Space Telescope",
    url: "https://science.nasa.gov/mission/spitzer/",
  },
  missionParker: {
    name: "NASA Science — Parker Solar Probe",
    url: "https://science.nasa.gov/mission/parker-solar-probe/",
  },
  missionApollo11: {
    name: "NASA — Apollo 11 Mission",
    url: "https://www.nasa.gov/mission/apollo-11/",
  },
  missionChandra: {
    name: "NASA Science — Chandra X-ray Observatory",
    url: "https://science.nasa.gov/mission/chandra/",
  },
  missionPerseverance: {
    name: "NASA Science — Mars 2020 Perseverance & Ingenuity",
    url: "https://science.nasa.gov/mission/mars-2020-perseverance/",
  },
  missionPioneer10: {
    name: "NASA Science — Pioneer 10",
    url: "https://science.nasa.gov/mission/pioneer-10/",
  },
  nasaMediaGuidelines: {
    name: "NASA — Media Usage Guidelines",
    url: "https://www.nasa.gov/nasa-brand-center/images-and-media/",
  },
} as const satisfies Record<string, SourceRef>;

export const MEDIA_LICENSES = {
  nasaPublicDomain:
    "Domínio público — NASA Media Usage Guidelines (uso educacional com atribuição)",
  solarSystemScopeCcBy4:
    "CC BY 4.0 (Creative Commons Attribution 4.0 International) — Solar System Scope",
} as const;
