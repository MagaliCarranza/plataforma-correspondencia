/**
 * Banda superior que avisa de la cuenta demo y el reinicio nocturno.
 * Pensada para montar dentro del AppLayout cuando `usuario.esDemo` sea true.
 */
export function BannerDemo({ username }) {
  return (
    <div className="bg-primary-dark text-sidebar-foreground px-6 py-2 font-mono text-xs uppercase tracking-[0.12em] flex flex-wrap items-center justify-center gap-x-2">
      <span className="inline-flex items-center gap-1.5 font-medium text-sidebar-foreground-strong">
        <span
          aria-hidden="true"
          className="size-1.5 rounded-full bg-sidebar-indicator"
        />
        Modo demo
      </span>
      <span>
        Cuenta{" "}
        <span className="text-sidebar-foreground-strong">
          {username ?? "demo"}
        </span>{" "}
        · se reinicia cada noche a las 3:00 a.m.
      </span>
    </div>
  );
}
