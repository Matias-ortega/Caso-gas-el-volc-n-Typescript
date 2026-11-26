import { useEffect, useState } from "react";
import { obtenerMisPedidos, type PedidoApi } from "../api/pedidosApi";

function Pedidos() {
  const [pedidos, setPedidos] = useState<PedidoApi[]>([]);
  const [cargando, setCargando] = useState(true);

  useEffect(() => {
    obtenerMisPedidos()
      .then(setPedidos)
      .finally(() => setCargando(false));
  }, []);

  if (cargando) return <p className="text-center mt-4">Cargando pedidos...</p>;

  return (
    <div className="container mt-4">
      <h1 className="text-center mb-4">MIS PEDIDOS</h1>

      {pedidos.length === 0 ? (
        <p className="text-center text-muted">Aún no tienes pedidos realizados.</p>
      ) : (
        <div className="row g-3">
          {pedidos.map((p) => (
            <div key={p.id} className="col-12 col-md-6">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">Pedido #{p.id}</h5>
                    <span className="badge bg-info text-dark text-uppercase">{p.estado}</span>
                  </div>
                  <small className="text-muted">{new Date(p.fecha).toLocaleString("es-CL")}</small>
                  <hr />
                  <p className="mb-1"><strong>Dirección:</strong> {p.direccion}</p>
                  <ul className="list-unstyled mb-2">
                    {p.items.map((item) => (
                      <li key={item.id}>
                        • {item.titulo} x{item.cantidad} (${(item.precio * item.cantidad).toLocaleString("es-CL")})
                      </li>
                    ))}
                  </ul>
                  <h6>Total: ${p.total.toLocaleString("es-CL")}</h6>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default Pedidos;