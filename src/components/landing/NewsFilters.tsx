"use client";

import { X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { SOURCE_CATEGORY_META } from "@/lib/site";
import { cn } from "@/lib/utils";
import type { SourceCategory } from "@/types/article";
import {
  IDEOLOGY_META,
  IDEOLOGY_DISPLAY_ORDER,
  NO_FRAME,
  type Prediction,
} from "@/types/ideology";

/** Los sellos: las ocho clases y «sin encuadre», que va sin tinta. */
const STAMPS: readonly Prediction[] = [...IDEOLOGY_DISPLAY_ORDER, NO_FRAME.key];

export interface NewsFiltersValue {
  ideologies: Prediction[];
  category: SourceCategory | "todas";
  from: string;
  to: string;
}

export const EMPTY_FILTERS: NewsFiltersValue = {
  ideologies: [],
  category: "todas",
  from: "",
  to: "",
};

/* 16 px en el celular: con menos, iOS acerca la página al enfocar el campo. */
const DATE_FIELD =
  "touch-target h-8 border-0 border-b border-field bg-transparent px-1 font-mono text-base text-foreground outline-none transition-[border-color,box-shadow] duration-150 ease-out-expo focus-visible:border-foreground focus-visible:shadow-[0_1px_0_0_var(--foreground)] sm:text-xs";

interface NewsFiltersProps {
  value: NewsFiltersValue;
  onChange: (value: NewsFiltersValue) => void;
}

export function hasActiveFilters(value: NewsFiltersValue): boolean {
  return (
    value.ideologies.length > 0 ||
    value.category !== "todas" ||
    value.from !== "" ||
    value.to !== ""
  );
}

/**
 * Barra de filtros de la portada, con voz de prensa: la ideología se marca
 * con sellos (multiselección), la fuente con pestañas de archivo y el rango
 * de fechas con la línea de cierre de edición.
 */
export function NewsFilters({ value, onChange }: NewsFiltersProps) {
  const toggleIdeology = (prediction: Prediction) => {
    const active = value.ideologies.includes(prediction);
    onChange({
      ...value,
      ideologies: active
        ? value.ideologies.filter((entry) => entry !== prediction)
        : [...value.ideologies, prediction],
    });
  };

  return (
    <div
      role="search"
      aria-label="Filtros de noticias"
      className="space-y-5 border-b border-border pb-6"
    >
      {/* Sellos de ideología (multiselección) */}
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
        <span
          id="filtro-ideologia"
          className="w-16 shrink-0 font-mono text-2xs uppercase tracking-wide text-muted-foreground"
        >
          Tinta
        </span>
        <div
          role="group"
          aria-labelledby="filtro-ideologia"
          className="flex flex-wrap gap-1.5"
        >
          {STAMPS.map((prediction) => {
            const meta =
              prediction === NO_FRAME.key ? null : IDEOLOGY_META[prediction];
            const pressed = value.ideologies.includes(prediction);
            return (
              <button
                key={prediction}
                type="button"
                aria-pressed={pressed}
                onClick={() => toggleIdeology(prediction)}
                className={cn(
                  "touch-target flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs outline-none pointer-coarse:px-3.5 pointer-coarse:text-sm transition-[color,background-color,border-color,transform,box-shadow] duration-150 ease-out-expo focus-visible:ring-2 focus-visible:ring-ring active:translate-y-px",
                  pressed
                    ? "border-foreground/60 bg-secondary font-medium text-foreground shadow-xs motion-safe:-rotate-1"
                    : "border-border text-muted-foreground hover:border-foreground/30 hover:text-foreground"
                )}
              >
                <span
                  aria-hidden
                  className={cn(
                    "size-2 shrink-0 rounded-full",
                    !meta && "border-[1.5px] border-muted-foreground"
                  )}
                  style={meta ? { backgroundColor: meta.cssVar } : undefined}
                />
                {meta?.label ?? NO_FRAME.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Pestañas de archivo (categoría de fuente) */}
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-2">
        <span
          id="filtro-fuente"
          className="w-16 shrink-0 font-mono text-2xs uppercase tracking-wide text-muted-foreground"
        >
          Archivo
        </span>
        <div
          role="group"
          aria-labelledby="filtro-fuente"
          // Las pestañas se montan 1 px sobre la línea: sin `overflow-y-hidden`,
          // ese píxel abre una barra vertical donde las barras siempre se ven.
          className="-mb-px flex max-w-full items-end gap-1 overflow-x-auto overflow-y-hidden border-b border-border [scrollbar-width:thin]"
        >
          <ArchiveTab
            active={value.category === "todas"}
            onClick={() => onChange({ ...value, category: "todas" })}
          >
            Todas
          </ArchiveTab>
          {SOURCE_CATEGORY_META.map((category) => (
            <ArchiveTab
              key={category.slug}
              active={value.category === category.slug}
              onClick={() => onChange({ ...value, category: category.slug })}
            >
              {category.label}
            </ArchiveTab>
          ))}
        </div>
      </div>

      {/* Cierre de edición (rango de fechas) */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <span
          id="filtro-edicion"
          className="w-16 shrink-0 font-mono text-2xs uppercase tracking-wide text-muted-foreground"
        >
          Edición
        </span>
        <div
          role="group"
          aria-labelledby="filtro-edicion"
          className="flex flex-wrap items-center gap-x-3 gap-y-2"
        >
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            desde
            <input
              type="date"
              value={value.from}
              max={value.to || undefined}
              onChange={(event) =>
                onChange({ ...value, from: event.target.value })
              }
              className={DATE_FIELD}
            />
          </label>
          <label className="flex items-center gap-2 text-xs text-muted-foreground">
            hasta
            <input
              type="date"
              value={value.to}
              min={value.from || undefined}
              onChange={(event) =>
                onChange({ ...value, to: event.target.value })
              }
              className={DATE_FIELD}
            />
          </label>
        </div>
        {hasActiveFilters(value) && (
          <Button
            variant="ghost"
            size="sm"
            className="touch-target gap-1.5 text-muted-foreground"
            onClick={() => onChange(EMPTY_FILTERS)}
          >
            <X aria-hidden className="size-3.5" />
            Limpiar filtros
          </Button>
        )}
      </div>
    </div>
  );
}

function ArchiveTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        // Aro hacia dentro: la fila se desplaza y recortaría uno exterior.
        "touch-target -mb-px shrink-0 cursor-pointer whitespace-nowrap border border-b-0 px-3 py-1.5 text-xs outline-none pointer-coarse:text-sm transition-colors duration-150 ease-out-expo focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
        active
          ? "border-border bg-background font-medium text-foreground shadow-[0_1px_0_0_var(--background)]"
          : "border-transparent text-muted-foreground hover:border-border/60 hover:text-foreground"
      )}
    >
      {children}
    </button>
  );
}
