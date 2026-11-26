const PEDIDOS_URL = "http://localhost:8085/api/pedidos";

function getHeaders() {
  const token =
    localStorage.getItem("token") ??
    JSON.parse(localStorage.getItem("sesion") ?? "{}")?.token;
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export interface PedidoItemApi {
  id: number;
  productoId: number;
  titulo: string;
  precio: number;
  cantidad: number;
}

export interface PedidoApi {
  id: number;
  fecha: string;
  cliente: string;
  email: string;
  direccion: string;
  ultimosDigitos: string;
  items: PedidoItemApi[];
  total: number;
  estado: "pendiente" | "asignado" | "en camino" | "entregado";
  repartidor: string | null;
}

export async function procesarPago(datos: {
  cliente: string;
  email: string;
  direccion: string;
  tarjeta: string;
}): Promise<PedidoApi> {
  const res = await fetch(`${PEDIDOS_URL}/pagar`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(datos),
  });
  if (!res.ok) throw new Error((await res.text()) || "Error al procesar el pago");
  return res.json();
}

export async function obtenerMisPedidos(): Promise<PedidoApi[]> {
  const res = await fetch(`${PEDIDOS_URL}/mios`, { headers: getHeaders() });
  if (!res.ok) throw new Error("Error al cargar pedidos");
  return res.json();
}

export async function obtenerTodosLosPedidos(): Promise<PedidoApi[]> {
  const res = await fetch(PEDIDOS_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error("Error al cargar todos los pedidos");
  return res.json();
}

export async function obtenerPedidosRepartidor(): Promise<PedidoApi[]> {
  const res = await fetch(`${PEDIDOS_URL}/repartidor`, { headers: getHeaders() });
  if (!res.ok) throw new Error("Error al cargar pedidos asignados");
  return res.json();
}

export async function asignarRepartidorPedido(id: number, repartidor: string): Promise<PedidoApi> {
  const res = await fetch(`${PEDIDOS_URL}/${id}/asignar`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ repartidor }),
  });
  if (!res.ok) throw new Error("Error al asignar repartidor");
  return res.json();
}

export async function actualizarEstadoPedido(id: number, estado: string): Promise<PedidoApi> {
  const res = await fetch(`${PEDIDOS_URL}/${id}/estado`, {
    method: "PATCH",
    headers: getHeaders(),
    body: JSON.stringify({ estado }),
  });
  if (!res.ok) throw new Error("Error al actualizar estado");
  return res.json();
}