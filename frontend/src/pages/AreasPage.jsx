import { useEffect, useState } from "react";
import { Building2, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { crearArea, listarAreas } from "../services/areaService";

export function AreasPage() {
  const [areas, setAreas] = useState([]);
  const [nombre, setNombre] = useState("");
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  async function recargar() {
    setAreas(await listarAreas());
  }

  useEffect(() => {
    recargar().catch(() => setError("No se pudieron cargar las áreas."));
  }, []);

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      await crearArea(nombre.trim());
      setNombre("");
      await recargar();
    } catch (err) {
      setError(err.response?.data?.mensaje ?? "No se pudo crear el área.");
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground m-0">
          Administración
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium m-0 mt-1">
          Áreas
        </h1>
        <p className="text-muted-foreground m-0 mt-1">
          Dependencias a las que se envía la correspondencia.
        </p>
      </header>

      <Card className="p-6 gap-0">
        <form
          onSubmit={onSubmit}
          className="flex flex-wrap items-end gap-3"
        >
          <div className="flex-1 min-w-[200px]">
            <Label htmlFor="a-nombre">Nombre</Label>
            <Input
              id="a-nombre"
              type="text"
              placeholder="Ej. Jurídico"
              value={nombre}
              onChange={(e) => setNombre(e.target.value)}
              maxLength={80}
              required
              className="h-10 bg-background mt-1"
            />
          </div>
          <Button type="submit" disabled={cargando}>
            <Plus aria-hidden="true" />
            {cargando ? "Guardando..." : "Agregar área"}
          </Button>
        </form>
        {error && (
          <p
            role="alert"
            className="mt-3 text-sm text-destructive"
          >
            {error}
          </p>
        )}
      </Card>

      <section className="bg-card border border-border rounded-xl overflow-hidden">
        <h2 className="font-serif text-xl font-medium m-0 px-6 py-4 border-b border-border">
          Áreas registradas
        </h2>
        {areas.length === 0 ? (
          <div className="p-10 text-center text-muted-foreground">
            Todavía no hay áreas registradas.
          </div>
        ) : (
          <ul className="list-none m-0 p-0 divide-y divide-border">
            {areas.map((a) => (
              <li
                key={a.id}
                className="flex items-center gap-3 px-6 py-3"
              >
                <Building2
                  className="size-4 text-muted-foreground"
                  aria-hidden="true"
                />
                <span className="font-medium">{a.nombre}</span>
                {!a.activo && (
                  <span className="ml-auto inline-flex items-center px-2.5 h-6 rounded-full text-xs font-semibold bg-archivada-bg text-archivada">
                    Inactiva
                  </span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
