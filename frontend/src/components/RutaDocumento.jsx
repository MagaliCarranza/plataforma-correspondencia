import { Check, Clock, Inbox, MailCheck, Truck, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const FORMATO_HORA = new Intl.DateTimeFormat("es-MX", {
  hour: "2-digit",
  minute: "2-digit",
});
const FORMATO_FECHA_CORTA = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
});

function formatearHora(instante) {
  if (!instante) return "pendiente";
  const d = new Date(instante);
  return `${FORMATO_FECHA_CORTA.format(d)} · ${FORMATO_HORA.format(d)}`;
}

/**
 * Deriva las 4 paradas (Recepcion -> Mensajero -> Area -> Archivo) a partir
 * del estado y las fechas de la correspondencia. ANULADA se muestra como una
 * ruta cortada con un chip en lugar del resto de paradas.
 */
export function RutaDocumento({ correspondencia, className }) {
  if (!correspondencia) return null;
  const {
    estado,
    fechaRecepcion,
    fechaAsignacion,
    fechaEntrega,
    archivadoEn,
    anuladoEn,
    recepcionadoPor,
    mensajero,
    areaDestino,
    nombreRecibe,
    archivadoPor,
    motivoAnulacion,
  } = correspondencia;

  if (estado === "ANULADA") {
    return (
      <RutaCortada
        fechaRecepcion={fechaRecepcion}
        anuladoEn={anuladoEn}
        recepcionadoPor={recepcionadoPor}
        motivo={motivoAnulacion}
        className={className}
      />
    );
  }

  const paradas = [
    {
      titulo: "Recepción",
      detalle: recepcionadoPor ?? "—",
      hora: formatearHora(fechaRecepcion),
      icono: Inbox,
      estado: "completa",
    },
    {
      titulo: "Mensajero",
      detalle: mensajero ?? "Sin asignar",
      hora: formatearHora(fechaAsignacion),
      icono: Truck,
      estado: fechaAsignacion ? "completa" : estado === "RECIBIDA" ? "pendiente" : "inactiva",
    },
    {
      titulo: "Área destino",
      detalle: nombreRecibe ?? areaDestino ?? "—",
      hora: formatearHora(fechaEntrega),
      icono: MailCheck,
      estado:
        fechaEntrega
          ? "completa"
          : estado === "EN_TRAMITE"
            ? "pendiente"
            : "inactiva",
    },
    {
      titulo: "Archivo",
      detalle: archivadoPor ?? "—",
      hora: formatearHora(archivadoEn),
      icono: Check,
      estado:
        archivadoEn
          ? "completa"
          : estado === "ENTREGADA"
            ? "pendiente"
            : "inactiva",
    },
  ];

  const completas = paradas.filter((p) => p.estado === "completa").length;

  return (
    <ol
      className={cn(
        "list-none m-0 p-0 grid grid-cols-2 sm:grid-cols-4 gap-y-6 relative",
        className,
      )}
    >
      <Conector completas={completas} total={paradas.length} />
      {paradas.map((p) => (
        <Parada key={p.titulo} parada={p} />
      ))}
    </ol>
  );
}

function Parada({ parada }) {
  const Icono = parada.estado === "pendiente" ? Clock : parada.icono;
  const punto = {
    completa: "bg-brand text-primary-foreground",
    pendiente: "bg-tramite-bg text-tramite ring-4 ring-tramite-bg/60",
    inactiva: "bg-muted text-muted-foreground border-2 border-dashed border-slate",
  }[parada.estado];
  const titulo = parada.estado === "pendiente"
    ? "text-tramite"
    : parada.estado === "inactiva"
      ? "text-muted-foreground"
      : "";

  return (
    <li className="relative flex flex-col items-center text-center px-2 z-10">
      <span
        className={cn(
          "size-10 rounded-full grid place-items-center",
          punto,
        )}
      >
        <Icono className="size-[18px]" aria-hidden="true" />
      </span>
      <p className={cn("m-0 mt-3 font-medium", titulo)}>{parada.titulo}</p>
      <p className="m-0 text-sm text-muted-foreground mt-0.5">{parada.detalle}</p>
      <p className="m-0 font-mono text-xs text-muted-foreground mt-1">{parada.hora}</p>
    </li>
  );
}

function Conector({ completas, total }) {
  // La linea va desde el centro del primer punto hasta el centro del ultimo:
  // los puntos estan en posiciones 12.5%, 37.5%, 62.5%, 87.5% del ancho total.
  const pasoCompleto = total > 1 ? (completas - 1) / (total - 1) : 0;
  const anchoCompleto = Math.max(0, Math.min(1, pasoCompleto));
  return (
    <>
      <span
        aria-hidden="true"
        className="absolute hidden sm:block left-[12.5%] right-[12.5%] top-[19px] h-0.5 bg-border"
      />
      {anchoCompleto > 0 && (
        <span
          aria-hidden="true"
          className="absolute hidden sm:block left-[12.5%] top-[19px] h-0.5 bg-brand"
          style={{ width: `${75 * anchoCompleto}%` }}
        />
      )}
    </>
  );
}

function RutaCortada({ fechaRecepcion, anuladoEn, recepcionadoPor, motivo, className }) {
  return (
    <div className={cn("flex flex-col sm:flex-row items-center gap-6", className)}>
      <div className="flex-1 flex flex-col items-center text-center">
        <span className="size-10 rounded-full grid place-items-center bg-brand text-primary-foreground">
          <Inbox className="size-[18px]" aria-hidden="true" />
        </span>
        <p className="m-0 mt-3 font-medium">Recepción</p>
        <p className="m-0 text-sm text-muted-foreground mt-0.5">
          {recepcionadoPor ?? "—"}
        </p>
        <p className="m-0 font-mono text-xs text-muted-foreground mt-1">
          {formatearHora(fechaRecepcion)}
        </p>
      </div>
      <span
        aria-hidden="true"
        className="hidden sm:block flex-[2] border-t-2 border-dashed border-anulada self-start mt-5"
      />
      <div className="flex-1 flex flex-col items-center text-center">
        <span className="size-10 rounded-full grid place-items-center bg-anulada-bg text-anulada border-2 border-anulada">
          <XCircle className="size-[18px]" aria-hidden="true" />
        </span>
        <p className="m-0 mt-3 font-medium text-anulada">Anulada</p>
        <p className="m-0 text-sm text-muted-foreground mt-0.5 max-w-[16rem]">
          {motivo ?? "Sin motivo registrado"}
        </p>
        <p className="m-0 font-mono text-xs text-muted-foreground mt-1">
          {formatearHora(anuladoEn)}
        </p>
      </div>
    </div>
  );
}
