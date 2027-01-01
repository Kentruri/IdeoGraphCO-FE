import type { Theme } from "@/store/slices/preferences.slice";

/**
 * Clave de localStorage. Solo existe si alguien eligió un tema distinto al de
 * su sistema; sin ella manda el sistema.
 */
const THEME_STORAGE_KEY = "color-scheme";
/** Clave anterior: se escribía sola en la primera visita y dejaba fijo el tema. */
const LEGACY_THEME_STORAGE_KEY = "theme";
const DARK_SCHEME_QUERY = "(prefers-color-scheme: dark)";

/**
 * Aplica la clase `dark` antes de la primera pintura para evitar el parpadeo
 * de tema. Si localStorage no está disponible, sigue al sistema.
 */
export const themeInitScript = `(function () {
  var stored = null;
  try { stored = localStorage.getItem("${THEME_STORAGE_KEY}"); } catch (_) {}
  var dark = stored
    ? stored === "dark"
    : window.matchMedia("${DARK_SCHEME_QUERY}").matches;
  document.documentElement.classList.toggle("dark", dark);
})();`;

function systemTheme(): Theme {
  return window.matchMedia(DARK_SCHEME_QUERY).matches ? "dark" : "light";
}

/** El tema elegido o, si no hay elección, el del sistema. */
export function resolveTheme(): Theme {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light") return stored;
  } catch {
    // almacenamiento no disponible (modo privado, etc.)
  }
  return systemTheme();
}

/**
 * Guarda la elección solo si difiere del sistema en este momento; si coincide,
 * la borra para volver a seguirlo. No se revisa después: si el sistema cambia
 * y llega a coincidir, la elección se conserva.
 */
export function storeTheme(theme: Theme): void {
  try {
    if (theme === systemTheme()) {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } else {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {
    // el tema se aplica igual, solo que no se recuerda
  }
}

/** Avisa cuando el sistema cambia de tema o cuando se elige otro en otra pestaña. */
export function watchTheme(onChange: () => void): () => void {
  const media = window.matchMedia(DARK_SCHEME_QUERY);
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) onChange();
  };
  try {
    window.localStorage.removeItem(LEGACY_THEME_STORAGE_KEY);
  } catch {
    // sin almacenamiento no hay clave vieja que limpiar
  }
  media.addEventListener("change", onChange);
  window.addEventListener("storage", onStorage);
  return () => {
    media.removeEventListener("change", onChange);
    window.removeEventListener("storage", onStorage);
  };
}
