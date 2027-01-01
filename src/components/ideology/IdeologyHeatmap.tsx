"use client";

import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import dynamic from "next/dynamic";

import { IdeologyRadial } from "@/components/ideology/IdeologyRadial";
import { formatProbability } from "@/lib/format";
import {
  AXIS_COUNT,
  HEATMAP_AXES,
  LEGEND_TICKS,
  NO_AXIS,
  RANK_ORDINALS,
} from "@/lib/heatmap";
import { oppositeOf } from "@/lib/ideology-fichas";
import { cn } from "@/lib/utils";
import {
  IDEOLOGY_META,
  NO_FRAME,
  type IdeologyClass,
  type IdeologyDistribution,
  type NoFrame,
} from "@/types/ideology";

/** El radar 3D (three.js) solo se descarga donde se usa, y nunca en SSR. */
const IdeologyRadar3D = dynamic(
  () => import("@/components/ideology/IdeologyRadar3D"),
  {
    ssr: false,
    loading: () => (
      <div className="aspect-[4/3] w-full animate-pulse bg-muted/50 @xl:aspect-[16/10]" />
    ),
  }
);

interface IdeologyHeatmapProps {
  /** Distribución de 8 clases de la noticia (con `noFrame` suman 1). */
  probabilities: IdeologyDistribution;
  /** Clase que se encara al inicio (la predicha). */
  focus: IdeologyClass;
  /** Novena salida. Si es la predicha, el mapa abre sin elegir una clase. */
  noFrame?: NoFrame | null;
  /** Nombre accesible del grupo de ejes. */
  label: string;
  /** Muestra la descripción de la clase en la lectura. */
  showDescription?: boolean;
  /** Superficie sobre la que se dibuja (fondo de las cifras flotantes). */
  surface?: "card" | "background";
  className?: string;
}

/**
 * Mapa de calor 3D de la distribución ideológica de una noticia: una
 * estrella con volumen que nace de un núcleo lleno, con una punta por clase
 * enfrentada a su opuesta, cuyo largo y color crecen con la probabilidad,
 * sobre un plato con anillos y dentro de una caja con rejilla en los tres
 * planos. Se recorre girando la cámara; el puntero, el clic o las
 * flechas eligen la clase que explica la lectura de abajo. Sin WebGL cae
 * al radar 2D, con la misma interacción.
 */
export function IdeologyHeatmap({
  probabilities,
  focus,
  noFrame,
  label,
  showDescription = true,
  surface = "card",
  className,
}: IdeologyHeatmapProps) {
  const focusIndex = noFrame?.predicted ? NO_AXIS : HEATMAP_AXES.indexOf(focus);
  const [pinned, setPinned] = useState(focusIndex);
  const [preview, setPreview] = useState<number | null>(null);
  const [flat, setFlat] = useState(false);
  const active = preview ?? pinned;
  // Sin clase elegida, el tabulador entra por el primer eje.
  const tabStop = pinned === NO_AXIS ? 0 : pinned;
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);

  // Otra noticia (u otro veredicto): la lectura vuelve a la clase predicha.
  useEffect(() => {
    setPinned(focusIndex);
  }, [focusIndex]);

  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    const moves: Record<string, number> = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: AXIS_COUNT - 1,
    };
    const next = moves[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const wrapped = (next + AXIS_COUNT) % AXIS_COUNT;
    setPinned(wrapped);
    buttonRefs.current[wrapped]?.focus({ preventScroll: true });
  };

  const renderLabel = (index: number) => {
    const ideologyClass = HEATMAP_AXES[index];
    const meta = IDEOLOGY_META[ideologyClass];
    const probability = probabilities[ideologyClass];
    const isActive = index === active;
    return (
      <button
        ref={(node) => {
          buttonRefs.current[index] = node;
        }}
        type="button"
        role="radio"
        aria-checked={index === pinned}
        aria-label={`${meta.label}, ${formatProbability(probability)}`}
        tabIndex={index === tabStop ? 0 : -1}
        onClick={() => setPinned(index)}
        onKeyDown={(event) => onKeyDown(event, index)}
        onPointerEnter={() => setPreview(index)}
        onPointerLeave={() => setPreview(null)}
        className={cn(
          "flex cursor-pointer flex-col items-center whitespace-nowrap rounded-sm px-1 text-center outline-none transition-[color,scale] duration-150 ease-out-expo [text-shadow:0_0_3px_var(--heatmap-surface),0_0_3px_var(--heatmap-surface),0_0_6px_var(--heatmap-surface)] focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97]",
          isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
        )}
      >
        <span
          className={cn(
            "text-2xs leading-4 @md:text-xs",
            isActive ? "font-semibold" : "font-medium"
          )}
        >
          {meta.label}
        </span>
        <span className="font-mono text-2xs leading-4 tabular-nums">
          {formatProbability(probability)}
        </span>
      </button>
    );
  };

  return (
    <figure
      className={cn(
        "@container",
        surface === "card"
          ? "[--heatmap-surface:var(--color-card)]"
          : "[--heatmap-surface:var(--color-background)]",
        className
      )}
    >
      <div role="radiogroup" aria-label={label}>
        {flat ? (
          <IdeologyRadial
            probabilities={probabilities}
            active={active}
            onPreview={setPreview}
            onChoose={setPinned}
            renderLabel={renderLabel}
          />
        ) : (
          <IdeologyRadar3D
            probabilities={probabilities}
            active={active}
            focus={pinned}
            onPreview={setPreview}
            onChoose={setPinned}
            renderLabel={renderLabel}
            onUnsupported={() => setFlat(true)}
          />
        )}
      </div>

      <div className="mt-5 grid gap-6 @2xl:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] @2xl:gap-10">
        {active === NO_AXIS ? (
          <NoFrameReading probability={noFrame?.probability ?? 0} />
        ) : (
          <ClassReading
            ideologyClass={HEATMAP_AXES[active]}
            probabilities={probabilities}
            showDescription={showDescription}
          />
        )}

        <HeatLegend flat={flat} />
      </div>
    </figure>
  );
}

