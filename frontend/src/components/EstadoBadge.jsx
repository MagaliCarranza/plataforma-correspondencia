import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils";

const estadoBadge = cva(
  "inline-flex items-center px-2.5 h-6 rounded-full text-xs font-semibold whitespace-nowrap",
  {
    variants: {
      estado: {
        RECIBIDA: "bg-recibida-bg text-recibida",
        EN_TRAMITE: "bg-tramite-bg text-tramite",
        ENTREGADA: "bg-entregada-bg text-entregada",
        ARCHIVADA: "bg-archivada-bg text-archivada",
        ANULADA: "bg-anulada-bg text-anulada",
      },
    },
    defaultVariants: { estado: "RECIBIDA" },
  },
);

export const etiquetaEstado = {
  RECIBIDA: "Recibida",
  EN_TRAMITE: "En trámite",
  ENTREGADA: "Entregada",
  ARCHIVADA: "Archivada",
  ANULADA: "Anulada",
};

export function EstadoBadge({ estado, className }) {
  return (
    <span className={cn(estadoBadge({ estado }), className)}>
      {etiquetaEstado[estado] ?? estado}
    </span>
  );
}
