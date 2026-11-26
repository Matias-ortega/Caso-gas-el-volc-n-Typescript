import CardProductos from "../molecule/CardProducto";
import { useEffect, useState } from "react";

export interface Producto {
  id: number;
  titulo: string;
  descripcion: string;
  precio: number;
  stock: number;
  imagen: string;
}

interface ProductoApi {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  imagen: string;
}

const API_URL =
  import.meta.env.VITE_API_PRODUCTOS_URL ?? "http://localhost:8083/api/productos";

// ... deja aquí tu arreglo productosIniciales tal cual lo tenías ...
export const productosIniciales: Producto[] = [ /* ...los 14 productos... */ ];

function Productos() {
  const [productos, setProductos] = useState<ProductoApi[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [recarga, setRecarga] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    const timeout = setTimeout(async () => {
      try {
        setCargando(true);
        setError(null);

        const url = busqueda.trim()
          ? `${API_URL}?nombre=${encodeURIComponent(busqueda.trim())}`
          : API_URL;

        const resp = await fetch(url, { signal: controller.signal });
        if (!resp.ok) throw new Error(`Error ${resp.status}`);

        const data = await resp.json();
        setProductos(
          data.map((p: any): ProductoApi => ({
            id: p.id,
            nombre: p.nombre ?? p.titulo ?? "",
            descripcion: p.descripcion ?? "",
            precio: p.precio,
            stock: p.stock,
            imagen: p.imagen ?? p.imagenUrl ?? p.urlImagen ?? "",
          }))
        );
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
        console.error(e);
        setError("No se pudieron cargar los productos desde el servidor.");

        // Respaldo local
        setProductos(
          productosIniciales
            .filter((p) => p.titulo.toLowerCase().includes(busqueda.trim().toLowerCase()))
            .map((p) => ({
              id: p.id,
              nombre: p.titulo,
              descripcion: p.descripcion,
              precio: p.precio,
              stock: p.stock,
              imagen: p.imagen,
            }))
        );
      } finally {
        setCargando(false);
      }
    }, 300);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [busqueda, recarga]);

  return (
    <div className="container-fluid px-3 px-md-4 mt-3">
      <h1 className="text-center mb-4">PRODUCTOS</h1>

      <div className="row justify-content-center mb-4">
        <div className="col-12 col-md-6">
          <input
            type="text"
            className="form-control"
            placeholder="Buscar producto por nombre..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
          />
        </div>
      </div>

      {error && <div className="alert alert-warning text-center">{error}</div>}

      {cargando ? (
        <p className="text-center">Cargando productos...</p>
      ) : productos.length === 0 ? (
        <p className="text-center">No se encontraron productos.</p>
      ) : (
        <div className="row g-3">
          {productos.map((p) => (
            <div key={p.id} className="col-12 col-md-6 col-lg-4 col-xl-3">
              <CardProductos {...p} onAgregado={() => setRecarga((r) => r + 1)} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Productos;