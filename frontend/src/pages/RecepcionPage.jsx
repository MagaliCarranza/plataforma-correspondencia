import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Inbox } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
const SELECT_CLS =
  "h-10 w-full mt-1 px-3 rounded-md border border-input bg-background text-foreground text-sm focus-visible:outline-2 focus-visible:outline-ring";
const TEXTAREA_CLS =
  "w-full mt-1 px-3 py-2 rounded-md border border-input bg-background text-foreground text-sm focus-visible:outline-2 focus-visible:outline-ring";

export function RecepcionPage() {
  const navigate = useNavigate();
  const [areas, setAreas] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [folioGenerado, setFolioGenerado] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    listarAreas()
      .then(setAreas)
      .catch(() => setError("No se pudieron cargar las áreas."));
  }, []);

  function actualizar(campo) {
    return (e) => setForm({ ...form, [campo]: e.target.value });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setFolioGenerado(null);
    setCargando(true);
    try {
      const nueva = await registrarCorrespondencia({
        ...form,
        areaDestinoId: Number(form.areaDestinoId),
        observaciones: form.observaciones || null,
      });
      setFolioGenerado(nueva.folio);
      setForm(FORM_INICIAL);
    } catch (err) {
      const detalle = err.response?.data;
      if (detalle?.detalle) {
        setError(
          Object.entries(detalle.detalle)
            .map(([campo, msg]) => `${campo}: ${msg}`)
            .join(" · "),
        );
      } else {
        setError(detalle?.mensaje ?? "No se pudo registrar la correspondencia.");
      }
    } finally {
      setCargando(false);
    }
  }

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

      {folioGenerado && (
        <div
          role="status"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-entregada/40 bg-entregada-bg/60 p-4 text-entregada"
        >
          <Inbox className="size-5" aria-hidden="true" />
          <span className="font-medium">Correspondencia registrada con folio</span>
          <FolioTag
            folio={folioGenerado}
            href={`/correspondencia/${encodeURIComponent(folioGenerado)}`}
          />
          <Button
            variant="ghost"
            size="sm"
            className="ml-auto text-entregada hover:bg-entregada/10"
            onClick={() =>
              navigate(
                `/correspondencia/${encodeURIComponent(folioGenerado)}`,
              )
            }
          >
            Ver detalle
          </Button>
        </div>
      )}

      <Card className="p-6 lg:p-8 gap-0">
        <form
          onSubmit={onSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5"
        >
          <div className="sm:col-span-2">
            <Label htmlFor="r-remitente">Remitente</Label>
            <Input
              id="r-remitente"
              type="text"
              maxLength={120}
              value={form.remitente}
              onChange={actualizar("remitente")}
              required
              className={INPUT_CLS}
            />
          </div>

          <div>
            <Label htmlFor="r-tipo-remitente">Tipo de remitente</Label>
            <select
              id="r-tipo-remitente"
              value={form.tipoRemitente}
              onChange={actualizar("tipoRemitente")}
              required
              className={SELECT_CLS}
            >
              {TIPOS_REMITENTE.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="r-area">Área destino</Label>
            <select
              id="r-area"
              value={form.areaDestinoId}
              onChange={actualizar("areaDestinoId")}
              required
              className={SELECT_CLS}
            >
              <option value="">Selecciona un área</option>
              {areas.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <Label htmlFor="r-asunto">Asunto</Label>
            <Input
              id="r-asunto"
              type="text"
              maxLength={200}
              value={form.asunto}
              onChange={actualizar("asunto")}
              required
              className={INPUT_CLS}
            />
          </div>

          <div>
            <Label htmlFor="r-tipo">Tipo de documento</Label>
            <select
              id="r-tipo"
              value={form.tipo}
              onChange={actualizar("tipo")}
              required
              className={SELECT_CLS}
            >
              {TIPOS.map((t) => (
                <option key={t.valor} value={t.valor}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <Label htmlFor="r-prioridad">Prioridad</Label>
            <select
              id="r-prioridad"
              value={form.prioridad}
              onChange={actualizar("prioridad")}
              required
              className={cn(
                SELECT_CLS,
                form.prioridad === "URGENTE" &&
                  "border-anulada/60 text-anulada font-medium",
              )}
            >
              {PRIORIDADES.map((p) => (
                <option key={p.valor} value={p.valor}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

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
              className={TEXTAREA_CLS}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="sm:col-span-2 rounded-md border border-destructive/30 bg-destructive/10 text-destructive px-3 py-2 text-sm"
            >
              {error}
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
    </div>
  );
}
