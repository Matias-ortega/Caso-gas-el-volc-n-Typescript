const REGISTRO_URL = "http://localhost:8082/api/registro";
const PRODUCTOS_URL = "http://localhost:8083/api/productos";

function getHeaders() {
  const token =
    localStorage.getItem("token") ??
    JSON.parse(localStorage.getItem("sesion") ?? "{}")?.token;
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

export interface UsuarioApi {
  id: number;
  nombre?: string;
  nombreCompleto?: string;
  username?: string;
  email?: string;
  correo?: string;
  rol: "USER" | "ADMIN" | "OPERADOR" | "REPARTIDOR";
}

export interface ProductoBackend {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  imagen: string;
}

export async function obtenerUsuarios(): Promise<UsuarioApi[]> {
  const res = await fetch(REGISTRO_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error("Error al cargar usuarios");
  return res.json();
}

export async function cambiarRolUsuario(id: number, rol: string): Promise<UsuarioApi> {
  const res = await fetch(`${REGISTRO_URL}/${id}/rol`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({ rol }),
  });
  if (!res.ok) throw new Error("Error al cambiar el rol");
  return res.json();
}

export async function obtenerProductosAdmin(): Promise<ProductoBackend[]> {
  const res = await fetch(PRODUCTOS_URL, { headers: getHeaders() });
  if (!res.ok) throw new Error("Error al cargar productos");
  return res.json();
}

export async function crearProductoAdmin(prod: Omit<ProductoBackend, "id">): Promise<ProductoBackend> {
  const res = await fetch(PRODUCTOS_URL, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(prod),
  });
  if (!res.ok) throw new Error("Error al crear producto");
  return res.json();
}

export async function actualizarProductoAdmin(id: number, prod: Omit<ProductoBackend, "id">): Promise<ProductoBackend> {
  const res = await fetch(`${PRODUCTOS_URL}/${id}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(prod),
  });
  if (!res.ok) throw new Error("Error al actualizar producto");
  return res.json();
}

export async function eliminarProductoAdmin(id: number): Promise<void> {
  const res = await fetch(`${PRODUCTOS_URL}/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!res.ok) throw new Error("Error al eliminar producto");
}