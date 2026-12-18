import { NextResponse } from "next/server";

export interface SpaceNewsArticle {
  id: number;
  title: string;
  url: string;
  imageUrl: string | null;
  newsSite: string;
  summary: string;
  publishedAt: string;
}

interface RawSnapiArticle {
  id: number;
  title: string;
  url: string;
  image_url?: string | null;
  news_site?: string;
  summary?: string;
  published_at?: string;
}

/**
 * Proxy leve para a Spaceflight News API v4 (pública, gratuita, sem chave de API)
 * trazendo notícias reais de astronomia, NASA, ESA e exploração espacial.
 */
export async function GET() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 7000);

  try {
    const res = await fetch(
      "https://api.spaceflightnewsapi.net/v4/articles/?limit=6",
      {
        signal: controller.signal,
        headers: { Accept: "application/json" },
        next: { revalidate: 1800 },
      }
    );

    if (!res.ok) {
      return NextResponse.json({
        ok: false,
        source: "Spaceflight News API v4",
        articles: [] as SpaceNewsArticle[],
      });
    }

    const json = (await res.json()) as { results?: RawSnapiArticle[] };
    const articles: SpaceNewsArticle[] = (json.results ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      url: item.url,
      imageUrl: item.image_url ?? null,
      newsSite: item.news_site ?? "Spaceflight News",
      summary: item.summary ?? "",
      publishedAt: item.published_at ?? new Date().toISOString(),
    }));

    return NextResponse.json({
      ok: true,
      source: "Spaceflight News API v4",
      articles,
    });
  } catch {
    return NextResponse.json({
      ok: false,
      source: "Spaceflight News API v4",
      articles: [] as SpaceNewsArticle[],
    });
  } finally {
    clearTimeout(timeout);
  }
}
