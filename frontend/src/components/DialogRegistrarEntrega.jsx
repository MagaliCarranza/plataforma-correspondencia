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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { registrarEntrega } from "@/services/correspondenciaService";

/**
 * Dialog compartido para que el mensajero registre la entrega de un folio.
 * Lo usan la pagina de detalle y la de "Mis asignaciones".
 */
export function DialogRegistrarEntrega({
  open,
  onOpenChange,
  correspondencia,
  onExito,
}) {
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

  if (!correspondencia) return null;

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
            <Button type="submit" disabled={cargando || !nombreRecibe.trim()}>
              {cargando ? "Registrando..." : "Registrar entrega"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
