import { Link } from "react-router-dom";
import {
  BarChart3,
  Building2,
  FileText,
  Inbox,
  KeyRound,
  Truck,
  Users,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { cn } from "@/lib/utils";

const ACCESOS = [
  {
    id: "consulta",
    titulo: "Consultar correspondencia",
    descripcion: "Busca y filtra la correspondencia registrada.",
    ruta: "/correspondencia",
    icono: FileText,
    roles: ["ADMIN", "SUPERVISOR", "RECEPCIONISTA", "MENSAJERO"],
  },
  {
    id: "recepcion",
    titulo: "Registrar correspondencia",
    descripcion: "Da de alta un documento nuevo y genera su folio.",
    ruta: "/recepcion",
    icono: Inbox,
    roles: ["ADMIN", "RECEPCIONISTA"],
  },
  {
    id: "mis-asignaciones",
    titulo: "Mis asignaciones",
    descripcion: "Ve la correspondencia que tienes pendiente de entregar.",
    ruta: "/mis-asignaciones",
    icono: Truck,
    roles: ["ADMIN", "MENSAJERO"],
  },
  {
    id: "reportes",
    titulo: "Reportes PDF",
    descripcion: "Genera reportes formales con filtros.",
    ruta: "/reportes",
    icono: BarChart3,
    roles: ["ADMIN", "SUPERVISOR"],
  },
  {
    id: "usuarios",
    titulo: "Usuarios",
    descripcion: "Crea cuentas, resetea contraseñas y edita datos.",
    ruta: "/usuarios",
    icono: Users,
    roles: ["ADMIN"],
  },
  {
    id: "areas",
    titulo: "Áreas",
    descripcion: "Administra las dependencias destino.",
    ruta: "/areas",
    icono: Building2,
    roles: ["ADMIN"],
  },
];

const SALUDO_POR_ROL = {
  ADMIN: "Panel de administración",
  SUPERVISOR: "Consulta y reportes",
  RECEPCIONISTA: "Mostrador de recepción",
  MENSAJERO: "Rutas de entrega",
};

export function HomePage() {
  const { usuario } = useAuth();
  const accesos = ACCESOS.filter((a) => a.roles.includes(usuario?.rol));
  const saludo = SALUDO_POR_ROL[usuario?.rol] ?? "Bienvenida";

  return (
    <div className="flex flex-col gap-8 max-w-6xl">
      <header>
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground m-0">
          {saludo}
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-medium m-0 mt-1">
          Hola, {usuario?.nombreCompleto?.split(" ")[0] ?? "colega"}
        </h1>
        <p className="text-muted-foreground m-0 mt-2">
          Área:{" "}
          <span className="text-foreground font-medium">{usuario?.area}</span>
          <span className="mx-2" aria-hidden="true">
            ·
          </span>
          Rol: <span className="text-foreground font-medium">{usuario?.rol}</span>
        </p>
      </header>

      {usuario?.debeCambiarPassword && (
        <div
          role="alert"
          className="flex flex-wrap items-center gap-3 rounded-xl border border-tramite/40 bg-tramite-bg/60 px-4 py-3 text-tramite"
        >
          <KeyRound className="size-5" aria-hidden="true" />
          <span className="text-sm">
            Estás usando una contraseña temporal.
          </span>
          <Link
            to="/perfil"
            className="ml-auto text-sm font-medium underline-offset-4 hover:underline"
          >
            Cámbiala desde tu perfil →
          </Link>
        </div>
      )}

      <section>
        <h2 className="font-mono text-xs uppercase tracking-[0.2em] text-muted-foreground m-0 mb-3">
          Accesos rápidos
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accesos.map((a) => (
            <AccesoCard key={a.id} acceso={a} />
          ))}
        </div>
      </section>
    </div>
  );
}

function AccesoCard({ acceso }) {
  const Icono = acceso.icono;
  return (
    <Link
      to={acceso.ruta}
      className={cn(
        "no-underline bg-card border border-border rounded-xl p-5 flex gap-4",
        "hover:border-primary hover:shadow-md hover:-translate-y-0.5 transition",
        "focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
      )}
    >
      <div className="shrink-0 size-10 rounded-lg bg-primary/10 text-primary grid place-items-center">
        <Icono className="size-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="font-serif text-lg font-medium m-0 text-foreground">
          {acceso.titulo}
        </p>
        <p className="text-sm text-muted-foreground m-0 mt-1 leading-snug">
          {acceso.descripcion}
        </p>
      </div>
    </Link>
  );
}
