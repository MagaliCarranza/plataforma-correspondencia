import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { asignarMensajero } from "@/services/correspondenciaService";
import { listarMensajeros } from "@/services/usuarioService";

/**
 * Dialog compartido para asignar o reasignar un mensajero. Se usa tanto en el
 * detalle como en la accion rapida del listado.
 */
export function DialogAsignarMensajero({ open, onOpenChange, correspondencia, onExito }) {
  const [mensajeros, setMensajeros] = useState([]);
  const [mensajeroId, setMensajeroId] = useState("");
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!open || !correspondencia) return;
    setMensajeroId(
      correspondencia.mensajeroId ? String(correspondencia.mensajeroId) : "",
    );
    setError(null);
    listarMensajeros()
      .then(setMensajeros)
      .catch(() => setError("No se pudieron cargar los mensajeros."));
  }, [open, correspondencia]);

  if (!correspondencia) return null;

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
