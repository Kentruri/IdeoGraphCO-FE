import { cn } from "@/lib/utils";
import { formatProbability } from "@/lib/format";
import {
  IDEOLOGY_DISPLAY_ORDER,
  IDEOLOGY_META,
  NO_FRAME,
  type IdeologyDistribution,
} from "@/types/ideology";

interface IdeologyStripProps {
  probabilities: IdeologyDistribution;
  /** Probabilidad de «sin encuadre»: cierra la franja con un tramo sin tinta. */
  noFrame?: number;
  className?: string;
}

/** Un tramo más angosto no se ve, pero su separación sí: no se dibuja. */
const MIN_VISIBLE = 0.004;

/**
 * Franja apilada con la distribución de probabilidad de las 8 clases.
 * Los segmentos siguen IDEOLOGY_DISPLAY_ORDER (orden validado para
 * daltonismo) y van separados por un espacio de 2px de superficie.
 */
export function IdeologyStrip({
  probabilities,
  noFrame = 0,
  className,
}: IdeologyStripProps) {
  const parts = IDEOLOGY_DISPLAY_ORDER.map(
    (ideologyClass) =>
      `${IDEOLOGY_META[ideologyClass].label}: ${formatProbability(
        probabilities[ideologyClass]
      )}`
  );
  if (noFrame > 0) {
    parts.push(`${NO_FRAME.label}: ${formatProbability(noFrame)}`);
  }
  const summary = parts.join(" · ");

  return (
    <div
      role="img"
      aria-label={`Distribución ideológica: ${summary}`}
      className={cn("flex h-1.5 w-full gap-0.5", className)}
    >
      {IDEOLOGY_DISPLAY_ORDER.filter(
        (ideologyClass) => probabilities[ideologyClass] >= MIN_VISIBLE
      ).map((ideologyClass) => (
        <span
          key={ideologyClass}
          className="h-full rounded-full"
          style={{
            width: `${probabilities[ideologyClass] * 100}%`,
            backgroundColor: IDEOLOGY_META[ideologyClass].cssVar,
          }}
        />
      ))}
      {noFrame >= MIN_VISIBLE && (
        <span
          className="h-full rounded-full border border-muted-foreground/70"
          style={{ width: `${noFrame * 100}%` }}
        />
      )}
    </div>
  );
}
