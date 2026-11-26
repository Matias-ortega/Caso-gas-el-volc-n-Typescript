import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CardCarrito from "../molecule/CardCarrito";
import { obtenerCarrito,cambiarCantidadItem,quitarItem,vaciarCarrito,type CarritoApi } from "../api/carritoApi";

function Carrito() {
  const [carrito, setCarrito] = useState<CarritoApi | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    obtenerCarrito()
      .then(setCarrito)
      .catch((e: Error) => setError(e.message))
      .finally(() => setCargando(false));
  }, []);

  const ejecutar = async (accion: () => Promise<CarritoApi>) => {
    try {
      setError(null);
      setCarrito(await accion());
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const cambiarCantidad = (id: number, nueva: number) =>
    ejecutar(() => cambiarCantidadItem(id, nueva));

  const eliminar = (id: number) => ejecutar(() => quitarItem(id));

  const vaciar = () => {
    if (window.confirm("¿Vaciar todo el carrito?")) ejecutar(() => vaciarCarrito());
  };

  if (cargando) return <p className="text-center mt-4">Cargando carrito...</p>;

  if (!carrito) {
    return (
      <div className="text-center mt-4">
        <div className="alert alert-warning d-inline-block">{error}</div>
        <div>
          <Link to="/login" className="btn btn-primary">Iniciar sesión</Link>
        </div>
      </div>
    );
  }

  if (carrito.items.length === 0) {
    return <h2 className="text-center mt-4">El carrito está vacío</h2>;
  }

  return (
    <div className="container-fluid px-3 px-md-4 mt-3">
      <h1 className="text-center mb-4">CARRITO</h1>

      {error && <div className="alert alert-danger text-center">{error}</div>}

      <div className="row g-4">
        <div className="col-12 col-lg-8">
          <div className="row g-3">
            {carrito.items.map((i) => (
              <div key={i.productoId} className="col-12 col-sm-6 col-xl-4">
                <CardCarrito
                  id={i.productoId}
                  titulo={i.nombre}
                  descripcion={i.descripcion}
                  precio={i.precio}
                  imagen={i.imagen}
                  cantidad={i.cantidad}
                  stock={i.stock}
                  onCambiarCantidad={cambiarCantidad}
                  onEliminar={eliminar}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="card sticky-lg-top" style={{ top: "1rem" }}>
            <div className="card-body">
              <h4 className="card-title">Resumen</h4>
              <hr />

              {carrito.items.map((i) => (
                <div key={i.productoId} className="d-flex justify-content-between mb-1 gap-2">
                  <span>{i.nombre} x{i.cantidad}</span>
                  <span>${i.subtotal.toLocaleString("es-CL")}</span>
                </div>
              ))}

              <hr />
              <p className="mb-1">Unidades: {carrito.cantidadTotal}</p>
              <h4 className="d-flex justify-content-between">
                <span>Total:</span>
                <span>${carrito.total.toLocaleString("es-CL")}</span>
              </h4>

              <Link to="/pago" className="btn btn-success w-100 mt-3">Comprar</Link>
              <button className="btn btn-outline-danger w-100 mt-2" onClick={vaciar}>
                Vaciar carrito
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Carrito;