/** Lectura de la clase activa. */
function ClassReading({
  ideologyClass,
  probabilities,
  showDescription,
}: {
  ideologyClass: IdeologyClass;
  probabilities: IdeologyDistribution;
  showDescription: boolean;
}) {
  const meta = IDEOLOGY_META[ideologyClass];
  const probability = probabilities[ideologyClass];
  const opposite = oppositeOf(ideologyClass);
  const pairTotal = probability + probabilities[opposite];
  const pairShare =
    pairTotal > 0 ? Math.round((probability / pairTotal) * 100) : 50;
  const rank = HEATMAP_AXES.toSorted(
    (a, b) => probabilities[b] - probabilities[a]
  ).indexOf(ideologyClass);

  return (
    <div aria-live="off" className="min-h-[6.5rem] border-t border-border pt-4">
      <div className="flex items-baseline gap-2.5">
        <span
          aria-hidden
          className="size-2.5 shrink-0 translate-y-[-1px] rounded-full"
          style={{ backgroundColor: meta.cssVar }}
        />
        <p className="font-display text-xl font-bold tracking-tight">
          {meta.label}
        </p>
        <p className="ml-auto font-mono text-xl font-semibold tabular-nums">
          {formatProbability(probability)}
        </p>
      </div>
      <p className="mt-1 font-mono text-2xs leading-5 text-muted-foreground">
        <span className="tabular-nums text-foreground">
          {RANK_ORDINALS[rank]}
        </span>{" "}
        de 8 · frente a {IDEOLOGY_META[opposite].label}:{" "}
        <span className="tabular-nums text-foreground">{pairShare} %</span> del
        par
      </p>
      {showDescription && (
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {meta.description}
        </p>
      )}
    </div>
  );
}

/** Lectura de un texto sin encuadre, mientras no se elija una clase. */
function NoFrameReading({ probability }: { probability: number }) {
  return (
    <div aria-live="off" className="min-h-[6.5rem] border-t border-border pt-4">
      <div className="flex items-baseline gap-2.5">
        <span
          aria-hidden
          className="size-2.5 shrink-0 translate-y-[-1px] rounded-full border-[1.5px] border-muted-foreground"
        />
        <p className="font-display text-xl font-bold tracking-tight">
          {NO_FRAME.label}
        </p>
        <p className="ml-auto whitespace-nowrap font-mono text-xl font-semibold tabular-nums">
          {formatProbability(probability)}
        </p>
      </div>
      <p className="mt-1 font-mono text-2xs leading-5 text-muted-foreground">
        las ocho clases suman{" "}
        <span className="tabular-nums text-foreground">
          {formatProbability(1 - probability)}
        </span>
      </p>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Elija una clase del mapa para ver su lectura.
      </p>
    </div>
  );
}

/** Escala de calor: mismas paradas (y la misma raíz) que el radar. */
function HeatLegend({ flat }: { flat: boolean }) {
  return (
    <div className="border-t border-border pt-4">
      <div className="flex items-baseline justify-between gap-3">
        <p className="text-xs font-medium">Escala de calor</p>
        <p className="font-mono text-3xs text-muted-foreground">
          probabilidad de la clase
        </p>
      </div>
      <div aria-hidden className="heat-ramp mt-2 h-1.5 rounded-full" />
      <div
        aria-hidden
        className="relative mt-1.5 h-3 font-mono text-3xs leading-none tabular-nums text-muted-foreground"
      >
        {LEGEND_TICKS.map(([probability, text], index) => (
          <span
            key={probability}
            className={cn(
              "absolute top-0 whitespace-nowrap",
              index === 0
                ? ""
                : index === LEGEND_TICKS.length - 1
                  ? "-translate-x-full"
                  : "-translate-x-1/2"
            )}
            style={{ left: `${Math.sqrt(probability) * 100}%` }}
          >
            {text}
          </span>
        ))}
      </div>
      <p className="mt-3 text-2xs leading-5 text-muted-foreground">
        {flat
          ? "El radio crece con la raíz cuadrada de la probabilidad, así las clases pequeñas siguen a la vista. El anillo discontinuo marca el reparto uniforme (12,5 %)."
          : "Cada punta nace del núcleo (0 %) y crece con la raíz cuadrada de la probabilidad, así las clases pequeñas siguen a la vista; el anillo discontinuo marca el reparto uniforme (12,5 %) y el color va del azul del centro (0 %) al rojo (100 %)."}
      </p>
    </div>
  );
}
