"use client";

import { useEffect } from "react";
import { Moon, Sun } from "lucide-react";

import { Button } from "@/components/ui/button";
import { resolveTheme, storeTheme, watchTheme } from "@/lib/theme";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { themeHydrated, themeToggled } from "@/store/slices/preferences.slice";

/**
 * Interruptor claro/oscuro respaldado por Redux.
 * El script inline del layout aplica la clase `dark` antes de la primera
 * pintura; aquí el store sigue al sistema (o a la elección guardada, incluso
 * si se hizo en otra pestaña) y solo un clic guarda una elección.
 */
export function ThemeToggle() {
  const dispatch = useAppDispatch();
  const { theme, themeHydrated: hydrated } = useAppSelector(
    (state) => state.preferences
  );

  useEffect(() => {
    const sync = () => dispatch(themeHydrated(resolveTheme()));
    sync();
    return watchTheme(sync);
  }, [dispatch]);

  useEffect(() => {
    if (!hydrated) return;
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme, hydrated]);

  function handleToggle() {
    storeTheme(theme === "dark" ? "light" : "dark");
    dispatch(themeToggled());
  }

  return (
    <Button
      variant="ghost"
      size="icon"
      className="touch-target relative"
      aria-label={
        theme === "dark" ? "Cambiar a tema claro" : "Cambiar a tema oscuro"
      }
      onClick={handleToggle}
    >
      {/* Morph sol↔luna (rotación + escala; sin motion-safe el cambio de
          estado sigue siendo visible, solo que instantáneo). */}
      <Sun
        aria-hidden
        className="size-4 rotate-0 scale-100 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out-expo dark:-rotate-90 dark:scale-0"
      />
      <Moon
        aria-hidden
        className="absolute size-4 rotate-90 scale-0 motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out-expo dark:rotate-0 dark:scale-100"
      />
    </Button>
  );
}
