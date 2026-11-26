import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import CampoFormularios from "../molecule/CampoFormularios";
import type { SubmitEvent } from "react";

const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:8082";

// --- TEMPORAL ---------------------------------------------------------
// Esto lo siguen usando otros archivos (por ejemplo el login). Bórralo cuando
// el login también use el backend (/api/auth/login): guardar usuarios y
// contraseñas en localStorage no es seguro.
export type Rol = "admin" | "cliente" | "repartidor" | "operador";

export interface Usuario {
  nombre: string;
  email: string;
  password: string;
  rol: Rol;
}
export const usuariosIniciales: Usuario[] = [
  { nombre: "Admin", email: "admin@volcan.cl", password: "admin123", rol: "admin" },
  { nombre: "Repartidor", email: "reparto@volcan.cl", password: "reparto123", rol: "repartidor" },
  { nombre: "Operador", email: "operador@volcan.cl", password: "operador123", rol: "operador" },
];

export function cargarUsuarios(): Usuario[] {
  const guardados: Usuario[] = JSON.parse(localStorage.getItem("usuarios") ?? "[]");

  const faltantes = usuariosIniciales.filter(
    (ini) => !guardados.some((u) => u.email === ini.email)
  );

  if (faltantes.length > 0) {
    const todos = [...guardados, ...faltantes];
    localStorage.setItem("usuarios", JSON.stringify(todos));
    return todos;
  }

  return guardados;
}
// ----------------------------------------------------------------------

function FormularioRegistro() {
  const navigate = useNavigate();
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [enviados, setEnviados] = useState(false);

  const handleSubmit = async (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (enviados) return;

    const correo = email.trim().toLowerCase();

    if (nombre.trim() === "") {
      alert("Ingrese el nombre");
      return;
    }
    if (correo === "") {
      alert("Ingrese el correo");
      return;
    }
    if (password === "") {
      alert("Ingrese la contraseña");
      return;
    }
    if (confirmar === "") {
      alert("Confirme la contraseña");
      return;
    }
    if (nombre.trim().length < 3) {
      alert("El nombre debe tener al menos 3 caracteres");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      alert("Ingresa un correo válido");
      return;
    }
    // El backend exige mínimo 8 caracteres
    if (password.length < 8) {
      alert("La contraseña debe tener al menos 8 caracteres");
      return;
    }
    if (password !== confirmar) {
      alert("Las contraseñas no coinciden");
      return;
    }

    setEnviados(true);
    try {
      const respuesta = await fetch(`${API_URL}/api/registro`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombreCompleto: nombre.trim(),
          correo,
          contraseña: password,
          // No se envía el rol: el backend asigna el rol por defecto
        }),
      });

      if (!respuesta.ok) {
        // El backend responde con un mensaje, por ejemplo "El correo ya está registrado"
        let mensaje = "No se pudo registrar la cuenta";
        try {
          const data = await respuesta.json();
          if (data?.message) mensaje = data.message;
        } catch {
          // la respuesta no traía JSON: se deja el mensaje por defecto
        }
        alert(mensaje);
        return;
      }

      alert("Cuenta creada. Ahora inicia sesión.");
      navigate("/login");
    } catch (error) {
      console.error("Error al registrarse:", error);
      alert("No se pudo conectar con el servidor");
    } finally {
      setEnviados(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <CampoFormularios etiqueta="Nombre" tipo="text" nombre="nombre" valor={nombre} alCambiar={setNombre} />
      <CampoFormularios etiqueta="Correo" tipo="email" nombre="email" valor={email} alCambiar={setEmail} />
      <CampoFormularios etiqueta="Contraseña" tipo="password" nombre="password" valor={password} alCambiar={setPassword} />
      <CampoFormularios etiqueta="Confirmar contraseña" tipo="password" nombre="confirmar" valor={confirmar} alCambiar={setConfirmar} />

      <button type="submit" className="btn btn-primary" disabled={enviados}>
        {enviados ? "Enviando..." : "Registrarme"}
      </button>

      <p className="text-center mt-3">
        ¿Ya tienes cuenta? <Link to="/login">Inicia sesión</Link>
      </p>
    </form>
  );
}

export default FormularioRegistro;