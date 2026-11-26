const API_URL =
  import.meta.env.VITE_API_CARRITO_URL ?? "http://localhost:8084/api/carrito";

export interface ItemCarritoApi {
  productoId: number;
  nombre: string;
  descripcion: string;
  imagen: string;
  precio: number;
  stock: number;
  cantidad: number;
  subtotal: number;
}

export interface CarritoApi {
  items: ItemCarritoApi[];
  cantidadTotal: number;
  total: number;
}

const getToken = () => localStorage.getItem("token");

async function request(path: string, options: RequestInit = {}): Promise<CarritoApi> {
  const token = getToken();
  if (!token) throw new Error("Debes iniciar sesión para usar el carrito");

  const resp = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  if (!resp.ok) {
    const err = await resp.json().catch(() => null);
    if (resp.status === 401) throw new Error("Tu sesión expiró, inicia sesión nuevamente");
    throw new Error(err?.mensaje ?? `Error ${resp.status}`);
  }
  return resp.json();
}

export const obtenerCarrito = () => request("");

export const agregarItem = (productoId: number, cantidad = 1) =>
  request("/items", { method: "POST", body: JSON.stringify({ productoId, cantidad }) });

export const cambiarCantidadItem = (productoId: number, cantidad: number) =>
  request(`/items/${productoId}`, { method: "PUT", body: JSON.stringify({ cantidad }) });

export const quitarItem = (productoId: number) =>
  request(`/items/${productoId}`, { method: "DELETE" });

export const vaciarCarrito = () => request("", { method: "DELETE" });