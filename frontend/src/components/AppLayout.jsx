import { useState } from "react";
import { Link, Outlet, useLocation } from "react-router-dom";
import {
  BarChart3,
  Building2,
  Check,
  FileText,
  Home,
  Inbox,
  LogOut,
  Mail,
  Menu,
  Monitor,
  Moon,
  Sun,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { BannerDemo } from "@/components/BannerDemo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useTema } from "@/hooks/useTema";
import { cn } from "@/lib/utils";

export function AppLayout() {
  const { usuario, logout } = useAuth();
  const [sidebarAbierto, setSidebarAbierto] = useState(false);

  const esAdmin = usuario?.rol === "ADMIN";
  const puedeRecepcionar = esAdmin || usuario?.rol === "RECEPCIONISTA";
  const esMensajero = esAdmin || usuario?.rol === "MENSAJERO";
  const puedeReportes = esAdmin || usuario?.rol === "SUPERVISOR";

  const principales = [
    { to: "/inicio", label: "Inicio", icono: Home },
    { to: "/correspondencia", label: "Correspondencia", icono: FileText },
    puedeRecepcionar && { to: "/recepcion", label: "Recepción", icono: Inbox },
    esMensajero && { to: "/mis-asignaciones", label: "Mis asignaciones", icono: Truck },
    puedeReportes && { to: "/reportes", label: "Reportes", icono: BarChart3 },
  ].filter(Boolean);

  const adminItems = esAdmin
    ? [
        { to: "/usuarios", label: "Usuarios", icono: Users },
        { to: "/areas", label: "Áreas", icono: Building2 },
      ]
    : [];

  const cerrarMenu = () => setSidebarAbierto(false);

  return (
    <div className="h-dvh flex flex-col overflow-hidden bg-background text-foreground font-sans">
      {usuario?.esDemo && <BannerDemo username={usuario.username} />}

      <div className="flex flex-1 min-h-0">
        <aside
          className={cn(
            "bg-sidebar text-sidebar-foreground flex flex-col p-4 w-64 shrink-0",
            "fixed inset-y-0 left-0 z-40 transition-transform duration-200",
            "lg:static lg:translate-x-0 lg:h-full",
            sidebarAbierto ? "translate-x-0" : "-translate-x-full",
          )}
          aria-label="Navegación principal"
        >
          <div className="flex items-center justify-between px-2 pt-2 shrink-0">
            <Link
              to="/inicio"
              className="flex items-center gap-2.5 no-underline"
              onClick={cerrarMenu}
            >
              <div className="size-8 rounded-lg bg-primary-foreground/10 grid place-items-center text-sidebar-foreground-strong">
                <Mail className="size-[18px]" aria-hidden="true" />
              </div>
              <span className="font-serif text-lg font-semibold text-sidebar-foreground-strong">
                Correspondencia
              </span>
            </Link>
            <button
              type="button"
              className="lg:hidden text-sidebar-foreground hover:text-sidebar-foreground-strong focus:outline-2 focus:outline-ring rounded-md"
              onClick={cerrarMenu}
              aria-label="Cerrar menú"
            >
              <X className="size-5" />
            </button>
          </div>

          <nav className="flex-1 min-h-0 overflow-y-auto flex flex-col gap-1 mt-6 -mx-1 px-1">
            {principales.map((item) => (
              <ItemNav key={item.to} item={item} onClick={cerrarMenu} />
            ))}
            {adminItems.length > 0 && (
              <>
                <p className="text-xs uppercase tracking-wider text-sidebar-foreground/80 px-3 mt-4 mb-1">
                  Administración
                </p>
                {adminItems.map((item) => (
                  <ItemNav key={item.to} item={item} onClick={cerrarMenu} />
                ))}
              </>
            )}
          </nav>

          <div className="shrink-0 mt-4 pt-4 border-t border-sidebar-foreground/15 flex flex-col gap-2">
            <Link
              to="/perfil"
              className="flex items-center gap-3 rounded-lg bg-primary-foreground/5 p-3 no-underline hover:bg-primary-foreground/10"
              onClick={cerrarMenu}
            >
              <span className="size-9 rounded-full bg-brand text-primary-foreground grid place-items-center text-sm font-semibold">
                {inicialesDe(usuario?.nombreCompleto)}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-sidebar-foreground-strong text-sm font-medium truncate">
                  {usuario?.nombreCompleto ?? "—"}
                </span>
                <span className="block text-xs text-sidebar-foreground capitalize">
                  {(usuario?.rol ?? "").toLowerCase()}
                </span>
              </span>
            </Link>
            <SelectorTema />
            <button
              type="button"
              onClick={logout}
              className="flex items-center gap-2 px-3 h-10 rounded-lg text-sidebar-foreground hover:text-sidebar-foreground-strong hover:bg-primary-foreground/5 focus:outline-2 focus:outline-ring"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Salir
            </button>
          </div>
        </aside>

        {sidebarAbierto && (
          <button
            type="button"
            aria-label="Cerrar menú"
            className="fixed inset-0 z-30 bg-black/50 lg:hidden"
            onClick={cerrarMenu}
          />
        )}

        <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <div className="lg:hidden bg-card border-b border-border px-4 py-3 flex items-center gap-3 shrink-0">
            <button
              type="button"
              className="p-2 -ml-2 rounded-md focus:outline-2 focus:outline-ring"
              onClick={() => setSidebarAbierto(true)}
              aria-label="Abrir menú"
            >
              <Menu className="size-5" />
            </button>
            <span className="font-serif text-lg font-semibold">
              Correspondencia
            </span>
          </div>
          <main className="flex-1 min-w-0 overflow-y-auto p-6 lg:p-8">
            <Outlet />
          </main>
        </div>
      </div>
    </div>
  );
}

function ItemNav({ item, onClick }) {
  const location = useLocation();
  const Icono = item.icono;
  const activo =
    location.pathname === item.to ||
    location.pathname.startsWith(`${item.to}/`);
  return (
    <Link
      to={item.to}
      onClick={onClick}
      aria-current={activo ? "page" : undefined}
      className={cn(
        "relative no-underline rounded-lg px-3 h-10 flex items-center gap-3 focus:outline-2 focus:outline-ring",
        activo
          ? "text-sidebar-foreground-strong bg-primary-foreground/10 font-medium"
          : "text-sidebar-foreground hover:text-sidebar-foreground-strong hover:bg-primary-foreground/5",
      )}
    >
      {activo && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-2 bottom-2 w-1 rounded-r bg-sidebar-indicator"
        />
      )}
      <Icono className="size-[18px]" aria-hidden="true" />
      <span>{item.label}</span>
    </Link>
  );
}

