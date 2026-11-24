import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

const tamanos = {
  sm: {
    base: "h-7 pl-4 pr-2.5 text-sm",
    puntoSize: "size-1.5",
    puntoLeft: "left-1.5",
  },
  lg: {
    base: "h-10 pl-5 pr-3.5 text-xl font-semibold tracking-tight",
    puntoSize: "size-2",
    puntoLeft: "left-2",
  },
};

/**
 * Etiqueta del folio con borde punteado y "perforacion" a la izquierda.
 * Si se pasa `href`, se renderiza como <Link> navegable.
 */
export function FolioTag({ folio, tamano = "sm", href, className }) {
  const cfg = tamanos[tamano] ?? tamanos.sm;
  const base = cn(
    "relative inline-flex items-center gap-2 font-mono font-medium text-primary bg-card rounded-md border border-dashed border-slate",
    cfg.base,
    href && "hover:border-primary hover:bg-accent no-underline transition-colors",
    className,
  );
  const punto = (
    <span
      aria-hidden="true"
      className={cn(
        "absolute rounded-full bg-background border border-slate",
        cfg.puntoSize,
        cfg.puntoLeft,
      )}
    />
  );

  if (href) {
    return (
      <Link to={href} className={base}>
        {punto}
        {folio}
      </Link>
    );
  }
  return (
    <span className={base}>
      {punto}
      {folio}
    </span>
  );
}
