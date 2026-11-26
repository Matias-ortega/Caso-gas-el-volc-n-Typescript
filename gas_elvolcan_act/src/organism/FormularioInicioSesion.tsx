import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CampoFormularios from "../molecule/CampoFormularios";
import BotonFormulario from "../atoms/BotonFormulario";
import type { Rol } from "./FormularioRegistro";

const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:8082";

// Roles del backend -> roles que usa el resto de tu frontend
const ROL_FRONTEND: Record<string, Rol> = {
  USER: "cliente",
  ADMIN: "admin",
  REPARTIDOR: "repartidor",
  OPERADOR: "operador",
};

interface TokenPayload {
  sub: string; 
  uid: number; 
  roles: string[];
  exp: number;
}


function leerToken(token: string): TokenPayload {
  const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes)) as TokenPayload;
}

async function leerMensaje(resp: Response, porDefecto: string): Promise<string> {
  try {
    const data = await resp.json();
    return data?.message ?? porDefecto;
  } catch {
    return porDefecto;
  }
}

function FormularioInicioSesion() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (enviando) return;

    const correo = email.trim().toLowerCase();

    if (correo === "") {
      alert("Ingrese el correo");
      return;
    }
    if (password === "") {
      alert("Ingrese la contraseña");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      alert("Ingresa un correo válido");
      return;
    }

    setEnviando(true);
    try {
      // 1. Login: el backend devuelve el token JWT
      const respLogin = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo, contraseña: password }),
      });

      if (!respLogin.ok) {
        alert(
          respLogin.status === 401
            ? "Correo o contraseña incorrectos"
            : await leerMensaje(respLogin, "No se pudo iniciar sesión")
        );
        return;
      }

      const { token } = (await respLogin.json()) as { token: string };
      const payload = leerToken(token);
      const rol: Rol = ROL_FRONTEND[payload.roles[0]] ?? "cliente";

      // 2. Datos del usuario (el token no trae el nombre)
      let nombre = payload.sub;
      const respUsuario = await fetch(`${API_URL}/api/registro/${payload.uid}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (respUsuario.ok) {
        const usuario = await respUsuario.json();
        nombre = usuario.nombreCompleto ?? nombre;
      }

      // 3. Guardar sesión (mismo formato que usabas) y el token
      localStorage.setItem("token", token);
      localStorage.setItem("sesion", JSON.stringify({ nombre, email: payload.sub, rol }));

      if (rol === "admin") navigate("/admin");
      else if (rol === "repartidor") navigate("/reparto");
      else if (rol === "operador") navigate("/operador");
      else navigate("/inicio");
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      alert("No se pudo conectar con el servidor");
    } finally {
      setEnviando(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <CampoFormularios etiqueta="Correo" tipo="email" nombre="email" valor={email} alCambiar={setEmail} />
      <CampoFormularios etiqueta="Contraseña" tipo="password" nombre="password" valor={password} alCambiar={setPassword} />

      <BotonFormulario texto={enviando ? "Entrando..." : "Entrar"} />

      <p className="text-center mt-3">
        ¿No tienes cuenta? <Link to="/registro">Regístrate</Link>
      </p>
    </form>
  );
}

export default FormularioInicioSesion;