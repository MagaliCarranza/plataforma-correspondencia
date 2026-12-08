import { useEffect, useState } from "react";
import { Check, CheckCircle2, Circle, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "../context/AuthContext";
import {
  cambiarMiPassword,
  obtenerMiPerfil,
} from "../services/usuarioService";
import { cn } from "@/lib/utils";

const REGLAS_PASSWORD = [
  { id: "largo", texto: "Al menos 8 caracteres", test: (v) => v.length >= 8 },
  { id: "minuscula", texto: "Una letra minúscula", test: (v) => /[a-z]/.test(v) },
  { id: "mayuscula", texto: "Una letra mayúscula", test: (v) => /[A-Z]/.test(v) },
  { id: "numero", texto: "Un número", test: (v) => /\d/.test(v) },
  {
    id: "especial",
    texto: "Un carácter especial (!@#$%…)",
    test: (v) => /[!@#$%^&*()_+\-=[\]{};':"\\|,.<>/?~`]/.test(v),
  },
];

const FORM_INICIAL = {
  passwordActual: "",
  passwordNueva: "",
  passwordConfirmacion: "",
};

const VISIBILIDAD_INICIAL = {
  passwordActual: false,
  passwordNueva: false,
  passwordConfirmacion: false,
};

const INPUT_CLS = "h-10 bg-background pr-20 mt-1";

export function PerfilPage() {
  const { usuario, actualizarUsuario } = useAuth();
  const [perfil, setPerfil] = useState(null);
  const [form, setForm] = useState(FORM_INICIAL);
  const [visible, setVisible] = useState(VISIBILIDAD_INICIAL);
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState(null);
  const [mensaje, setMensaje] = useState(null);
  const [errorPerfil, setErrorPerfil] = useState(null);

  useEffect(() => {
    obtenerMiPerfil()
      .then(setPerfil)
      .catch(() => setErrorPerfil("No se pudo cargar tu perfil."));
  }, []);

  function actualizar(campo) {
    return (e) => setForm({ ...form, [campo]: e.target.value });
  }

  function alternarVisibilidad(campo) {
    setVisible((v) => ({ ...v, [campo]: !v[campo] }));
  }

  function todasLasReglas() {
    return REGLAS_PASSWORD.every((r) => r.test(form.passwordNueva));
  }

  function coincideConfirmacion() {
    return (
      form.passwordConfirmacion.length > 0 &&
      form.passwordNueva === form.passwordConfirmacion
    );
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setMensaje(null);

    if (!form.passwordActual) {
      setError("Debes ingresar tu contraseña actual.");
      return;
    }
    if (!todasLasReglas()) {
      setError("La nueva contraseña no cumple con todas las reglas de seguridad.");
      return;
    }
    if (!coincideConfirmacion()) {
      setError("La confirmación no coincide con la nueva contraseña.");
      return;
    }
    if (form.passwordActual === form.passwordNueva) {
      setError("La nueva contraseña debe ser distinta de la actual.");
      return;
    }

    setCargando(true);
    try {
      const actualizado = await cambiarMiPassword({
        passwordActual: form.passwordActual,
        passwordNueva: form.passwordNueva,
      });
      actualizarUsuario({
        debeCambiarPassword: actualizado.debeCambiarPassword,
      });
      setPerfil(actualizado);
      setForm(FORM_INICIAL);
      setVisible(VISIBILIDAD_INICIAL);
      setMensaje("Contraseña actualizada correctamente.");
    } catch (err) {
      const detalle = err.response?.data;
      if (detalle?.detalle) {
        setError(Object.values(detalle.detalle).join(" · "));
      } else {
        setError(detalle?.mensaje ?? "No se pudo actualizar la contraseña.");
      }
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground m-0">
          Cuenta
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium m-0 mt-1">
          Mi perfil
        </h1>
      </header>

      {errorPerfil && (
        <div
          role="alert"
          className="rounded-md border border-destructive/30 bg-destructive/10 text-destructive px-3 py-2 text-sm"
        >
          {errorPerfil}
        </div>
      )}

      <Card className="p-6 lg:p-8 gap-0">
        <h2 className="font-serif text-xl font-medium m-0 mb-4">Mis datos</h2>
        {perfil ? (
          <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 text-sm">
            <Campo titulo="Nombre completo" valor={perfil.nombreCompleto} />
            <Campo titulo="Usuario" valor={perfil.username} mono />
            <Campo titulo="Correo electrónico" valor={perfil.email} />
            <Campo titulo="Rol" valor={perfil.rol} />
            <Campo titulo="Área" valor={perfil.area} />
            <Campo
              titulo="Estado"
              valor={perfil.bloqueada ? "Bloqueada" : "Activa"}
              className={
                perfil.bloqueada ? "text-anulada" : "text-entregada"
              }
            />
          </dl>
        ) : (
          <p className="text-muted-foreground">Cargando…</p>
        )}
        <p className="text-xs text-muted-foreground m-0 mt-4">
          Si necesitas modificar tu nombre, correo o área, solicítaselo a un
          administrador.
        </p>
      </Card>

      <Card className="p-6 lg:p-8 gap-0">
        <h2 className="font-serif text-xl font-medium m-0 mb-5">
          Cambiar contraseña
        </h2>
        {usuario?.esDemo ? (
          <div
            role="status"
            className="flex items-start gap-3 rounded-xl border border-tramite/40 bg-tramite-bg/60 px-4 py-3 text-tramite"
          >
            <Info className="size-5 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="text-sm">
              <p className="m-0 font-medium">
                Las cuentas demo no pueden cambiar su contraseña.
              </p>
              <p className="m-0 mt-1 opacity-90">
                Se restablece en el reset nocturno a las 3:00 a.m.
                (America/Mexico_City).
              </p>
            </div>
          </div>
        ) : (
          <form onSubmit={onSubmit} className="space-y-5">
          <CampoPassword
            id="p-actual"
            label="Contraseña actual"
            value={form.passwordActual}
            onChange={actualizar("passwordActual")}
            visible={visible.passwordActual}
            onToggle={() => alternarVisibilidad("passwordActual")}
            autoComplete="current-password"
          />
          <CampoPassword
            id="p-nueva"
            label="Nueva contraseña"
            value={form.passwordNueva}
            onChange={actualizar("passwordNueva")}
            visible={visible.passwordNueva}
            onToggle={() => alternarVisibilidad("passwordNueva")}
            autoComplete="new-password"
          />

          <ul className="list-none m-0 p-0 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
            {REGLAS_PASSWORD.map((r) => {
              const ok = r.test(form.passwordNueva);
              const Icono = ok ? Check : Circle;
              return (
                <li
                  key={r.id}
                  className={cn(
                    "inline-flex items-center gap-2",
                    ok ? "text-entregada" : "text-muted-foreground",
                  )}
                >
                  <Icono
                    className={cn("size-3.5", !ok && "opacity-50")}
                    aria-hidden="true"
                  />
                  {r.texto}
                </li>
              );
            })}
          </ul>

          <div className="pt-4 border-t border-border">
            <CampoPassword
              id="p-conf"
              label="Confirmar nueva contraseña"
              value={form.passwordConfirmacion}
              onChange={actualizar("passwordConfirmacion")}
              visible={visible.passwordConfirmacion}
              onToggle={() => alternarVisibilidad("passwordConfirmacion")}
              autoComplete="new-password"
            />
            {form.passwordConfirmacion.length > 0 &&
              !coincideConfirmacion() && (
                <p className="text-xs text-destructive mt-1">
                  No coincide con la nueva contraseña.
                </p>
              )}
          </div>

          {mensaje && (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-entregada/40 bg-entregada-bg/60 px-3 py-2 text-entregada text-sm"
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

          <div className="flex justify-end">
            <Button type="submit" disabled={cargando}>
              {cargando ? "Guardando..." : "Actualizar contraseña"}
            </Button>
          </div>
        </form>
        )}
      </Card>
    </div>
  );
}

function Campo({ titulo, valor, className, mono }) {
  return (
    <div>
      <dt className="font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
        {titulo}
      </dt>
      <dd
        className={cn(
          "mt-0.5 ml-0",
          mono && "font-mono",
          className,
        )}
      >
        {valor ?? "—"}
      </dd>
    </div>
  );
}

function CampoPassword({
  id,
  label,
  value,
  onChange,
  visible,
  onToggle,
  autoComplete,
}) {
  return (
    <div>
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
          className={INPUT_CLS}
        />
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onToggle}
          aria-label={visible ? `Ocultar ${label}` : `Mostrar ${label}`}
          className="absolute right-1 top-1/2 -translate-y-1/2 h-8 px-2 text-muted-foreground hover:text-foreground"
        >
          {visible ? "Ocultar" : "Mostrar"}
        </Button>
      </div>
    </div>
  );
}
