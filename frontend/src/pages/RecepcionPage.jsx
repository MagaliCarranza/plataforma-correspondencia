import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { DialogAsignarMensajero } from "@/components/DialogAsignarMensajero";
import { FolioTag } from "@/components/FolioTag";
import { listarAreas } from "../services/areaService";
import { registrarCorrespondencia } from "../services/correspondenciaService";
import { cn } from "@/lib/utils";

const TIPOS_REMITENTE = [
  { valor: "EXTERNO", label: "Externo" },
  { valor: "INTERNO", label: "Interno" },
];
const TIPOS = [
  { valor: "OFICIO", label: "Oficio" },
  { valor: "CIRCULAR", label: "Circular" },
  { valor: "MEMO", label: "Memorándum" },
  { valor: "INVITACION", label: "Invitación" },
  { valor: "OTRO", label: "Otro" },
];
const PRIORIDADES = [
  { valor: "NORMAL", label: "Normal" },
  { valor: "URGENTE", label: "Urgente" },
];

const FORM_INICIAL = {
  remitente: "",
  tipoRemitente: "EXTERNO",
  asunto: "",
  tipo: "OFICIO",
  prioridad: "NORMAL",
  areaDestinoId: "",
  observaciones: "",
};

const INPUT_CLS = "h-10 bg-background mt-1";
const SELECT_BASE =
  "h-10 w-full mt-1 px-3 rounded-md border bg-background text-foreground text-sm focus-visible:outline-2 focus-visible:outline-ring";
const TEXTAREA_BASE =
  "w-full mt-1 px-3 py-2 rounded-md border bg-background text-foreground text-sm focus-visible:outline-2 focus-visible:outline-ring";

