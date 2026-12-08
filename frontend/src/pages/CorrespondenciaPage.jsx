import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Download, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogAsignarMensajero } from "@/components/DialogAsignarMensajero";
import { EstadoBadge, etiquetaEstado } from "@/components/EstadoBadge";
import { FolioTag } from "@/components/FolioTag";
import { useAuth } from "../context/AuthContext";
import { listarAreas } from "../services/areaService";
import { buscarCorrespondencia } from "../services/correspondenciaService";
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

const INPUT_CLS =
  "h-10 bg-card";
const SELECT_CLS =
  "h-10 px-3 rounded-md border border-input bg-card text-foreground text-sm focus-visible:outline-2 focus-visible:outline-ring w-full md:w-auto";

export function CorrespondenciaPage() {
  const { usuario } = useAuth();
  const navigate = useNavigate();
  const [areas, setAreas] = useState([]);
  const [filtros, setFiltros] = useState(FILTROS_INICIALES);
  const [pagina, setPagina] = useState(null);
  const [page, setPage] = useState(0);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [descargando, setDescargando] = useState(false);
  const [asignando, setAsignando] = useState(null);

  const puedeReportes = ["ADMIN", "SUPERVISOR"].includes(usuario?.rol);
  const puedeRegistrar = ["ADMIN", "RECEPCIONISTA"].includes(usuario?.rol);
  const puedeAsignar = ["ADMIN", "SUPERVISOR", "RECEPCIONISTA"].includes(
    usuario?.rol,
  );

  function reemplazarEnPagina(actualizada) {
    setPagina((prev) =>
      prev
        ? {
            ...prev,
            content: prev.content.map((c) =>
              c.id === actualizada.id ? actualizada : c,
            ),
          }
        : prev,
    );
  }

  async function exportarPdf() {
    setError(null);
    setDescargando(true);
    try {
      await descargarReporteCorrespondenciaPdf(filtros);
    } catch (err) {
      setError(err.response?.data?.mensaje ?? "No se pudo generar el reporte PDF.");
    } finally {
      setDescargando(false);
    }
  }

  useEffect(() => {
    listarAreas().then(setAreas).catch(() => {});
  }, []);

  async function buscar(pageActual = 0) {
    setError(null);
    setCargando(true);
    try {
      const data = await buscarCorrespondencia(filtros, pageActual, 20);
      setPagina(data);
      setPage(pageActual);
    } catch (err) {
      setError(
        err.response?.data?.mensaje ?? "No se pudo consultar la correspondencia.",
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    buscar(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function actualizar(campo) {
    return (e) => setFiltros({ ...filtros, [campo]: e.target.value });
  }

  function onSubmit(e) {
    e.preventDefault();
    buscar(0);
  }

  function limpiar() {
    setFiltros(FILTROS_INICIALES);
    setTimeout(() => buscar(0), 0);
  }

  const totalPaginas = pagina?.totalPages ?? 0;
  const filas = pagina?.content ?? [];

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground m-0">
            Libro de registro · {new Date().getFullYear()}
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium m-0 mt-1">
            Correspondencia
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          {puedeReportes && (
            <Button
              type="button"
              variant="outline"
              onClick={exportarPdf}
              disabled={descargando}
            >
              <Download aria-hidden="true" />
              {descargando ? "Generando..." : "Exportar PDF"}
            </Button>
          )}
          {puedeRegistrar && (
            <Button type="button" onClick={() => navigate("/recepcion")}>
              <Plus aria-hidden="true" />
              Registrar correspondencia
            </Button>
          )}
        </div>
        {/* TODO rediseno: KPIs (Recibidas hoy / En tramite / Entregadas esta semana
            / Urgentes pendientes) de la maqueta. Quedan fuera porque requieren
            endpoints agregados que aun no existen. */}
      </header>

      <section className="bg-card border border-border rounded-xl overflow-hidden">
        <form
          onSubmit={onSubmit}
          className="p-4 border-b border-border grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 items-end"
        >
          <div className="lg:col-span-2">
            <Label htmlFor="f-folio">Folio</Label>
            <div className="relative mt-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                id="f-folio"
                type="search"
                placeholder="CORR-2026-..."
                value={filtros.folio}
                onChange={actualizar("folio")}
                className={cn(INPUT_CLS, "pl-9")}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="f-remitente">Remitente</Label>
            <Input
              id="f-remitente"
              type="search"
              value={filtros.remitente}
              onChange={actualizar("remitente")}
              className={cn(INPUT_CLS, "mt-1")}
            />
          </div>
          <div>
            <Label htmlFor="f-asunto">Asunto</Label>
            <Input
              id="f-asunto"
              type="search"
              value={filtros.asunto}
              onChange={actualizar("asunto")}
              className={cn(INPUT_CLS, "mt-1")}
            />
          </div>
          <div>
            <Label htmlFor="f-area">Área destino</Label>
            <select
              id="f-area"
              value={filtros.areaDestinoId}
              onChange={actualizar("areaDestinoId")}
              className={cn(SELECT_CLS, "mt-1")}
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
            <Label htmlFor="f-estado">Estado</Label>
            <select
              id="f-estado"
              value={filtros.estado}
              onChange={actualizar("estado")}
              className={cn(SELECT_CLS, "mt-1")}
            >
              <option value="">Todos</option>
              {ESTADOS.map((e) => (
                <option key={e} value={e}>
                  {etiquetaEstado[e]}
                </option>
              ))}
            </select>
          </div>
          <div>
            <Label htmlFor="f-desde">Desde</Label>
            <Input
              id="f-desde"
              type="date"
              value={filtros.fechaDesde}
              onChange={actualizar("fechaDesde")}
              className={cn(INPUT_CLS, "mt-1")}
            />
          </div>
          <div>
            <Label htmlFor="f-hasta">Hasta</Label>
            <Input
              id="f-hasta"
              type="date"
              value={filtros.fechaHasta}
              onChange={actualizar("fechaHasta")}
              className={cn(INPUT_CLS, "mt-1")}
            />
          </div>
          <div className="sm:col-span-2 lg:col-span-4 flex gap-2 justify-end">
            <Button type="button" variant="outline" onClick={limpiar} disabled={cargando}>
              Limpiar
            </Button>
            <Button type="submit" disabled={cargando}>
              {cargando ? "Buscando..." : "Buscar"}
            </Button>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            className="mx-4 mt-4 rounded-md border border-destructive/30 bg-destructive/10 text-destructive px-3 py-2 text-sm"
          >
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[900px]">
            <thead>
              <tr className="text-left text-muted-foreground font-mono text-[11px] uppercase tracking-[0.12em] bg-muted">
                <th className="font-medium px-4 py-3">Folio</th>
                <th className="font-medium px-4 py-3">Recepción</th>
                <th className="font-medium px-4 py-3">Remitente</th>
                <th className="font-medium px-4 py-3">Asunto</th>
                <th className="font-medium px-4 py-3">Área destino</th>
                <th className="font-medium px-4 py-3">Prioridad</th>
                <th className="font-medium px-4 py-3">Estado</th>
                <th className="font-medium px-4 py-3">Mensajero</th>
                {puedeAsignar && (
                  <th className="font-medium px-4 py-3 text-right">Acciones</th>
                )}
              </tr>
            </thead>
            <tbody>
              {filas.length === 0 && !cargando && (
                <tr>
                  <td
                    colSpan={puedeAsignar ? 9 : 8}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    Sin resultados
                  </td>
                </tr>
              )}
              {filas.map((c) => (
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
                    {formatearFecha(c.fechaRecepcion)}
                  </td>
                  <td className="px-4 py-3 font-medium">{c.remitente}</td>
                  <td className="px-4 py-3 max-w-[260px] truncate">{c.asunto}</td>
                  <td className="px-4 py-3">{c.areaDestino}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                      <span
                        aria-hidden="true"
                        className={cn(
                          "size-2 rounded-full",
                          c.prioridad === "URGENTE" ? "bg-anulada" : "bg-slate",
                        )}
                      />
                      {c.prioridad === "URGENTE" ? "Urgente" : "Normal"}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <EstadoBadge estado={c.estado} />
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {c.mensajero ?? "—"}
                  </td>
                  {puedeAsignar && (
                    <td className="px-4 py-3 text-right">
                      {c.estado === "RECIBIDA" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setAsignando(c)}
                        >
                          Asignar
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {totalPaginas > 0 && (
          <div className="px-4 py-3 border-t border-border flex flex-col gap-3 text-sm md:flex-row md:flex-wrap md:items-center md:justify-between">
            <p className="text-muted-foreground m-0">
              Mostrando {pagina.numberOfElements} de {pagina.totalElements} folios
            </p>
            <div className="-mx-4 px-4 overflow-x-auto md:mx-0 md:px-0 md:overflow-visible">
              <Paginacion
                page={page}
                totalPaginas={totalPaginas}
                onPage={buscar}
                disabled={cargando}
              />
            </div>
          </div>
        )}
      </section>

      <DialogAsignarMensajero
        open={asignando !== null}
        onOpenChange={(open) => !open && setAsignando(null)}
        correspondencia={asignando}
        onExito={(actualizada) => {
          reemplazarEnPagina(actualizada);
          setAsignando(null);
        }}
      />
    </div>
  );
}

function Paginacion({ page, totalPaginas, onPage, disabled }) {
  const visibles = calcularPaginasVisibles(page + 1, totalPaginas);
  return (
    <nav aria-label="Paginación" className="flex items-center gap-1">
      <Button
        variant="outline"
        size="sm"
        disabled={page === 0 || disabled}
        onClick={() => onPage(page - 1)}
      >
        Anterior
      </Button>
      {visibles.map((p, i) =>
        p === "..." ? (
          <span key={`sep-${i}`} className="px-1 text-muted-foreground">
            …
          </span>
        ) : (
          <Button
            key={p}
            variant={p === page + 1 ? "default" : "ghost"}
            size="sm"
            aria-current={p === page + 1 ? "page" : undefined}
            onClick={() => onPage(p - 1)}
            disabled={disabled}
            className="size-9 p-0"
          >
            {p}
          </Button>
        ),
      )}
      <Button
        variant="outline"
        size="sm"
        disabled={page + 1 >= totalPaginas || disabled}
        onClick={() => onPage(page + 1)}
      >
        Siguiente
      </Button>
    </nav>
  );
}

function calcularPaginasVisibles(actual, total) {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const paginas = new Set([1, total, actual - 1, actual, actual + 1]);
  if (actual <= 3) {
    paginas.add(2);
    paginas.add(3);
    paginas.add(4);
  }
  if (actual >= total - 2) {
    paginas.add(total - 1);
    paginas.add(total - 2);
    paginas.add(total - 3);
  }
  const ordenadas = [...paginas]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);
  const resultado = [];
  for (let i = 0; i < ordenadas.length; i++) {
    if (i > 0 && ordenadas[i] - ordenadas[i - 1] > 1) resultado.push("...");
    resultado.push(ordenadas[i]);
  }
  return resultado;
}
