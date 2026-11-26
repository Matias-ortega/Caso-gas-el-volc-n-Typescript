import { useEffect, useState } from "react";
import {
  obtenerTodosLosPedidos,
  asignarRepartidorPedido,
  type PedidoApi,
} from "../api/pedidosApi";
import { obtenerUsuarios, type UsuarioApi } from "../api/adminApi";

function PanelOperador() {
  const [pedidos, setPedidos] = useState<PedidoApi[]>([]);
  const [repartidores, setRepartidores] = useState<UsuarioApi[]>([]);
  const [elegidos, setElegidos] = useState<Record<number, string>>({});
  const [cargando, setCargando] = useState(true);

  const cargar = async () => {
    try {
      const [listaPedidos, listaUsuarios] = await Promise.all([
        obtenerTodosLosPedidos(),
        obtenerUsuarios(),
      ]);
      setPedidos(listaPedidos);
      setRepartidores(
        listaUsuarios.filter((u) => u.rol?.toUpperCase() === "REPARTIDOR")
      );
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargar();
  }, []);

  const asignar = async (id: number) => {
    const email = elegidos[id] ?? pedidos.find((p) => p.id === id)?.repartidor ?? "";
    if (!email) {
      alert("Elige un repartidor");
      return;
    }
    try {
      await asignarRepartidorPedido(id, email);
      await cargar();
    } catch (e) {
      alert((e as Error).message);
    }
  };

  if (cargando) return <p className="text-center">Cargando pedidos...</p>;
  if (pedidos.length === 0) return <h4 className="text-center">No hay pedidos todavía</h4>;

  return (
    <div className="table-responsive">
      <table className="table align-middle">
        <thead>
          <tr>
            <th>N°</th>
            <th>Cliente</th>
            <th>Dirección</th>
            <th>Productos</th>
            <th>Total</th>
            <th>Estado</th>
            <th>Repartidor</th>
          </tr>
        </thead>
        <tbody>
          {pedidos.map((p) => {
            const puedeAsignar = p.estado === "pendiente" || p.estado === "asignado";
            return (
              <tr key={p.id}>
                <td>{p.id}</td>
                <td>{p.cliente}</td>
                <td>{p.direccion}</td>
                <td>
                  {p.items.map((i) => (
                    <div key={i.id}>{i.titulo} x{i.cantidad}</div>
                  ))}
                </td>
                <td>${p.total.toLocaleString("es-CL")}</td>
                <td><span className="badge text-bg-secondary">{p.estado}</span></td>
                <td>
                  {puedeAsignar ? (
                    <div className="d-flex gap-2">
                      <select
                        className="form-select form-select-sm"
                        value={elegidos[p.id] ?? p.repartidor ?? ""}
                        onChange={(e) => setElegidos({ ...elegidos, [p.id]: e.target.value })}
                      >
                        <option value="">Elegir...</option>
                        {repartidores.map((r) => {
                          const correo = r.email ?? r.correo ?? "";
                          const nombre = r.nombre ?? r.nombreCompleto ?? r.username ?? correo;
                          return (
                            <option key={r.id} value={correo}>
                              {nombre} ({correo})
                            </option>
                          );
                        })}
                      </select>
                      <button className="btn btn-primary btn-sm" onClick={() => asignar(p.id)}>
                        Enviar
                      </button>
                    </div>
                  ) : (
                    p.repartidor
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export default PanelOperador;