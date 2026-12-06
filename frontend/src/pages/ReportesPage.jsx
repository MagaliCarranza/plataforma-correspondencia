import { useEffect, useState } from "react";
import { CheckCircle2, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { etiquetaEstado } from "@/components/EstadoBadge";
import { listarAreas } from "../services/areaService";
import { descargarReporteCorrespondenciaPdf } from "../services/reporteService";
import { cn } from "@/lib/utils";

const ESTADOS = ["RECIBIDA", "EN_TRAMITE", "ENTREGADA", "ARCHIVADA", "ANULADA"];

const FILTROS_INICIALES = {
  folio: "",
  remitente: "",
  asunto: "",
  areaDestinoId: "",
  estado: "",
  fechaDesde: "",
  fechaHasta: "",
};

const INPUT_CLS = "h-10 bg-background mt-1";
const SELECT_CLS =
  "h-10 w-full mt-1 px-3 rounded-md border border-input bg-background text-foreground text-sm focus-visible:outline-2 focus-visible:outline-ring";

export function ReportesPage() {
  const [areas, setAreas] = useState([]);
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    listarAreas().then(setAreas).catch(() => {});
  }, []);

  function actualizar(campo) {
    return (e) => setFiltros({ ...filtros, [campo]: e.target.value });
  }

  async function generar(e) {
    e.preventDefault();
    setError(null);
    setMensaje(null);
    setCargando(true);
    try {
      await descargarReporteCorrespondenciaPdf(filtros);
      setMensaje("Reporte generado. Revisa tu carpeta de descargas.");
    } catch (err) {
      if (err.response?.status === 403) {
        setError("No tienes permiso para generar reportes.");
      } else {
        setError(err.response?.data?.mensaje ?? "No se pudo generar el reporte.");
      }
    } finally {
      setCargando(false);
    }
  }

  function limpiar() {
    setFiltros(FILTROS_INICIALES);
    setError(null);
    setMensaje(null);
  }

  const hayFiltrosAplicados = Object.values(filtros).some((v) => v !== "");

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground m-0">
          Archivo
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium m-0 mt-1">
          Reportes
        </h1>
        <p className="text-muted-foreground m-0 mt-1 max-w-2xl">
          Genera un PDF con el libro de registro. Deja los filtros vacíos para
          incluir todos los folios, o aplica los que quieras acotar.
        </p>
      </header>

      {mensaje && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-entregada/40 bg-entregada-bg/60 px-4 py-3 text-entregada"
        >
          <CheckCircle2 className="size-5" aria-hidden="true" />
          <span>{mensaje}</span>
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

      <Card className="p-6 lg:p-8 gap-0">
        <form
          onSubmit={generar}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-5"
        >
          <div>
            <Label htmlFor="rep-folio">Folio</Label>
            <Input
              id="rep-folio"
              type="search"
              value={filtros.folio}
              onChange={actualizar("folio")}
              placeholder="CORR-2026-..."
              className={INPUT_CLS}
            />
          </div>
          <div>
            <Label htmlFor="rep-remitente">Remitente</Label>
            <Input
              id="rep-remitente"
              type="search"
              value={filtros.remitente}
              onChange={actualizar("remitente")}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <Label htmlFor="rep-asunto">Asunto</Label>
            <Input
              id="rep-asunto"
              type="search"
              value={filtros.asunto}
              onChange={actualizar("asunto")}
              className={INPUT_CLS}
            />
          </div>

          <div>
            <Label htmlFor="rep-area">Área destino</Label>
            <select
              id="rep-area"
              value={filtros.areaDestinoId}
              onChange={actualizar("areaDestinoId")}
              className={cn(SELECT_CLS)}
            >
              <option value="">Todas</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="rep-estado">Estado</Label>
            <select
              id="rep-estado"
              value={filtros.estado}
              onChange={actualizar("estado")}
              className={cn(SELECT_CLS)}
            >
              <option value="">Todos</option>
              {ESTADOS.map((e) => (
                <option key={e} value={e}>
                  {etiquetaEstado[e]}
                </option>
              ))}
            </select>
          </div>
          <div className="hidden lg:block" />

          <div>
            <Label htmlFor="rep-desde">Desde</Label>
            <Input
              id="rep-desde"
              type="date"
              value={filtros.fechaDesde}
              onChange={actualizar("fechaDesde")}
              className={INPUT_CLS}
            />
          </div>
          <div>
            <Label htmlFor="rep-hasta">Hasta</Label>
            <Input
              id="rep-hasta"
              type="date"
              value={filtros.fechaHasta}
              onChange={actualizar("fechaHasta")}
              className={INPUT_CLS}
            />
          </div>

          <div className="sm:col-span-2 lg:col-span-3 flex flex-wrap items-center gap-2 justify-end border-t border-border pt-4">
            {!hayFiltrosAplicados && (
              <p className="m-0 mr-auto text-sm text-muted-foreground">
                Sin filtros aplicados · se incluirán todos los folios
              </p>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={limpiar}
              disabled={cargando}
            >
              Limpiar
            </Button>
            <Button type="submit" disabled={cargando}>
              <Download aria-hidden="true" />
              {cargando ? "Generando PDF..." : "Generar PDF"}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
