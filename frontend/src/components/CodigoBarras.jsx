import { cn } from "@/lib/utils";

const anchos = { 1: "w-px", 2: "w-[2px]", 3: "w-[4px]" };

// Convierte el folio en un patron reproducible de 1/2/4 pixeles por barra.
// Mismo folio -> mismo patron, siempre.
function patronPara(folio, n) {
  const salida = new Array(n);
  for (let i = 0; i < n; i++) {
    const caracter = folio.charCodeAt(i % folio.length);
    salida[i] = ((caracter + i * 31) % 3) + 1;
  }
  return salida;
}

/**
 * Decoracion visual. Las barras usan `bg-foreground` para que el contraste
 * sea correcto tanto en tema claro como oscuro.
 */
export function CodigoBarras({ folio, barras = 32, className }) {
  const patron = patronPara(folio ?? "CORR", barras);
  return (
    <div
      className={cn("flex items-end gap-[2px] h-9", className)}
      aria-hidden="true"
    >
      {patron.map((n, i) => (
        <span
          key={i}
          className={cn("h-full bg-foreground", anchos[n])}
        />
      ))}
    </div>
  );
}
