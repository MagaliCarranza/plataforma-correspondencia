import { Link } from "react-router-dom";
import { Mail } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CodigoBarras } from "@/components/CodigoBarras";
import { SelloEstado } from "@/components/SelloEstado";
import { useAuth } from "../context/AuthContext";

export function LandingPage() {
  const { estaAutenticado } = useAuth();

  return (
    <div className="font-sans text-foreground bg-background min-h-screen flex flex-col">
      <main className="flex-1 flex flex-wrap items-stretch">
        <section className="bg-sidebar text-sidebar-foreground-strong flex-[1_1_460px] p-10 lg:p-14 flex flex-col gap-10">
          <div className="flex items-center gap-3">
            <div className="size-10 rounded-lg border border-sidebar-foreground/25 grid place-items-center">
              <Mail className="size-[22px]" aria-hidden="true" />
            </div>
            <span className="font-serif text-xl font-semibold">
              Correspondencia
            </span>
          </div>

          <div className="max-w-md">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-sidebar-foreground m-0">
              Oficina de partes digital
            </p>
            <h1 className="font-serif text-[clamp(2rem,4vw,3rem)] font-medium leading-[1.1] m-0 mt-3">
              Cada documento, de la recepción{" "}
              <em className="text-brand not-italic">al archivo.</em>
            </h1>
            <p className="m-0 mt-6 max-w-md text-sidebar-foreground">
              Registra, distribuye, entrega y archiva con trazabilidad formal
              de cada folio.
            </p>
          </div>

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
                <span className="font-mono text-[11px] text-muted-foreground">
                  1 / 1
                </span>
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
                  <CodigoBarras
                    folio="CORR-2026-0001"
                    barras={30}
                    className="mt-2"
                  />
                </div>
              </div>
              <SelloEstado
                estado="RECIBIDA"
                fecha="23 NOV 2026"
                className="absolute right-4 bottom-5 opacity-90"
              />
            </div>
          </div>
        </section>

        <section className="flex-[1_1_400px] p-10 lg:p-14 flex flex-col justify-center gap-6 bg-background">
          <div>
            <h2 className="font-serif text-3xl font-medium m-0">
              Entra al sistema
            </h2>
            <p className="text-muted-foreground mt-2 max-w-md">
              Si estás autenticado, te llevamos a tu panel. Si no, al
              formulario de ingreso.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            {estaAutenticado ? (
              <Button asChild className="h-11 px-5">
                <Link to="/inicio">Ir a mi panel</Link>
              </Button>
            ) : (
              <Button asChild className="h-11 px-5">
                <Link to="/login">Iniciar sesión</Link>
              </Button>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t border-border px-6 py-4 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>© {new Date().getFullYear()} Sistema de Correspondencia</span>
        <span>Proyecto de titulación · Magali Carranza</span>
      </footer>
    </div>
  );
}
