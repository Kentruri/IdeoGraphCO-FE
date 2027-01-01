import { formatProbability } from "@/lib/format";
import { cn } from "@/lib/utils";
import {
  IDEOLOGY_CLASSES,
  IDEOLOGY_META,
  NO_FRAME,
  type IdeologyClass,
  type IdeologyDistribution as Distribution,
  type NoFrame,
  type Prediction,
} from "@/types/ideology";

interface IdeologyDistributionProps {
  probabilities: Distribution;
  /** Clase predicha (se resalta en la lista). */
  predicted: IdeologyClass;
  /** Novena salida: una fila más, sin color porque no es una clase. */
  noFrame?: NoFrame | null;
  className?: string;
}

interface Row {
  key: Prediction;
  label: string;
  /** null: la fila va sin tinta, solo el contorno. */
  color: string | null;
  probability: number;
  isPredicted: boolean;
}

/**
 * Lista de barras con la distribución softmax completa, ordenada de mayor
 * a menor probabilidad. Cada fila lleva etiqueta y valor visibles, de modo
 * que la lectura nunca depende únicamente del color. Las barras animan
 * `transform: scaleX` (no `width`) y solo bajo `motion-safe`.
 */
export function IdeologyDistribution({
  probabilities,
  predicted,
  noFrame,
  className,
}: IdeologyDistributionProps) {
  const outputs: Row[] = IDEOLOGY_CLASSES.map((ideologyClass) => ({
    key: ideologyClass,
    label: IDEOLOGY_META[ideologyClass].label,
    color: IDEOLOGY_META[ideologyClass].cssVar,
    probability: probabilities[ideologyClass],
    isPredicted: ideologyClass === predicted && !noFrame?.predicted,
  }));
  if (noFrame) {
    outputs.push({
      key: NO_FRAME.key,
      label: NO_FRAME.label,
      color: null,
      probability: noFrame.probability,
      isPredicted: noFrame.predicted,
    });
  }
  const rows = outputs.toSorted((a, b) => b.probability - a.probability);
  const maxProbability = rows[0].probability;

  return (
    // Sin viñetas, Safari deja de anunciarla como lista si no se le dice.
    <ol role="list" className={cn("flex flex-col gap-3", className)}>
      {rows.map(({ key, label, color, probability, isPredicted }, index) => (
        <li
          key={key}
          className="grid grid-cols-[minmax(0,9rem)_1fr_auto] items-center gap-3"
        >
          <span
            className={cn(
              "flex items-center gap-1.5 truncate text-sm",
              isPredicted
                ? "font-semibold text-foreground"
                : "text-muted-foreground"
            )}
          >
            <span
              aria-hidden
              className={cn(
                "size-2 shrink-0 rounded-full",
                !color && "border-[1.5px] border-muted-foreground"
              )}
              style={color ? { backgroundColor: color } : undefined}
            />
            {label}
          </span>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            {color ? (
              <div
                className="ideology-bar h-full rounded-full"
                style={
                  {
                    // Escala relativa al máximo para que la barra líder ocupe
                    // todo el riel y las demás se lean en proporción.
                    "--bar-scale": probability / maxProbability,
                    "--bar-delay": `${index * 45}ms`,
                    backgroundColor: color,
                  } as React.CSSProperties
                }
              />
            ) : (
              // En «0,0 %» no va: el contorno solo ya ocuparía 2 px.
              probability >= 0.0005 && (
                // Con ancho y no con escala: escalarla deformaría el contorno.
                <div
                  className="h-full rounded-full border border-muted-foreground/70 bg-card"
                  style={{ width: `${(probability / maxProbability) * 100}%` }}
                />
              )
            )}
          </div>
          <span
            className={cn(
              "w-16 whitespace-nowrap text-right font-mono text-xs tabular-nums",
              isPredicted
                ? "font-semibold text-foreground"
                : "text-muted-foreground"
            )}
          >
            {formatProbability(probability)}
          </span>
        </li>
      ))}
    </ol>
  );
}