export function RecepcionPage() {
  const navigate = useNavigate();
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [correspondenciaCreada, setCorrespondenciaCreada] = useState(null);
  const [errorGeneral, setErrorGeneral] = useState(null);
  const [erroresCampo, setErroresCampo] = useState({});
  const [cargando, setCargando] = useState(false);
  const [asignando, setAsignando] = useState(false);
  const refRemitente = useRef(null);

  useEffect(() => {
    listarAreas()
      .then(setAreas)
      .catch(() => setErrorGeneral("No se pudieron cargar las áreas."));
  }, []);

  function actualizar(campo) {
    return (e) => {
      setForm((f) => ({ ...f, [campo]: e.target.value }));
      // Al tocar un campo con error, limpiamos ese error para que el
      // usuario vea que su correccion se registra en vivo.
      if (erroresCampo[campo]) {
        setErroresCampo((prev) => {
          const sig = { ...prev };
          delete sig[campo];
          return sig;
        });
      }
    };
  }

  async function onSubmit(e) {
    e.preventDefault();
    setErrorGeneral(null);
    setErroresCampo({});
    setCargando(true);
    try {
      const nueva = await registrarCorrespondencia({
        ...form,
        areaDestinoId: Number(form.areaDestinoId),
        observaciones: form.observaciones || null,
      });
      setCorrespondenciaCreada(nueva);
      setForm(FORM_INICIAL);
      // Devolver el foco al primer campo para registrar lo siguiente.
      refRemitente.current?.focus();
    } catch (err) {
      const detalle = err.response?.data;
      if (detalle?.detalle && typeof detalle.detalle === "object") {
        setErroresCampo(detalle.detalle);
      } else {
        setErrorGeneral(
          detalle?.mensaje ?? "No se pudo registrar la correspondencia.",
        );
      }
    } finally {
      setCargando(false);
    }
  }

  const tieneMensajero = Boolean(correspondenciaCreada?.mensajero);

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground m-0">
            Mostrador
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-medium m-0 mt-1">
            Recepción de correspondencia
          </h1>
          <p className="text-muted-foreground m-0 mt-1">
            Registra lo que llega al mostrador. El folio se asigna automáticamente.
          </p>
        </div>
      </header>

      {correspondenciaCreada && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-entregada/40 bg-entregada-bg/60 p-4 text-entregada"
        >
          <Inbox className="size-5" aria-hidden="true" />
          <span className="font-medium">
            {tieneMensajero
              ? `Asignado a ${correspondenciaCreada.mensajero}`
              : "Correspondencia registrada con folio"}
          </span>
          <FolioTag
            folio={correspondenciaCreada.folio}
            href={`/correspondencia/${encodeURIComponent(correspondenciaCreada.folio)}`}
          />
          <div className="ml-auto flex flex-wrap gap-2">
            {!tieneMensajero && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setAsignando(true)}
              >
                Asignar mensajero
              </Button>
            )}
            <Button
              variant="ghost"
              size="sm"
              className="text-entregada hover:bg-entregada/10"
              onClick={() =>
                navigate(
                  `/correspondencia/${encodeURIComponent(correspondenciaCreada.folio)}`,
                )
              }
            >
              Ver detalle
            </Button>
          </div>
        </div>
      )}

      <Card className="p-6 lg:p-8 gap-0">
        <form
          onSubmit={onSubmit}
          noValidate
          className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5"
        >
          <CampoTexto
            id="r-remitente"
            label="Remitente"
            value={form.remitente}
            onChange={actualizar("remitente")}
            error={erroresCampo.remitente}
            maxLength={120}
            required
            colSpan
            inputRef={refRemitente}
          />

          <CampoSelect
            id="r-tipo-remitente"
            label="Tipo de remitente"
            value={form.tipoRemitente}
            onChange={actualizar("tipoRemitente")}
            error={erroresCampo.tipoRemitente}
            opciones={TIPOS_REMITENTE}
            required
          />

          <CampoSelect
            id="r-area"
            label="Área destino"
            value={form.areaDestinoId}
            onChange={actualizar("areaDestinoId")}
            error={erroresCampo.areaDestinoId}
            placeholder="Selecciona un área"
            opciones={areas.map((a) => ({ valor: a.id, label: a.nombre }))}
            required
          />

          <CampoTexto
            id="r-asunto"
            label="Asunto"
            value={form.asunto}
            onChange={actualizar("asunto")}
            error={erroresCampo.asunto}
            maxLength={200}
            required
            colSpan
          />

          <CampoSelect
            id="r-tipo"
            label="Tipo de documento"
            value={form.tipo}
            onChange={actualizar("tipo")}
            error={erroresCampo.tipo}
            opciones={TIPOS}
            required
          />

          <CampoSelect
            id="r-prioridad"
            label="Prioridad"
            value={form.prioridad}
            onChange={actualizar("prioridad")}
            error={erroresCampo.prioridad}
            opciones={PRIORIDADES}
            required
            selectClassName={
              form.prioridad === "URGENTE" && !erroresCampo.prioridad
                ? "border-anulada/60 text-anulada font-medium"
                : undefined
            }
          />

          <div className="sm:col-span-2">
            <Label htmlFor="r-observaciones">
              Observaciones{" "}
              <span className="font-normal text-muted-foreground">
                (opcional)
              </span>
            </Label>
            <textarea
              id="r-observaciones"
              maxLength={500}
              rows={3}
              value={form.observaciones}
              onChange={actualizar("observaciones")}
              aria-invalid={erroresCampo.observaciones ? "true" : undefined}
              aria-describedby={
                erroresCampo.observaciones ? "r-observaciones-error" : undefined
              }
              className={cn(
                TEXTAREA_BASE,
                erroresCampo.observaciones ? "border-destructive" : "border-input",
              )}
            />
            {erroresCampo.observaciones && (
              <p
                id="r-observaciones-error"
                className="mt-1 text-xs text-destructive"
              >
                {erroresCampo.observaciones}
              </p>
            )}
          </div>

          {errorGeneral && (
            <div
              role="alert"
              className="sm:col-span-2 rounded-md border border-destructive/30 bg-destructive/10 text-destructive px-3 py-2 text-sm"
            >
              {errorGeneral}
            </div>
          )}

          <div className="sm:col-span-2 flex flex-wrap gap-2 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/correspondencia")}
              disabled={cargando}
            >
              Cancelar
            </Button>
            <Button type="submit" disabled={cargando}>
              {cargando ? "Guardando..." : "Registrar correspondencia"}
            </Button>
          </div>
        </form>
      </Card>

      <DialogAsignarMensajero
        open={asignando}
        onOpenChange={(open) => !open && setAsignando(false)}
        correspondencia={correspondenciaCreada}
        onExito={(actualizada) => {
          setCorrespondenciaCreada(actualizada);
          setAsignando(false);
        }}
      />
    </div>
  );
}

function CampoTexto({
  id,
  label,
  value,
  onChange,
  error,
  maxLength,
  required,
  colSpan,
  inputRef,
}) {
  return (
    <div className={colSpan ? "sm:col-span-2" : undefined}>
      <Label htmlFor={id}>{label}</Label>
      <Input
        id={id}
        type="text"
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        required={required}
        ref={inputRef}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={INPUT_CLS}
      />
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

function CampoSelect({
  id,
  label,
  value,
  onChange,
  error,
  opciones,
  placeholder,
  required,
  selectClassName,
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        aria-invalid={error ? "true" : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
        className={cn(
          SELECT_BASE,
          error ? "border-destructive" : "border-input",
          selectClassName,
        )}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {opciones.map((o) => (
          <option key={o.valor} value={o.valor}>
            {o.label}
          </option>
        ))}
      </select>
      {error && (
        <p id={`${id}-error`} className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
