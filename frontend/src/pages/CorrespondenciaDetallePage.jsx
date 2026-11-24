import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CodigoBarras } from "@/components/CodigoBarras";
import { RutaDocumento } from "@/components/RutaDocumento";
import { SelloEstado } from "@/components/SelloEstado";
import { useAuth } from "../context/AuthContext";
import {
  anularCorrespondencia,
  archivarCorrespondencia,
  asignarMensajero,
  obtenerCorrespondenciaPorFolio,
  registrarEntrega,
} from "../services/correspondenciaService";
import { listarMensajeros } from "../services/usuarioService";
import { cn } from "@/lib/utils";

const ETIQUETAS_TIPO = {
  OFICIO: "Oficio",
  CIRCULAR: "Circular",
  MEMO: "Memorándum",
  INVITACION: "Invitación",
  OTRO: "Otro",
};

const ESTADO_BREVE = {
  RECIBIDA: "Pendiente de asignar",
  EN_TRAMITE: "En trámite",
  ENTREGADA: "Entregada",
  ARCHIVADA: "Archivada",
  ANULADA: "Anulada",
};

const FORMATO_FECHA = new Intl.DateTimeFormat("es-MX", {
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});
const FORMATO_SELLO = new Intl.DateTimeFormat("es-MX", {
  day: "2-digit",
  month: "short",
  year: "numeric",
});

function formatearFecha(iso) {
  if (!iso) return "—";
  return FORMATO_FECHA.format(new Date(iso));
}

function fechaDelSello(c) {
  const iso =
    c.archivadoEn ??
    c.fechaEntrega ??
    c.anuladoEn ??
    c.fechaAsignacion ??
    c.fechaRecepcion;
  if (!iso) return null;
  return FORMATO_SELLO.format(new Date(iso)).toUpperCase();
}

