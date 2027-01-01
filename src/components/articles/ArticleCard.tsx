import Link from "next/link";

import { NewsImage } from "@/components/articles/NewsImage";
import { IdeologyBadge } from "@/components/ideology/IdeologyBadge";
import { IdeologyStrip } from "@/components/ideology/IdeologyStrip";
import { formatPublishedAt } from "@/lib/format";
import type { Article } from "@/types/article";

interface ArticleCardProps {
  article: Article;
}

/**
 * Tile "recorte de prensa": sin caja ni sombra; la cinta de medición corona
 * el recorte y la foto vive en escala de grises hasta el hover (la tinta de
 * color pertenece a la medición, no a la foto). El enlace está en el titular
 * y su `::after` cubre toda la pieza: se puede pulsar en cualquier punto y un
 * lector de pantalla también lee el medio, la fecha y la clase.
 */
export function ArticleCard({ article }: ArticleCardProps) {
  const placeholder = (
    <div className="flex h-full items-center justify-center px-4 text-center font-display text-xl font-bold uppercase tracking-tight text-muted-foreground/50">
      {article.source.name}
    </div>
  );

  return (
    <article className="group relative flex h-full flex-col has-[a:focus-visible]:ring-2 has-[a:focus-visible]:ring-ring has-[a:focus-visible]:ring-offset-4 has-[a:focus-visible]:ring-offset-background motion-safe:transition-[transform,box-shadow] motion-safe:duration-200 motion-safe:ease-out-expo motion-safe:hover:shadow-lg motion-safe:hover:shadow-foreground/15 motion-safe:hover:[transform:perspective(900px)_rotateX(1.6deg)_translateY(-5px)]">
      <IdeologyStrip
        probabilities={article.ideology.probabilities}
        noFrame={article.ideology.noFrame?.probability}
        className="origin-top motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out-expo motion-safe:group-hover:scale-y-150"
      />

      <div className="relative mt-3 aspect-video w-full overflow-hidden bg-muted">
        {article.imageUrl ? (
          <NewsImage
            src={article.imageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover grayscale motion-safe:transition-[filter] motion-safe:duration-250 motion-safe:ease-out-expo group-hover:grayscale-0 dark:opacity-90"
            fallback={placeholder}
          />
        ) : (
          placeholder
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2.5 pt-4">
        <p className="font-mono text-xs text-muted-foreground">
          {article.source.name} ·{" "}
          <time dateTime={article.publishedAt}>
            {formatPublishedAt(article.publishedAt)}
          </time>
          {article.hasSynthesized && (
            <span className="text-foreground">
              {" "}
              · triangulada, {article.sourcesCount} medios
            </span>
          )}
        </p>

        <h2 className="font-display text-lg font-bold leading-snug tracking-tight">
          <Link
            href={`/noticia/${article.slug}`}
            className="outline-none after:absolute after:inset-0"
          >
            {article.title}
          </Link>
        </h2>

        {article.subtitle && (
          <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">
            {article.subtitle}
          </p>
        )}

        <div className="mt-auto pt-3">
          <IdeologyBadge
            ideologyClass={article.ideology.predicted}
            noFrame={article.ideology.noFrame?.predicted}
            confidence={article.ideology.confidence}
          />
        </div>
      </div>
    </article>
  );
}
