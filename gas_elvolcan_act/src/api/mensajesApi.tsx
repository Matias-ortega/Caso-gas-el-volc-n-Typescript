const MENSAJES_URL = "http://localhost:8086/api/mensajes";

function getHeaders() {
  const token =
    localStorage.getItem("token") ??
    JSON.parse(localStorage.getItem("sesion") ?? "{}")?.token;
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export interface MensajeApi {
  id: number;
  usuarioId: number;
  usuarioEmail: string;
  titulo: string;
  body: string;
  respuesta: string | null;
  estado: "PENDIENTE" | "RESPONDIDO";
  fechaCreacion: string;
  fechaRespuesta: string | null;
}

export async function crearMensaje(datos: {
  titulo: string;
  body: string;
}): Promise<MensajeApi> {
  const res = await fetch(MENSAJES_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(datos),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.error ?? "Error al enviar el mensaje");
  }
  return res.json();
}

export async function obtenerMisMensajes(): Promise<MensajeApi[]> {
  const res = await fetch(`${MENSAJES_URL}/mios`, { headers: getHeaders() });
  if (!res.ok) throw new Error("Error al cargar tus mensajes");
  return res.json();
}

export async function obtenerTodosLosMensajes(): Promise<MensajeApi[]> {
  const res = await fetch(MENSAJES_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error("Error al cargar los mensajes de clientes");
  return res.json();
}

export async function responderMensaje(
  id: number,
  respuesta: string
): Promise<MensajeApi> {
  const res = await fetch(`${MENSAJES_URL}/${id}/responder`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ respuesta }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => null);
    throw new Error(err?.error ?? "Error al responder el mensaje");
  }
  return res.json();
}

export async function eliminarMensaje(id: number): Promise<void> {
  const res = await fetch(`${MENSAJES_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Error al eliminar el mensaje");
}