export function CorrespondenciaDetallePage() {
  const { folio } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();
  const [correspondencia, setCorrespondencia] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);
  const [dialogo, setDialogo] = useState(null);

  useEffect(() => {
    let activo = true;
    setCargando(true);
    setError(null);
    obtenerCorrespondenciaPorFolio(folio)
      .then((data) => {
        if (activo) setCorrespondencia(data);
      })
      .catch((err) => {
        if (!activo) return;
        const status = err.response?.status;
        if (status === 404) {
          setError(`No encontramos el folio ${folio}.`);
        } else {
          setError(
            err.response?.data?.mensaje ??
              "No se pudo cargar la correspondencia.",
          );
        }
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => {
      activo = false;
    };
  }, [folio]);

  if (cargando) {
    return (
      <p className="text-muted-foreground">Cargando folio {folio}…</p>
    );
  }
  if (error) {
    return (
      <div className="flex flex-col gap-4 max-w-xl">
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 text-destructive px-3 py-2 text-sm"
        >
          {error}
        </div>
        <Button variant="outline" onClick={() => navigate("/correspondencia")}>
          <ArrowLeft aria-hidden="true" /> Volver al listado
        </Button>
      </div>
    );
  }
  if (!correspondencia) return null;

  const c = correspondencia;
  const puedeAsignar =
    ["ADMIN", "SUPERVISOR", "RECEPCIONISTA"].includes(usuario?.rol) &&
    (c.estado === "RECIBIDA" || c.estado === "EN_TRAMITE");
  const puedeEntregar =
    ["ADMIN", "MENSAJERO"].includes(usuario?.rol) && c.estado === "EN_TRAMITE";
  const puedeAnular =
    ["ADMIN", "RECEPCIONISTA"].includes(usuario?.rol) &&
    c.estado === "RECIBIDA";
  const puedeArchivar =
    ["ADMIN", "SUPERVISOR"].includes(usuario?.rol) && c.estado === "ENTREGADA";

  const cerrarDialogo = (actualizada) => {
    if (actualizada) setCorrespondencia(actualizada);
    setDialogo(null);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <nav
          aria-label="Ruta"
          className="font-mono text-xs uppercase tracking-[0.14em] text-muted-foreground flex items-center gap-2"
        >
          <Link to="/correspondencia" className="text-primary hover:underline">
            Correspondencia
          </Link>
          <span aria-hidden="true">/</span>
          <span>{c.folio}</span>
        </nav>
        <div className="flex flex-wrap gap-2">
          {puedeAsignar && (
            <Button
              variant="outline"
              onClick={() => setDialogo("asignar")}
            >
              {c.estado === "RECIBIDA" ? "Asignar" : "Reasignar"}
            </Button>
          )}
          {puedeAnular && (
            <Button
              variant="outline"
              onClick={() => setDialogo("anular")}
            >
              Anular
            </Button>
          )}
          {puedeArchivar && (
            <Button
              variant="outline"
              onClick={() => setDialogo("archivar")}
            >
              Archivar
            </Button>
          )}
          {puedeEntregar && (
            <Button onClick={() => setDialogo("entregar")}>
              Registrar entrega
            </Button>
          )}
        </div>
      </div>

      <section className="relative bg-card border border-border rounded-2xl shadow-sm overflow-hidden">
        <div className="flex flex-wrap">
          <div className="flex-[1_1_380px] p-6 lg:p-8">
            <p className="m-0 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Folio
            </p>
            <h1 className="m-0 font-mono text-4xl font-semibold tracking-tight text-primary mt-1">
              {c.folio}
            </h1>
            <p className="font-serif text-2xl font-medium m-0 mt-3">
              {c.asunto}
            </p>
            <CodigoBarras folio={c.folio} barras={40} className="mt-5 h-10" />
          </div>
          <div className="relative flex-[0_1_340px] border-l-2 border-dashed border-border p-6 lg:p-8 grid grid-cols-2 gap-x-6 gap-y-4 content-start">
            <span
              aria-hidden="true"
              className="hidden lg:block absolute -left-3 -top-3 size-6 rounded-full bg-background border border-border"
            />
            <span
              aria-hidden="true"
              className="hidden lg:block absolute -left-3 -bottom-3 size-6 rounded-full bg-background border border-border"
            />
            <CeldaEtiqueta titulo="De" valor={c.remitente} />
            <CeldaEtiqueta titulo="Para" valor={c.areaDestino} />
            <CeldaEtiqueta
              titulo="Tipo"
              valor={ETIQUETAS_TIPO[c.tipo] ?? c.tipo}
            />
            <CeldaEtiqueta
              titulo="Prioridad"
              valor={c.prioridad === "URGENTE" ? "Urgente" : "Normal"}
              className={
                c.prioridad === "URGENTE"
                  ? "font-semibold text-anulada"
                  : undefined
              }
            />
            <CeldaEtiqueta
              titulo="Recibido"
              valor={formatearFecha(c.fechaRecepcion)}
              mono
              colSpan
            />
          </div>
        </div>
        <SelloEstado
          estado={c.estado}
          fecha={fechaDelSello(c)}
          className="absolute right-6 top-6 opacity-90 hidden xl:block"
        />
      </section>

      <section className="bg-card border border-border rounded-2xl p-6 lg:p-8">
        <div className="flex flex-wrap items-baseline justify-between gap-2 mb-8">
          <h2 className="font-serif text-2xl font-medium m-0">
            Ruta del documento
          </h2>
          <p className="m-0 font-mono text-sm text-muted-foreground">
            {ESTADO_BREVE[c.estado] ?? c.estado}
          </p>
        </div>
        <RutaDocumento correspondencia={c} />
      </section>

      {c.observaciones && (
        <section className="bg-card border border-border rounded-2xl">
          <h2 className="font-serif text-xl font-medium m-0 px-6 py-4 border-b border-border">
            Observaciones de recepción
          </h2>
          <p className="m-0 p-6 leading-relaxed max-w-3xl">
            {c.observaciones}
          </p>
        </section>
      )}

      {c.fechaEntrega && (
        <section className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-serif text-xl font-medium m-0 mb-3">Entrega</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <Campo titulo="Recibió" valor={c.nombreRecibe} />
            <Campo titulo="Fecha" valor={formatearFecha(c.fechaEntrega)} mono />
            {c.observacionesEntrega && (
              <Campo
                titulo="Observaciones"
                valor={c.observacionesEntrega}
                className="sm:col-span-2"
              />
            )}
          </dl>
        </section>
      )}

      {c.anuladoEn && (
        <section className="bg-card border border-anulada/40 rounded-2xl p-6">
          <h2 className="font-serif text-xl font-medium m-0 mb-3 text-anulada">
            Anulación
          </h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <Campo titulo="Anuló" valor={c.anuladoPor ?? "—"} />
            <Campo titulo="Fecha" valor={formatearFecha(c.anuladoEn)} mono />
            {c.motivoAnulacion && (
              <Campo
                titulo="Motivo"
                valor={c.motivoAnulacion}
                className="sm:col-span-2"
              />
            )}
          </dl>
        </section>
      )}

      {c.archivadoEn && (
        <section className="bg-card border border-border rounded-2xl p-6">
          <h2 className="font-serif text-xl font-medium m-0 mb-3">Archivo</h2>
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2 text-sm">
            <Campo titulo="Archivó" valor={c.archivadoPor ?? "—"} />
            <Campo titulo="Fecha" valor={formatearFecha(c.archivadoEn)} mono />
            {c.motivoArchivo && (
              <Campo
                titulo="Motivo"
                valor={c.motivoArchivo}
                className="sm:col-span-2"
              />
            )}
          </dl>
        </section>
      )}

      <DialogAsignar
        open={dialogo === "asignar"}
        onOpenChange={(open) => !open && setDialogo(null)}
        correspondencia={c}
        onExito={cerrarDialogo}
      />
      <DialogEntregar
        open={dialogo === "entregar"}
        onOpenChange={(open) => !open && setDialogo(null)}
        correspondencia={c}
        onExito={cerrarDialogo}
      />
      <DialogMotivo
        open={dialogo === "anular"}
        onOpenChange={(open) => !open && setDialogo(null)}
        titulo={`Anular ${c.folio}`}
        descripcion="El motivo quedará registrado y no se podrá revertir."
        etiqueta="Motivo de anulación"
        textoBoton="Anular correspondencia"
        obligatorio
        tono="destructive"
        onSubmit={(motivo) => anularCorrespondencia(c.id, motivo)}
        onExito={cerrarDialogo}
      />
      <DialogMotivo
        open={dialogo === "archivar"}
        onOpenChange={(open) => !open && setDialogo(null)}
        titulo={`Archivar ${c.folio}`}
        etiqueta="Motivo de archivo (opcional)"
        textoBoton="Archivar"
        onSubmit={(motivo) => archivarCorrespondencia(c.id, motivo)}
        onExito={cerrarDialogo}
      />
    </div>
  );
}

function CeldaEtiqueta({ titulo, valor, className, mono, colSpan }) {
  return (
    <div className={cn(colSpan && "col-span-2")}>
      <p className="m-0 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {titulo}
      </p>
      <p
        className={cn(
          "m-0 mt-0.5",
          mono ? "font-mono text-sm" : "font-medium",
          className,
        )}
      >
        {valor}
      </p>
    </div>
  );
}

function Campo({ titulo, valor, className, mono }) {
  return (
    <div className={className}>
      <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {titulo}
      </dt>
      <dd className={cn("mt-0.5 ml-0", mono && "font-mono text-sm")}>
        {valor ?? "—"}
      </dd>
    </div>
  );
}

function DialogAsignar({ open, onOpenChange, correspondencia, onExito }) {
  const [mensajeros, setMensajeros] = useState([]);
  const [mensajeroId, setMensajeroId] = useState("");
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMensajeroId(
      correspondencia.mensajeroId ? String(correspondencia.mensajeroId) : "",
    );
    setError(null);
    listarMensajeros()
      .then(setMensajeros)
      .catch(() => setError("No se pudieron cargar los mensajeros."));
  }, [open, correspondencia]);

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      const actualizada = await asignarMensajero(
        correspondencia.id,
        Number(mensajeroId),
      );
      onExito(actualizada);
    } catch (err) {
      setError(err.response?.data?.mensaje ?? "No se pudo asignar.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>
              {correspondencia.estado === "RECIBIDA"
                ? "Asignar mensajero"
                : "Reasignar mensajero"}
            </DialogTitle>
            <DialogDescription>Folio {correspondencia.folio}</DialogDescription>
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="d-mensajero">Mensajero</Label>
            <select
              id="d-mensajero"
              value={mensajeroId}
              onChange={(e) => setMensajeroId(e.target.value)}
              required
              className="h-10 w-full px-3 rounded-md border border-input bg-card text-sm focus-visible:outline-2 focus-visible:outline-ring"
            >
              <option value="">Selecciona un mensajero</option>
              {mensajeros.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.nombreCompleto} ({m.username})
                </option>
              ))}
            </select>
            {mensajeros.length === 0 && !error && (
              <p className="text-sm text-tramite">
                No hay mensajeros activos. Registra uno en Usuarios.
              </p>
            )}
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={cargando}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={cargando || !mensajeroId}>
              {cargando ? "Asignando..." : "Asignar"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DialogEntregar({ open, onOpenChange, correspondencia, onExito }) {
  const [nombreRecibe, setNombreRecibe] = useState("");
  const [observacionesEntrega, setObservacionesEntrega] = useState("");
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!open) return;
    setNombreRecibe("");
    setObservacionesEntrega("");
    setError(null);
  }, [open]);

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      const actualizada = await registrarEntrega(correspondencia.id, {
        nombreRecibe: nombreRecibe.trim(),
        observacionesEntrega: observacionesEntrega.trim() || null,
      });
      onExito(actualizada);
    } catch (err) {
      setError(
        err.response?.data?.mensaje ?? "No se pudo registrar la entrega.",
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>Registrar entrega</DialogTitle>
            <DialogDescription>Folio {correspondencia.folio}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label htmlFor="d-nombre-recibe">
                Nombre de quien recibe
              </Label>
              <Input
                id="d-nombre-recibe"
                type="text"
                maxLength={120}
                value={nombreRecibe}
                onChange={(e) => setNombreRecibe(e.target.value)}
                required
                className="h-10 bg-card"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="d-obs-entrega">Observaciones (opcional)</Label>
              <textarea
                id="d-obs-entrega"
                maxLength={500}
                rows={3}
                value={observacionesEntrega}
                onChange={(e) => setObservacionesEntrega(e.target.value)}
                className="w-full rounded-md border border-input bg-card text-sm px-3 py-2 focus-visible:outline-2 focus-visible:outline-ring"
              />
            </div>
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={cargando}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={cargando || !nombreRecibe.trim()}
            >
              {cargando ? "Registrando..." : "Registrar entrega"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function DialogMotivo({
  open,
  onOpenChange,
  titulo,
  descripcion,
  etiqueta,
  textoBoton,
  tono,
  obligatorio,
  onSubmit,
  onExito,
}) {
  const [motivo, setMotivo] = useState("");
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!open) return;
    setMotivo("");
    setError(null);
  }, [open]);

  async function submit(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      const actualizada = await onSubmit(motivo.trim());
      onExito(actualizada);
    } catch (err) {
      setError(
        err.response?.data?.mensaje ?? "No se pudo completar la operación.",
      );
    } finally {
      setCargando(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <form onSubmit={submit}>
          <DialogHeader>
            <DialogTitle>{titulo}</DialogTitle>
            {descripcion && <DialogDescription>{descripcion}</DialogDescription>}
          </DialogHeader>
          <div className="space-y-2 py-2">
            <Label htmlFor="d-motivo">{etiqueta}</Label>
            <textarea
              id="d-motivo"
              maxLength={500}
              rows={4}
              value={motivo}
              onChange={(e) => setMotivo(e.target.value)}
              required={obligatorio}
              className="w-full rounded-md border border-input bg-card text-sm px-3 py-2 focus-visible:outline-2 focus-visible:outline-ring"
            />
            {error && (
              <p className="text-sm text-destructive" role="alert">
                {error}
              </p>
            )}
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={cargando}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              variant={tono === "destructive" ? "destructive" : "default"}
              disabled={cargando || (obligatorio && !motivo.trim())}
            >
              {cargando ? "Guardando..." : textoBoton}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