function inicialesDe(nombre) {
  if (!nombre) return "US";
  const partes = nombre.trim().split(/\s+/);
  const a = partes[0]?.[0] ?? "";
  const b = partes[1]?.[0] ?? "";
  return (a + b).toUpperCase() || "US";
}

const OPCIONES_TEMA = [
  { valor: "light", label: "Claro", Icono: Sun },
  { valor: "dark", label: "Oscuro", Icono: Moon },
  { valor: "system", label: "Sistema", Icono: Monitor },
];

function SelectorTema() {
  const { tema, setTema } = useTema();
  const actual = OPCIONES_TEMA.find((o) => o.valor === tema) ?? OPCIONES_TEMA[2];
  const IconoActual = actual.Icono;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          className="flex items-center gap-2 px-3 h-10 rounded-lg text-sidebar-foreground hover:text-sidebar-foreground-strong hover:bg-primary-foreground/5 focus:outline-2 focus:outline-ring"
          aria-label={`Tema actual: ${actual.label}. Cambiar.`}
        >
          <IconoActual className="size-4" aria-hidden="true" />
          <span>Tema</span>
          <span className="ml-auto text-xs text-sidebar-foreground">
            {actual.label}
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" side="top" className="min-w-[180px]">
        {OPCIONES_TEMA.map(({ valor, label, Icono }) => (
          <DropdownMenuItem
            key={valor}
            onSelect={() => setTema(valor)}
            className="gap-2"
          >
            <Icono className="size-4" aria-hidden="true" />
            <span className="flex-1">{label}</span>
            {valor === tema && (
              <Check className="size-4 text-primary" aria-hidden="true" />
            )}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
