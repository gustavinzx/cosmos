import { getEncyclopediaEntryBySlug } from "../encyclopedia/index.ts";
import { getUniverseObjectBySlug } from "../universe/index.ts";

export interface PanelBreadcrumb {
  label: string;
  href: string;
}

export interface PanelRouteMeta {
  title: string;
  breadcrumbs: PanelBreadcrumb[];
}

const STATIC_PANEL_ROUTES: Record<string, PanelRouteMeta> = {
  "/hoje": {
    title: "Hoje no Espaço",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Hoje no Espaço", href: "/hoje" },
    ],
  },
  "/universo": {
    title: "Universo e Enciclopédia",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Universo", href: "/universo" },
    ],
  },
  "/mapa-universo": {
    title: "Mapa Galáctico 2D",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Mapa Galáctico 2D", href: "/mapa-universo" },
    ],
  },
  "/universo/missoes": {
    title: "Missões em 3D",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Universo", href: "/universo" },
      { label: "Missões em 3D", href: "/universo/missoes" },
    ],
  },
  "/universo/zoom": {
    title: "Zoom Profundo Hubble & Webb",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Universo", href: "/universo" },
      { label: "Zoom Profundo", href: "/universo/zoom" },
    ],
  },
  "/universo/calendario": {
    title: "Calendário do Céu",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Universo", href: "/universo" },
      { label: "Calendário do Céu", href: "/universo/calendario" },
    ],
  },
  "/universo/comparador": {
    title: "Comparador de Tamanhos",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Universo", href: "/universo" },
      { label: "Comparador", href: "/universo/comparador" },
    ],
  },
  "/universo/galaxias": {
    title: "Galáxias",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Universo", href: "/universo" },
      { label: "Galáxias", href: "/universo/galaxias" },
    ],
  },
  "/universo/vizinhanca": {
    title: "Vizinhança Estelar",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Universo", href: "/universo" },
      { label: "Vizinhança Estelar", href: "/universo/vizinhanca" },
    ],
  },
  "/exoplanetas": {
    title: "Exoplanetas",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Exoplanetas", href: "/exoplanetas" },
    ],
  },
  "/meu-ceu": {
    title: "Meu Céu Agora",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Meu Céu Agora", href: "/meu-ceu" },
    ],
  },
  "/academia": {
    title: "Academia Cosmos",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Academia", href: "/academia" },
    ],
  },
  "/cultura": {
    title: "Cultura & Enigmas",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Cultura & Enigmas", href: "/cultura" },
    ],
  },
  "/foguete": {
    title: "Construa seu Foguete",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Foguete", href: "/foguete" },
    ],
  },
  "/expedicoes": {
    title: "Expedições Espaciais",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Expedições", href: "/expedicoes" },
    ],
  },
  "/quiz": {
    title: "Quiz Espacial 3D",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Quiz 3D", href: "/quiz" },
    ],
  },
  "/brasil-no-espaco": {
    title: "Brasil no Espaço",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Brasil no Espaço", href: "/brasil-no-espaco" },
    ],
  },
  "/sobre": {
    title: "Sobre o Cosmos",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Sobre", href: "/sobre" },
    ],
  },
};

function formatSlugFallback(slug: string): string {
  return decodeURIComponent(slug)
    .split("-")
    .filter(Boolean)
    .map((part) => {
      if (/^[a-z0-9]{1,3}$/i.test(part) && /\d/.test(part)) {
        return part.toUpperCase();
      }
      return part.charAt(0).toUpperCase() + part.slice(1);
    })
    .join(" ");
}

/**
 * Resolve título acessível e trilha de migalhas para qualquer rota aberta
 * no painel sobreposto da Nave (`@panel`).
 */
export function buildPanelBreadcrumbs(rawPathname: string): PanelRouteMeta {
  const pathname =
    rawPathname.replace(/[?#].*$/, "").replace(/\/+$/, "") || "/";
  const exact = STATIC_PANEL_ROUTES[pathname];
  if (exact) return exact;

  if (pathname.startsWith("/universo/enciclopedia/")) {
    const slug = pathname.slice("/universo/enciclopedia/".length);
    const entry = getEncyclopediaEntryBySlug(slug);
    const title = entry?.titlePt ?? formatSlugFallback(slug);
    return {
      title,
      breadcrumbs: [
        { label: "Nave", href: "/" },
        { label: "Universo", href: "/universo" },
        { label: title, href: pathname },
      ],
    };
  }

  if (pathname.startsWith("/universo/galaxias/")) {
    const slug = pathname.slice("/universo/galaxias/".length);
    const galaxy = getUniverseObjectBySlug(slug);
    const title = galaxy?.namePt ?? formatSlugFallback(slug);
    return {
      title,
      breadcrumbs: [
        { label: "Nave", href: "/" },
        { label: "Universo", href: "/universo" },
        { label: "Galáxias", href: "/universo/galaxias" },
        { label: title, href: pathname },
      ],
    };
  }

  if (pathname.startsWith("/universo/")) {
    const slug = pathname.slice("/universo/".length);
    const obj = getUniverseObjectBySlug(slug);
    const title = obj?.namePt ?? formatSlugFallback(slug);
    return {
      title,
      breadcrumbs: [
        { label: "Nave", href: "/" },
        { label: "Universo", href: "/universo" },
        { label: title, href: pathname },
      ],
    };
  }

  if (pathname.startsWith("/exoplanetas/")) {
    const slug = pathname.slice("/exoplanetas/".length);
    const title = formatSlugFallback(slug);
    return {
      title,
      breadcrumbs: [
        { label: "Nave", href: "/" },
        { label: "Exoplanetas", href: "/exoplanetas" },
        { label: title, href: pathname },
      ],
    };
  }

  return {
    title: "Painel da Nave",
    breadcrumbs: [
      { label: "Nave", href: "/" },
      { label: "Painel", href: pathname },
    ],
  };
}
