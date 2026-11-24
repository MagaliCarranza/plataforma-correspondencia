import { cn } from "@/lib/utils";

const config = {
  RECIBIDA: {
    borde: "border-recibida",
    texto: "text-recibida",
    fondo: "bg-recibida-bg/40",
    etiqueta: "RECIBIDO",
  },
  EN_TRAMITE: {
    borde: "border-tramite",
    texto: "text-tramite",
    fondo: "bg-tramite-bg/40",
    etiqueta: "EN TRÁMITE",
  },
  ENTREGADA: {
    borde: "border-entregada",
    texto: "text-entregada",
    fondo: "bg-entregada-bg/40",
    etiqueta: "ENTREGADO",
  },
  ARCHIVADA: {
    borde: "border-archivada",
    texto: "text-archivada",
    fondo: "bg-archivada-bg/40",
    etiqueta: "ARCHIVADO",
  },
  ANULADA: {
    borde: "border-anulada",
    texto: "text-anulada",
    fondo: "bg-anulada-bg/40",
    etiqueta: "ANULADO",
  },
};

/**
 * Sello rotado con borde doble, pensado para el detalle. Los colores vienen de los
 * tokens de estado (claros u oscuros segun el tema).
 */
export function SelloEstado({ estado, fecha, className }) {
  const cfg = config[estado];
  if (!cfg) return null;
  return (
    <div
      className={cn(
        "rotate-[-10deg] border-[3px] border-double rounded-md px-4 py-2 text-center",
        cfg.borde,
        cfg.texto,
        cfg.fondo,
        className,
      )}
    >
      {fecha && (
        <p className="m-0 font-mono text-[10px] tracking-[0.22em]">{fecha}</p>
      )}
      <p className="m-0 font-mono font-semibold text-xl tracking-[0.16em] leading-tight">
        {cfg.etiqueta}
      </p>
    </div>
  );
}
