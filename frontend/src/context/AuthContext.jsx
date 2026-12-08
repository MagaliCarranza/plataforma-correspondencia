import { createContext, useContext, useState } from "react";
import { login as loginRequest } from "../services/authService";

const AuthContext = createContext(null);

/**
 * Decodifica el payload del JWT (base64url) y comprueba que `exp` siga vigente.
 * Si el token ya expiró, el estado autenticado basado en localStorage es mentira:
 * el proximo request al backend devolveria 401. Mejor limpiarlo al arrancar.
 */
function tokenVigente(token) {
  if (!token) return false;
  try {
    const partes = token.split(".");
    if (partes.length !== 3) return false;
    const payload = partes[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = payload + "=".repeat((4 - (payload.length % 4)) % 4);
    const datos = JSON.parse(atob(padded));
    if (typeof datos.exp !== "number") return false;
    return datos.exp * 1000 > Date.now();
  } catch {
    return false;
  }
}

function leerUsuarioGuardado() {
  const token = localStorage.getItem("token");
  if (!tokenVigente(token)) {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    return null;
  }
  const raw = localStorage.getItem("usuario");
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(leerUsuarioGuardado);

  async function login(username, password) {
    const data = await loginRequest(username, password);
    const perfil = {
      username: data.username,
      nombreCompleto: data.nombreCompleto,
      rol: data.rol,
      area: data.area,
      debeCambiarPassword: data.debeCambiarPassword,
      esDemo: data.esDemo === true,
    };
    localStorage.setItem("token", data.token);
    localStorage.setItem("usuario", JSON.stringify(perfil));
    setUsuario(perfil);
    return perfil;
  }

  function logout() {
    localStorage.removeItem("token");
    localStorage.removeItem("usuario");
    setUsuario(null);
  }

  function actualizarUsuario(cambios) {
    setUsuario((actual) => {
      if (!actual) return actual;
      const actualizado = { ...actual, ...cambios };
      localStorage.setItem("usuario", JSON.stringify(actualizado));
      return actualizado;
    });
  }

  const valor = {
    usuario,
    estaAutenticado: !!usuario,
    tieneRol: (rol) => usuario?.rol === rol,
    login,
    logout,
    actualizarUsuario,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth debe usarse dentro de <AuthProvider>");
  return ctx;
}
