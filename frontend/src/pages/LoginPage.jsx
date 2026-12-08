import { useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CodigoBarras } from "@/components/CodigoBarras";
import { SelloEstado } from "@/components/SelloEstado";
import { useAuth } from "../context/AuthContext";
import { obtenerDemoInfo } from "../services/demoService";
import { cn } from "@/lib/utils";

const NOMBRE_ROL = {
  ADMIN: "Administrador",
  RECEPCIONISTA: "Recepcionista",
  SUPERVISOR: "Supervisor",
  MENSAJERO: "Mensajero",
};

export function LoginPage() {
  const { estaAutenticado, login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);
  const [demoInfo, setDemoInfo] = useState(null);
  const [demoCargando, setDemoCargando] = useState(null);

  useEffect(() => {
    let activo = true;
    obtenerDemoInfo()
      .then((info) => {
        if (activo && info?.habilitado) setDemoInfo(info);
      })
      .catch(() => {});
    return () => {
      activo = false;
    };
  }, []);

  if (estaAutenticado) {
    return <Navigate to="/inicio" replace />;
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);
    try {
      await login(username.trim(), password);
      navigate("/inicio", { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const mensajeApi = err.response?.data?.mensaje;
      if (status === 423) {
        setError(mensajeApi ?? "La cuenta esta bloqueada.");
      } else if (status === 401) {
        setError(mensajeApi ?? "Usuario o contraseña incorrectos.");
      } else {
        setError("Error al iniciar sesion. Intenta de nuevo.");
      }
    } finally {
      setCargando(false);
    }
  }

  async function entrarComoDemo(usernameDemo) {
    if (!demoInfo?.password) return;
    setError(null);
    setDemoCargando(usernameDemo);
    try {
      await login(usernameDemo, demoInfo.password);
      navigate("/inicio", { replace: true });
    } catch (err) {
      const mensajeApi = err.response?.data?.mensaje;
      setError(mensajeApi ?? "No se pudo entrar con la cuenta demo.");
    } finally {
      setDemoCargando(null);
    }
  }

  return (
    <div className="font-sans text-foreground bg-background min-h-screen flex flex-wrap">
      <section className="bg-sidebar text-sidebar-foreground-strong flex-[1_1_460px] p-10 lg:p-14 flex flex-col gap-10 overflow-hidden">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-lg border border-sidebar-foreground/25 grid place-items-center">
            <Mail className="size-[22px]" aria-hidden="true" />
          </div>
          <span className="font-serif text-xl font-semibold">Correspondencia</span>
        </div>

        <div className="max-w-md">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-sidebar-foreground m-0">
            Oficina de partes digital
          </p>
          <h1 className="font-serif text-[clamp(2rem,4vw,2.75rem)] font-medium leading-[1.1] m-0 mt-3">
            Cada documento, de la recepción{" "}
            <em className="text-brand not-italic">al archivo.</em>
          </h1>
        </div>

        <IlustracionAcuse />
      </section>

      <section className="flex-[1.2_1_520px] p-8 lg:p-14 flex items-center justify-center bg-background">
        <div className="w-full max-w-[520px] space-y-6">
          <Card className="p-8 py-8 gap-0">
            <h2 className="font-serif text-3xl font-medium m-0">Iniciar sesión</h2>
            <p className="text-muted-foreground mt-1 mb-6">
              Ingresa con tu usuario institucional.
            </p>
            <form onSubmit={onSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="usuario">Usuario</Label>
                <Input
                  id="usuario"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  autoComplete="username"
                  required
                  className="h-11 bg-card"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="password">Contraseña</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={passwordVisible ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="current-password"
                    required
                    className="h-11 pr-20 bg-card"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-9 px-2 text-muted-foreground hover:text-foreground"
                    onClick={() => setPasswordVisible((v) => !v)}
                    aria-label={
                      passwordVisible ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                  >
                    {passwordVisible ? "Ocultar" : "Mostrar"}
                  </Button>
                </div>
              </div>

              {error && (
                <div
                  role="alert"
                  className="rounded-md border border-destructive/30 bg-destructive/10 text-destructive px-3 py-2 text-sm"
                >
                  {error}
                </div>
              )}

              <Button
                type="submit"
                disabled={cargando}
                className="w-full h-11"
              >
                {cargando ? "Ingresando..." : "Entrar"}
              </Button>
            </form>
          </Card>

          {demoInfo && (
            <div>
              <div className="flex items-center gap-3 mb-3">
                <span
                  aria-hidden="true"
                  className="h-px flex-1 border-t-2 border-dashed border-slate/50"
                />
                <span className="font-mono text-xs uppercase tracking-[0.15em]">
                  Explora la demo
                </span>
                <span
                  aria-hidden="true"
                  className="h-px flex-1 border-t-2 border-dashed border-slate/50"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {demoInfo.usuarios.map((u) => (
                  <TarjetaDemo
                    key={u.username}
                    usuario={u}
                    onClick={() => entrarComoDemo(u.username)}
                    cargando={demoCargando === u.username}
                    disabled={demoCargando !== null}
                  />
                ))}
              </div>

              <p className="text-sm text-muted-foreground mt-3 m-0">
                Los datos de la demo se reinician cada noche a las 3:00 a.m.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

function TarjetaDemo({ usuario, onClick, cargando, disabled }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "text-left bg-card rounded-xl border border-border flex overflow-hidden transition",
        "hover:border-primary hover:shadow-md hover:-translate-y-0.5",
        "focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
        "disabled:opacity-60 disabled:hover:translate-y-0 disabled:hover:shadow-none",
      )}
    >
      <span aria-hidden="true" className="w-1.5 shrink-0 bg-primary" />
      <span className="p-4 block flex-1">
        <span className="block font-mono text-[11px] text-muted-foreground">
          {usuario.username}
        </span>
        <span className="block font-serif text-lg font-medium mt-0.5">
          {NOMBRE_ROL[usuario.rol] ?? usuario.rol}
        </span>
        <span className="block text-sm text-muted-foreground leading-snug mt-1">
          {cargando ? "Entrando..." : usuario.descripcion}
        </span>
      </span>
    </button>
  );
}

function IlustracionAcuse() {
  return (
    <div
      aria-hidden="true"
      className="relative mt-auto mx-auto w-full max-w-[420px] py-6"
    >
      <div className="absolute inset-x-6 top-10 h-48 rounded-xl bg-primary-foreground/5 border border-primary-foreground/10 rotate-[4deg]" />
      <div className="relative bg-card text-card-foreground rounded-xl shadow-2xl -rotate-2 overflow-hidden">
        <div className="flex justify-between items-center px-5 py-3 border-b-2 border-dashed border-border">
          <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
            Acuse de recepción
          </span>
          <span className="font-mono text-[11px] text-muted-foreground">1 / 1</span>
        </div>
        <div className="px-5 py-4 grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="m-0 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              De
            </p>
            <p className="m-0 font-medium mt-0.5">Juzgado 5.º Civil</p>
          </div>
          <div>
            <p className="m-0 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Para
            </p>
            <p className="m-0 font-medium mt-0.5">Jurídico</p>
          </div>
        </div>
        <div className="px-5 pb-5 flex items-end justify-between gap-4">
          <div>
            <p className="m-0 font-mono text-2xl font-semibold tracking-tight text-primary">
              CORR-2026-0001
            </p>
            <CodigoBarras folio="CORR-2026-0001" barras={30} className="mt-2" />
          </div>
        </div>
        <SelloEstado
          estado="RECIBIDA"
          fecha="23 NOV 2026"
          className="absolute right-4 bottom-5 opacity-90"
        />
      </div>
    </div>
  );
}
