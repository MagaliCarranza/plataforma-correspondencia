import { useCallback, useEffect, useState } from "react";

const CLAVE = "tema";
const VALORES = ["light", "dark", "system"];

function leerPreferencia() {
  try {
    const v = localStorage.getItem(CLAVE);
    if (VALORES.includes(v)) return v;
  } catch {
    /* localStorage no disponible: cae al default */
  }
  return "system";
}

function aplicarDark(esOscuro) {
  document.documentElement.classList.toggle("dark", esOscuro);
}

function efectivoOscuro(preferencia) {
  if (preferencia === "dark") return true;
  if (preferencia === "light") return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

/**
 * Gestiona la preferencia de tema (light/dark/system). La preferencia inicial
 * se aplica antes del primer render por el script inline de index.html, asi
 * que este hook solo lee lo guardado y reacciona a cambios posteriores.
 */
export function useTema() {
  const [tema, setTemaState] = useState(leerPreferencia);

  const setTema = useCallback((nuevo) => {
    if (!VALORES.includes(nuevo)) return;
    try {
      localStorage.setItem(CLAVE, nuevo);
    } catch {
      /* ignorar */
    }
    setTemaState(nuevo);
    aplicarDark(efectivoOscuro(nuevo));
  }, []);

  useEffect(() => {
    if (tema !== "system") return;
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    aplicarDark(mq.matches);
    const handler = (e) => aplicarDark(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [tema]);

  return { tema, setTema };
}
