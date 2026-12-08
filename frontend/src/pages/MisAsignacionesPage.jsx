import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DialogRegistrarEntrega } from "@/components/DialogRegistrarEntrega";
import { FolioTag } from "@/components/FolioTag";
import { listarMisAsignaciones } from "../services/correspondenciaService";
import { cn } from "@/lib/utils";

const FORMATO_FECHA = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  hour: "2-digit",
  minute: "2-digit",
});

function formatearFecha(iso) {
  if (!iso) return "";
  return FORMATO_FECHA.format(new Date(iso));
}

function tiempoTranscurrido(iso) {
  if (!iso) return "";
  const minutos = Math.max(
    0,
    Math.floor((Date.now() - new Date(iso).getTime()) / 60000),
  );
  if (minutos < 1) return "hace instantes";
  if (minutos < 60) return `hace ${minutos} min`;
  const horas = Math.floor(minutos / 60);
  const minutosResto = minutos % 60;
  if (horas < 24) {
    return minutosResto > 0
      ? `hace ${horas} h ${minutosResto} min`
      : `hace ${horas} h`;
  }
  const dias = Math.floor(horas / 24);
  const horasResto = horas % 24;
  return horasResto > 0 ? `hace ${dias} d ${horasResto} h` : `hace ${dias} d`;
}

export function MisAsignacionesPage() {
  const [asignaciones, setAsignaciones] = useState([]);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [entregando, setEntregando] = useState(null);
  const [mensajeOk, setMensajeOk] = useState(null);

  async function recargar() {
    setCargando(true);
    try {
      setAsignaciones(await listarMisAsignaciones());
      setError(null);
    } catch {
      setError("No se pudieron cargar las asignaciones.");
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    recargar();
  }, []);

  // URGENTE primero; dentro de cada grupo, primero las mas antiguas
  // (tiempo en camino) para que el mensajero priorice lo que mas espero.
  const ordenadas = useMemo(() => {
    return [...asignaciones].sort((a, b) => {
      if (a.prioridad === "URGENTE" && b.prioridad !== "URGENTE") return -1;
      if (a.prioridad !== "URGENTE" && b.prioridad === "URGENTE") return 1;
      const fa = a.fechaAsignacion ? new Date(a.fechaAsignacion).getTime() : 0;
      const fb = b.fechaAsignacion ? new Date(b.fechaAsignacion).getTime() : 0;
      return fa - fb;
    });
  }, [asignaciones]);

  const hayAsignaciones = ordenadas.length > 0;

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground m-0">
            En camino
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium m-0 mt-1">
            Mis asignaciones
          </h1>
          <p className="text-muted-foreground m-0 mt-1">
            Correspondencia pendiente de entregar asignada a tu cuenta.
          </p>
        </div>
      </header>

      {mensajeOk && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-entregada/40 bg-entregada-bg/60 px-4 py-3 text-entregada"
        >
          <CheckCircle2 className="size-5" aria-hidden="true" />
          <span>{mensajeOk}</span>
        </div>
      )}
      {error && (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 text-destructive px-3 py-2 text-sm"
        >
          {error}
        </div>
      )}

      {!hayAsignaciones && !cargando ? (
        <div className="bg-card border border-dashed border-border rounded-2xl p-10 text-center">
          <Truck
            className="size-10 mx-auto text-muted-foreground"
            aria-hidden="true"
          />
          <p className="m-0 mt-4 font-serif text-xl font-medium">
            Todo al día
          </p>
          <p className="m-0 mt-1 text-muted-foreground">
            No tienes correspondencia pendiente por entregar.
          </p>
        </div>
      ) : (
        <>
          {/* Vista mobile: tarjetas */}
          <ul className="flex flex-col gap-3 md:hidden list-none p-0 m-0">
            {ordenadas.map((c) => (
              <TarjetaAsignacion
                key={c.id}
                correspondencia={c}
                onEntregar={() => setEntregando(c)}
              />
            ))}
          </ul>

          {/* Vista desktop: tabla */}
          <section className="hidden md:block bg-card border border-border rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm border-collapse min-w-[900px]">
                <thead>
                  <tr className="text-left text-muted-foreground font-mono text-[11px] uppercase tracking-[0.12em] bg-muted">
                    <th className="font-medium px-4 py-3">Folio</th>
                    <th className="font-medium px-4 py-3">Asignada</th>
                    <th className="font-medium px-4 py-3">En camino</th>
                    <th className="font-medium px-4 py-3">Remitente</th>
                    <th className="font-medium px-4 py-3">Asunto</th>
                    <th className="font-medium px-4 py-3">Área destino</th>
                    <th className="font-medium px-4 py-3">Prioridad</th>
                    <th className="font-medium px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {ordenadas.map((c) => (
                    <tr
                      key={c.id}
                      className="border-t border-border hover:bg-accent/40 transition-colors"
                    >
                      <td className="px-4 py-3">
                        <FolioTag
                          folio={c.folio}
                          href={`/correspondencia/${encodeURIComponent(c.folio)}`}
                        />
                      </td>
                      <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">
                        {formatearFecha(c.fechaAsignacion)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap font-mono text-xs text-tramite">
                        {tiempoTranscurrido(c.fechaAsignacion)}
                      </td>
                      <td className="px-4 py-3 font-medium">{c.remitente}</td>
                      <td className="px-4 py-3 max-w-[260px] truncate">
                        {c.asunto}
                      </td>
                      <td className="px-4 py-3">{c.areaDestino}</td>
                      <td className="px-4 py-3">
                        <IndicadorPrioridad prioridad={c.prioridad} />
                      </td>
                      <td className="px-4 py-3 text-right">
                        <Button size="sm" onClick={() => setEntregando(c)}>
                          Marcar entregada
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}

      <DialogRegistrarEntrega
        open={entregando !== null}
        onOpenChange={(open) => !open && setEntregando(null)}
        correspondencia={entregando}
        onExito={(actualizada) => {
          setMensajeOk(`Folio ${actualizada.folio} marcado como entregado.`);
          setEntregando(null);
          recargar();
        }}
      />
    </div>
  );
}

function TarjetaAsignacion({ correspondencia: c, onEntregar }) {
  return (
    <li className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <IndicadorPrioridad prioridad={c.prioridad} />
        <span className="font-mono text-xs text-tramite">
          {tiempoTranscurrido(c.fechaAsignacion)}
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <p className="font-serif text-lg font-medium m-0">{c.areaDestino}</p>
        <FolioTag
          folio={c.folio}
          href={`/correspondencia/${encodeURIComponent(c.folio)}`}
        />
      </div>

      <div className="flex flex-col gap-0.5 text-sm">
        <p className="m-0 font-medium">{c.asunto}</p>
        <p className="m-0 text-muted-foreground">De: {c.remitente}</p>
      </div>

      <Button
        onClick={onEntregar}
        className="w-full min-h-11 mt-1"
      >
        Marcar entregada
      </Button>
    </li>
  );
}

function IndicadorPrioridad({ prioridad }) {
  const urgente = prioridad === "URGENTE";
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
      <span
        aria-hidden="true"
        className={cn(
          "size-2 rounded-full",
          urgente ? "bg-anulada" : "bg-slate",
        )}
      />
      <span className={cn("text-sm", urgente && "font-medium text-anulada")}>
        {urgente ? "Urgente" : "Normal"}
      </span>
    </span>
  );
}
