/**
 * Transición de entrada entre rutas: fundido corto con deriva de 8px. Solo
 * entrada (App Router remonta el template por navegación) y solo si no se
 * pide movimiento reducido. Es CSS y no JavaScript para que el HTML del
 * servidor llegue visible, sin esperar a la hidratación.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="motion-safe:animate-route-in">{children}</div>;
}
