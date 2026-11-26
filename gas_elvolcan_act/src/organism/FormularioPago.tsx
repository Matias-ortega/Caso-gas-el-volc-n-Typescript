import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import CampoFormularios from "../molecule/CampoFormularios";
import BotonFormulario from "../atoms/BotonFormulario";
import { obtenerCarrito, type CarritoApi } from "../api/carritoApi";
import { procesarPago, type PedidoApi } from "../api/pedidosApi";

function FormularioPago() {
  const sesion = JSON.parse(localStorage.getItem("sesion") ?? "null");
  const [carrito, setCarrito] = useState<CarritoApi | null>(null);
  const [cargando, setCargando] = useState(true);
  const [pagando, setPagando] = useState(false);

  const [direccion, setDireccion] = useState("");
  const [tarjeta, setTarjeta] = useState("");
  const [boleta, setBoleta] = useState<PedidoApi | null>(null);

  useEffect(() => {
    obtenerCarrito()
      .then(setCarrito)
      .catch(() => setCarrito(null))
      .finally(() => setCargando(false));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (direccion.trim().length < 5) return alert("Ingresa una dirección válida");
    if (!/^\d{16}$/.test(tarjeta.replace(/\s/g, ""))) return alert("La tarjeta debe tener 16 dígitos");

    try {
      setPagando(true);
      const pedidoCreado = await procesarPago({
        cliente: sesion?.nombre ?? "Cliente",
        email: sesion?.email ?? "",
        direccion: direccion.trim(),
        tarjeta,
      });
      setBoleta(pedidoCreado);
    } catch (err) {
      alert((err as Error).message);
    } finally {
      setPagando(false);
    }
  };

  if (boleta) {
    return (
      <div className="card mx-auto" style={{ maxWidth: "500px" }}>
        <div className="card-body">
          <h4 className="text-center">Gas el Volcán</h4>
          <p className="text-center mb-0">BOLETA PEDIDO #{boleta.id}</p>
          <p className="text-center text-muted">{new Date(boleta.fecha).toLocaleString("es-CL")}</p>
          <hr />
          <p className="mb-1"><strong>Cliente:</strong> {boleta.cliente}</p>
          <p className="mb-1"><strong>Dirección:</strong> {boleta.direccion}</p>
          <p className="mb-1"><strong>Pago:</strong> Tarjeta terminada en {boleta.ultimosDigitos}</p>
          <p className="mb-1"><strong>Estado:</strong> <span className="badge bg-warning text-dark">{boleta.estado}</span></p>
          <hr />
          {boleta.items.map((i) => (
            <div key={i.id} className="d-flex justify-content-between">
              <span>{i.titulo} x{i.cantidad}</span>
              <span>${(i.precio * i.cantidad).toLocaleString("es-CL")}</span>
            </div>
          ))}
          <hr />
          <h5 className="d-flex justify-content-between">
            <span>Total pagado:</span>
            <span>${boleta.total.toLocaleString("es-CL")}</span>
          </h5>
          <div className="d-flex gap-2 mt-3">
            <Link to="/pedidos" className="btn btn-success w-50">Ver mis pedidos</Link>
            <Link to="/productos" className="btn btn-primary w-50">Seguir comprando</Link>
          </div>
        </div>
      </div>
    );
  }

  if (cargando) return <p className="text-center">Cargando resumen de pago...</p>;

  if (!carrito || carrito.items.length === 0) {
    return (
      <div className="text-center">
        <h4>Tu carrito está vacío</h4>
        <Link to="/productos" className="btn btn-primary mt-2">Ver productos</Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate style={{ maxWidth: "420px" }} className="mx-auto">
      <p>Total a pagar: <strong>${carrito.total.toLocaleString("es-CL")}</strong></p>
      <CampoFormularios etiqueta="Dirección de entrega" tipo="text" nombre="direccion" valor={direccion} alCambiar={setDireccion} />
      <CampoFormularios etiqueta="Número de tarjeta" tipo="text" nombre="tarjeta" valor={tarjeta} alCambiar={setTarjeta} />
      <BotonFormulario texto={pagando ? "Procesando..." : "Pagar"} />
    </form>
  );
}

export default FormularioPago;