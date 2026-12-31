import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ArticleDetailPage } from "@/components/pages/ArticleDetailPage";
import { API_URL } from "@/lib/api-url";
import type { StoryDetailDTO } from "@/types/article";

interface PageProps {
  params: Promise<{ slug: string }>;
}

/** Si la API tarda más, la página sale con el título genérico. */
const METADATA_TIMEOUT_MS = 4000;

async function fetchStory(
  slug: string
): Promise<StoryDetailDTO | "not-found" | null> {
  try {
    const response = await fetch(
      `${API_URL}/stories/${encodeURIComponent(slug)}`,
      {
        next: { revalidate: 3600 },
        signal: AbortSignal.timeout(METADATA_TIMEOUT_MS),
      }
    );
    if (response.status === 404) return "not-found";
    return response.ok ? ((await response.json()) as StoryDetailDTO) : null;
  } catch {
    return null;
  }
}

/**
 * Título y descripción de la noticia para la pestaña, el historial, los
 * buscadores y la vista previa al compartir el enlace. Si la API falla, la
 * página se muestra igual: el contenido lo pide el navegador aparte.
 */
export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const story = await fetchStory(slug);
  if (story === "not-found") notFound();
  if (!story) return { title: "Noticia" };

  const description = story.subtitle ?? story.sources[0]?.snippet;
  return {
    title: story.title,
    description,
    openGraph: {
      type: "article",
      locale: "es_CO",
      title: story.title,
      description,
      publishedTime: story.published_at,
    },
  };
}

export default async function ArticleDetailRoute({ params }: PageProps) {
  const { slug } = await params;
  return <ArticleDetailPage slug={slug} />;
}
