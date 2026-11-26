import { useState } from "react";
import { agregarItem } from "../api/carritoApi";
interface botonAgregarProductoProps {
  id: number;
  stock: number;
  onAgregado?: () => void;
  // Props antiguas: ya no se usan, quedan opcionales para no romper otros usos
  titulo?: string;
  descripcion?: string;
  precio?: number;
  imagen?: string;
}

function BotonAgregar({ id, stock, onAgregado }: botonAgregarProductoProps) {
  const [cargando, setCargando] = useState(false);

  const handleAgregar = async () => {
    try {
      setCargando(true);
      await agregarItem(id, 1);
      onAgregado?.(); // la página recarga la lista y el stock aparece descontado
    } catch (e) {
      alert((e as Error).message); // "No hay stock suficiente", "Debes iniciar sesión", etc.
    } finally {
      setCargando(false);
    }
  };

  return (
    <button
      className="btn btn-primary"
      onClick={handleAgregar}
      disabled={stock < 1 || cargando}
    >
      {stock < 1 ? "Sin stock" : cargando ? "Agregando..." : "Agregar al carrito"}
    </button>
  );
}

export default BotonAgregar;