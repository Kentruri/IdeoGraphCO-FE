"use client";

import { useEffect } from "react";
import Lenis from "lenis";

/**
 * Zonas donde la rueda no es de la página: un campo de texto largo y cualquier
 * diálogo abierto (Radix bloquea la página y marca el body). Si Lenis no la
 * suelta ahí, se mueve la página de atrás y no el texto ni la ficha.
 */
const ownsWheel = (node: HTMLElement) =>
  node instanceof HTMLTextAreaElement ||
  document.body.hasAttribute("data-scroll-locked");

/**
 * Scroll suave global (Lenis). Se desactiva por completo con
 * `prefers-reduced-motion` y se destruye al desmontar. `anchors` hace que
 * los enlaces #ancla de la landing hereden el mismo easing; el espacio del
 * masthead lo pone `scroll-padding-top` (globals.css), que Lenis ya descuenta.
 */
export function SmoothScroll() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (media.matches) return;

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.12,
      anchors: true,
      prevent: ownsWheel,
    });

    const stop = () => lenis.destroy();
    media.addEventListener("change", stop, { once: true });
    return () => {
      media.removeEventListener("change", stop);
      lenis.destroy();
    };
  }, []);

  return null;
}
