import { useEffect, useState } from "react";
import { Copy, Lock, Pencil, RefreshCw, ShieldCheck, Unlock, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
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
import { useAuth } from "../context/AuthContext";
import { listarAreas } from "../services/areaService";
import {
  actualizarUsuario,
  crearUsuario,
  desbloquearUsuario,
  listarUsuarios,
  resetearPasswordUsuario,
} from "../services/usuarioService";
import { cn } from "@/lib/utils";

const MSG_DEMO_ADMIN =
  "Desde una cuenta demo no se pueden modificar cuentas ADMIN.";
const MSG_DEMO_DEMO =
  "Desde una cuenta demo no se pueden modificar otras cuentas demo.";

const ROLES = [
  { valor: "ADMIN", label: "Admin" },
  { valor: "SUPERVISOR", label: "Supervisor" },
  { valor: "RECEPCIONISTA", label: "Recepcionista" },
  { valor: "MENSAJERO", label: "Mensajero" },
];

const FORM_INICIAL = {
  nombreCompleto: "",
  email: "",
  username: "",
  areaId: "",
  rol: "RECEPCIONISTA",
};

const FORM_EDICION_INICIAL = {
  nombreCompleto: "",
  email: "",
  areaId: "",
  rol: "RECEPCIONISTA",
};

const INPUT_CLS = "h-10 bg-background mt-1";
const SELECT_CLS =
  "h-10 w-full mt-1 px-3 rounded-md border border-input bg-background text-foreground text-sm focus-visible:outline-2 focus-visible:outline-ring";

const ROL_CLASES = {
  ADMIN: "bg-anulada-bg text-anulada",
  SUPERVISOR: "bg-tramite-bg text-tramite",
  RECEPCIONISTA: "bg-recibida-bg text-recibida",
  MENSAJERO: "bg-archivada-bg text-archivada",
};

function etiquetaRol(rol) {
  return ROLES.find((r) => r.valor === rol)?.label ?? rol;
}

function extraerMensajeError(err, fallback) {
  const detalle = err.response?.data;
  if (detalle?.detalle) {
    return Object.entries(detalle.detalle)
      .map(([campo, msg]) => `${campo}: ${msg}`)
      .join(" · ");
  }
  return detalle?.mensaje ?? fallback;
}

export function UsuariosPage() {
  const { usuario: actor } = useAuth();
  const actorEsDemo = actor?.esDemo === true;
  const [areas, setAreas] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [mensaje, setMensaje] = useState(null);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [credenciales, setCredenciales] = useState(null);
  const [copiado, setCopiado] = useState(false);
  const [editando, setEditando] = useState(null);
  const [formEdicion, setFormEdicion] = useState(FORM_EDICION_INICIAL);
  const [errorEdicion, setErrorEdicion] = useState(null);
  const [guardandoEdicion, setGuardandoEdicion] = useState(false);
  // Aviso inline cercano a la fila cuando el actor demo intenta una accion
  // que el backend rechazaria. Clave: id del usuario de la fila.
  const [avisosFila, setAvisosFila] = useState({});

  function motivoBloqueo(u) {
    if (!actorEsDemo) return null;
    if (u.rol === "ADMIN") return MSG_DEMO_ADMIN;
    if (u.esDemo) return MSG_DEMO_DEMO;
    return null;
  }

  function mostrarAviso(id, mensaje) {
    setAvisosFila((prev) => ({ ...prev, [id]: mensaje }));
    window.setTimeout(() => {
      setAvisosFila((prev) => {
        if (prev[id] !== mensaje) return prev;
        const sig = { ...prev };
        delete sig[id];
        return sig;
      });
    }, 6000);
  }

  async function recargar() {
    const [areasData, usuariosData] = await Promise.all([
      listarAreas(),
      listarUsuarios(),
    ]);
    setAreas(areasData);
    setUsuarios(usuariosData);
  }

  useEffect(() => {
    recargar().catch(() => setError("No se pudo cargar la información."));
  }, []);

  function actualizar(campo) {
    return (e) => setForm({ ...form, [campo]: e.target.value });
  }

  function actualizarEdicion(campo) {
    return (e) => setFormEdicion({ ...formEdicion, [campo]: e.target.value });
  }

  async function onSubmit(e) {
    e.preventDefault();
    setMensaje(null);
    setError(null);
    setCargando(true);
    try {
      const resultado = await crearUsuario({
        ...form,
        areaId: Number(form.areaId),
      });
      setCredenciales({
        contexto: "creado",
        username: resultado.usuario.username,
        nombreCompleto: resultado.usuario.nombreCompleto,
        passwordTemporal: resultado.passwordTemporal,
      });
      setCopiado(false);
      setForm(FORM_INICIAL);
      await recargar();
    } catch (err) {
      setError(extraerMensajeError(err, "No se pudo crear el usuario."));
    } finally {
      setCargando(false);
    }
  }

  async function onDesbloquear(u) {
    const motivo = motivoBloqueo(u);
    if (motivo) {
      mostrarAviso(u.id, motivo);
      return;
    }
    try {
      await desbloquearUsuario(u.id);
      await recargar();
    } catch {
      setError("No se pudo desbloquear la cuenta.");
    }
  }

  function abrirEdicion(usuario) {
    const motivo = motivoBloqueo(usuario);
    if (motivo) {
      mostrarAviso(usuario.id, motivo);
      return;
    }
    setEditando(usuario);
    setFormEdicion({
      nombreCompleto: usuario.nombreCompleto,
      email: usuario.email,
      areaId: String(usuario.areaId),
      rol: usuario.rol,
    });
    setErrorEdicion(null);
  }

  function cerrarEdicion() {
    setEditando(null);
    setFormEdicion(FORM_EDICION_INICIAL);
    setErrorEdicion(null);
  }

  async function guardarEdicion(e) {
    e.preventDefault();
    if (!editando) return;
    setErrorEdicion(null);
    setGuardandoEdicion(true);
    try {
      await actualizarUsuario(editando.id, {
        ...formEdicion,
        areaId: Number(formEdicion.areaId),
      });
      setMensaje(`Datos de ${editando.username} actualizados.`);
      cerrarEdicion();
      await recargar();
    } catch (err) {
      setErrorEdicion(
        extraerMensajeError(err, "No se pudieron guardar los cambios."),
      );
    } finally {
      setGuardandoEdicion(false);
    }
  }

  async function onResetearPassword(usuario) {
    const motivo = motivoBloqueo(usuario);
    if (motivo) {
      mostrarAviso(usuario.id, motivo);
      return;
    }
    const ok = window.confirm(
      `¿Resetear la contraseña de ${usuario.username}?\n\n` +
        "Se generará una nueva contraseña temporal. La anterior dejará de funcionar de inmediato.",
    );
    if (!ok) return;
    setError(null);
    try {
      const resultado = await resetearPasswordUsuario(usuario.id);
      setCredenciales({
        contexto: "reset",
        username: resultado.usuario.username,
        nombreCompleto: resultado.usuario.nombreCompleto,
        passwordTemporal: resultado.passwordTemporal,
      });
      setCopiado(false);
      await recargar();
    } catch (err) {
      setError(extraerMensajeError(err, "No se pudo resetear la contraseña."));
    }
  }

  async function copiarPassword() {
    if (!credenciales) return;
    try {
      await navigator.clipboard.writeText(credenciales.passwordTemporal);
      setCopiado(true);
    } catch {
      setCopiado(false);
    }
  }

  function cerrarCredenciales() {
    const contexto = credenciales?.contexto;
    const username = credenciales?.username;
    setCredenciales(null);
    setCopiado(false);
    if (contexto === "creado") {
      setMensaje(`Usuario ${username} creado correctamente.`);
    } else if (contexto === "reset") {
      setMensaje(`Contraseña de ${username} reseteada.`);
    }
  }

  const esReset = credenciales?.contexto === "reset";

  return (
    <div className="flex flex-col gap-6">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground m-0">
          Administración
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium m-0 mt-1">
          Usuarios
        </h1>
        <p className="text-muted-foreground m-0 mt-1">
          Alta, edición y desbloqueo de cuentas. La contraseña se genera al
          crear y se muestra una sola vez.
        </p>
      </header>

      {mensaje && (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-entregada/40 bg-entregada-bg/60 px-4 py-3 text-entregada"
        >
          <ShieldCheck className="size-5" aria-hidden="true" />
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
        <div className="flex items-center gap-2 mb-5">
          <UserPlus className="size-5 text-primary" aria-hidden="true" />
          <h2 className="font-serif text-xl font-medium m-0">Alta de usuario</h2>
        </div>
        <form
          onSubmit={onSubmit}
          className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5"
        >
          <div className="sm:col-span-2">
            <Label htmlFor="u-nombre">Nombre completo</Label>
            <Input
              id="u-nombre"
              type="text"
              maxLength={50}
              value={form.nombreCompleto}
              onChange={actualizar("nombreCompleto")}
              required
              className={INPUT_CLS}
            />
          </div>

          <div>
            <Label htmlFor="u-email">Correo electrónico</Label>
            <Input
              id="u-email"
              type="email"
              maxLength={120}
              value={form.email}
              onChange={actualizar("email")}
              required
              className={INPUT_CLS}
            />
          </div>

          <div>
            <Label htmlFor="u-username">Nombre de usuario</Label>
            <Input
              id="u-username"
              type="text"
              minLength={6}
              maxLength={12}
              pattern="[A-Za-z0-9._-]+"
              value={form.username}
              onChange={actualizar("username")}
              required
              className={cn(INPUT_CLS, "font-mono")}
            />
            <p className="text-xs text-muted-foreground mt-1">
              6 a 12 caracteres, sin espacios ni caracteres especiales.
            </p>
          </div>

          <div>
            <Label htmlFor="u-area">Área</Label>
            <select
              id="u-area"
              value={form.areaId}
              onChange={actualizar("areaId")}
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

          <div>
            <Label htmlFor="u-rol">Rol</Label>
            <select
              id="u-rol"
              value={form.rol}
              onChange={actualizar("rol")}
              required
              className={SELECT_CLS}
            >
              {ROLES.map((r) => (
                <option key={r.valor} value={r.valor}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 flex justify-end">
            <Button type="submit" disabled={cargando}>
              <UserPlus aria-hidden="true" />
              {cargando ? "Guardando..." : "Crear usuario"}
            </Button>
          </div>
        </form>
      </Card>

      <section className="bg-card border border-border rounded-xl overflow-hidden">
        <h2 className="font-serif text-xl font-medium m-0 px-6 py-4 border-b border-border">
          Usuarios registrados
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm border-collapse min-w-[900px]">
            <thead>
              <tr className="text-left text-muted-foreground font-mono text-[11px] uppercase tracking-[0.12em] bg-muted">
                <th className="font-medium px-4 py-3">Usuario</th>
                <th className="font-medium px-4 py-3">Nombre</th>
                <th className="font-medium px-4 py-3">Correo</th>
                <th className="font-medium px-4 py-3">Rol</th>
                <th className="font-medium px-4 py-3">Área</th>
                <th className="font-medium px-4 py-3">Estado</th>
                <th className="font-medium px-4 py-3 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    Aún no hay usuarios registrados.
                  </td>
                </tr>
              )}
              {usuarios.map((u) => {
                const motivo = motivoBloqueo(u);
                const aviso = avisosFila[u.id];
                return (
                  <tr
                    key={u.id}
                    className="border-t border-border hover:bg-accent/40 transition-colors"
                  >
                    <td className="px-4 py-3 font-mono font-medium">
                      {u.username}
                    </td>
                    <td className="px-4 py-3">{u.nombreCompleto}</td>
                    <td className="px-4 py-3 text-muted-foreground">
                      {u.email}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center px-2.5 h-6 rounded-full text-xs font-semibold whitespace-nowrap",
                          ROL_CLASES[u.rol] ?? "bg-muted text-muted-foreground",
                        )}
                      >
                        {etiquetaRol(u.rol)}
                      </span>
                    </td>
                    <td className="px-4 py-3">{u.area}</td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1.5 text-xs font-medium",
                          u.bloqueada ? "text-anulada" : "text-entregada",
                        )}
                      >
                        {u.bloqueada ? (
                          <>
                            <Lock className="size-3.5" aria-hidden="true" />
                            Bloqueada
                          </>
                        ) : (
                          <>
                            <ShieldCheck className="size-3.5" aria-hidden="true" />
                            Activa
                          </>
                        )}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1.5 justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => abrirEdicion(u)}
                          title={motivo ?? undefined}
                          aria-disabled={motivo ? true : undefined}
                          className={cn(motivo && "opacity-60 cursor-not-allowed")}
                        >
                          <Pencil aria-hidden="true" />
                          Editar
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onResetearPassword(u)}
                          title={motivo ?? undefined}
                          aria-disabled={motivo ? true : undefined}
                          className={cn(motivo && "opacity-60 cursor-not-allowed")}
                        >
                          <RefreshCw aria-hidden="true" />
                          Resetear
                        </Button>
                        {u.bloqueada && (
                          <Button
                            size="sm"
                            onClick={() => onDesbloquear(u)}
                            title={motivo ?? undefined}
                            aria-disabled={motivo ? true : undefined}
                            className={cn(motivo && "opacity-60 cursor-not-allowed")}
                          >
                            <Unlock aria-hidden="true" />
                            Desbloquear
                          </Button>
                        )}
                      </div>
                      {aviso && (
                        <p
                          role="alert"
                          className="mt-1.5 text-xs text-destructive text-right"
                        >
                          {aviso}
                        </p>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Dialog
        open={editando !== null}
        onOpenChange={(open) => !open && cerrarEdicion()}
      >
        <DialogContent>
          <form onSubmit={guardarEdicion}>
            <DialogHeader>
              <DialogTitle>Editar usuario</DialogTitle>
              <DialogDescription>
                {editando && (
                  <>
                    Usuario:{" "}
                    <span className="font-mono text-foreground">
                      {editando.username}
                    </span>
                  </>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-2">
              <div>
                <Label htmlFor="ue-nombre">Nombre completo</Label>
                <Input
                  id="ue-nombre"
                  type="text"
                  maxLength={50}
                  value={formEdicion.nombreCompleto}
                  onChange={actualizarEdicion("nombreCompleto")}
                  required
                  className="h-10 bg-card mt-1"
                />
              </div>
              <div>
                <Label htmlFor="ue-email">Correo electrónico</Label>
                <Input
                  id="ue-email"
                  type="email"
                  maxLength={120}
                  value={formEdicion.email}
                  onChange={actualizarEdicion("email")}
                  required
                  className="h-10 bg-card mt-1"
                />
              </div>
              <div>
                <Label htmlFor="ue-area">Área</Label>
                <select
                  id="ue-area"
                  value={formEdicion.areaId}
                  onChange={actualizarEdicion("areaId")}
                  required
                  className="h-10 w-full mt-1 px-3 rounded-md border border-input bg-card text-foreground text-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  <option value="">Selecciona un área</option>
                  {areas.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <Label htmlFor="ue-rol">Rol</Label>
                <select
                  id="ue-rol"
                  value={formEdicion.rol}
                  onChange={actualizarEdicion("rol")}
                  required
                  className="h-10 w-full mt-1 px-3 rounded-md border border-input bg-card text-foreground text-sm focus-visible:outline-2 focus-visible:outline-ring"
                >
                  {ROLES.map((r) => (
                    <option key={r.valor} value={r.valor}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>
              <p className="text-xs text-muted-foreground m-0">
                El nombre de usuario no puede modificarse. Para cambiar la
                contraseña usa "Resetear".
              </p>
              {errorEdicion && (
                <p className="text-sm text-destructive" role="alert">
                  {errorEdicion}
                </p>
              )}
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={cerrarEdicion}
                disabled={guardandoEdicion}
              >
                Cancelar
              </Button>
              <Button type="submit" disabled={guardandoEdicion}>
                {guardandoEdicion ? "Guardando..." : "Guardar cambios"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog
        open={credenciales !== null}
        onOpenChange={(open) => !open && cerrarCredenciales()}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {esReset ? "Contraseña reseteada" : "Usuario creado"}
            </DialogTitle>
            <DialogDescription>
              {esReset
                ? "Se generó una nueva contraseña temporal."
                : "Se creó la cuenta. La contraseña solo se muestra una vez."}
            </DialogDescription>
          </DialogHeader>
          {credenciales && (
            <div className="py-2 space-y-4">
              <p className="text-sm m-0">
                Comparte las credenciales con{" "}
                <strong>{credenciales.nombreCompleto}</strong>.
              </p>
              <div className="rounded-xl border border-dashed border-border bg-muted p-4 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    Usuario
                  </span>
                  <code className="font-mono font-medium text-primary">
                    {credenciales.username}
                  </code>
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {esReset ? "Nueva contraseña" : "Contraseña temporal"}
                  </span>
                  <code className="font-mono font-medium text-primary tracking-wider">
                    {credenciales.passwordTemporal}
                  </code>
                </div>
              </div>
              <p className="text-xs text-muted-foreground m-0">
                El usuario deberá cambiarla en su próximo inicio de sesión.
              </p>
            </div>
          )}
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={cerrarCredenciales}
            >
              Listo
            </Button>
            <Button type="button" onClick={copiarPassword}>
              <Copy aria-hidden="true" />
              {copiado ? "Copiada" : "Copiar contraseña"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
