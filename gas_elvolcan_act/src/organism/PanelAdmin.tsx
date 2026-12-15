import { useEffect, useState } from "react";
import CampoFormularios from "../molecule/CampoFormularios";
import BotonFormulario from "../atoms/BotonFormulario";
import {
  obtenerProductosAdmin,
  crearProductoAdmin,
  actualizarProductoAdmin,
  eliminarProductoAdmin,
  obtenerUsuarios,
  cambiarRolUsuario,
  type ProductoBackend,
  type UsuarioApi,
} from "../api/adminApi";
import {
  obtenerTodosLosMensajes,
  responderMensaje,
  eliminarMensaje,
  type MensajeApi,
} from "../api/mensajesApi";

function PanelAdmin() {
  const [productos, setProductos] = useState<ProductoBackend[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioApi[]>([]);
  const [mensajes, setMensajes] = useState<MensajeApi[]>([]);
  const [respuestasTexto, setRespuestasTexto] = useState<Record<number, string>>({});

  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [imagen, setImagen] = useState("");
  const [error, setError] = useState("");

  const cargarTodo = async () => {
    const [listaProd, listaUsr, listaMsg] = await Promise.all([
      obtenerProductosAdmin(),
      obtenerUsuarios(),
      obtenerTodosLosMensajes().catch(() => [] as MensajeApi[]),
    ]);
    setProductos(listaProd);
    setUsuarios(listaUsr);
    setMensajes(listaMsg);
  };

  useEffect(() => {
    cargarTodo();
  }, []);

  const limpiar = () => {
    setEditandoId(null);
    setTitulo("");
    setDescripcion("");
    setPrecio("");
    setStock("");
    setImagen("");
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!titulo.trim() || !descripcion.trim() || !precio || !stock || !imagen.trim()) {
      setError("Completa todos los campos");
      return;
    }
    if (Number(precio) <= 0) {
      setError("El precio debe ser mayor a 0");
      return;
    }
    if (!Number.isInteger(Number(stock)) || Number(stock) < 0) {
      setError("El stock debe ser un número entero (0 o más)");
      return;
    }

    const datos = {
      nombre: titulo.trim(),
      descripcion: descripcion.trim(),
      precio: Number(precio),
      stock: Number(stock),
      imagen: imagen.trim(),
    };

    try {
      if (editandoId !== null) {
        await actualizarProductoAdmin(editandoId, datos);
      } else {
        await crearProductoAdmin(datos);
      }
      limpiar();
      await cargarTodo();
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const editar = (p: ProductoBackend) => {
    setEditandoId(p.id);
    setTitulo(p.nombre);
    setDescripcion(p.descripcion);
    setPrecio(String(p.precio));
    setStock(String(p.stock));
    setImagen(p.imagen);
    setError("");
  };

  const eliminar = async (id: number) => {
    if (!confirm("¿Eliminar este producto?")) return;
    await eliminarProductoAdmin(id);
    if (editandoId === id) limpiar();
    await cargarTodo();
  };

  const handleCambioRol = async (usuarioId: number, nuevoRol: string) => {
    try {
      await cambiarRolUsuario(usuarioId, nuevoRol);
      await cargarTodo();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleResponderMensaje = async (id: number) => {
    const texto = (respuestasTexto[id] ?? "").trim();
    if (!texto) {
      alert("Escribe una respuesta antes de enviar.");
      return;
    }
    try {
      await responderMensaje(id, texto);
      setRespuestasTexto((prev) => ({ ...prev, [id]: "" }));
      await cargarTodo();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const handleEliminarMensaje = async (id: number) => {
    if (!confirm("¿Eliminar este mensaje?")) return;
    try {
      await eliminarMensaje(id);
      await cargarTodo();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  return (
    <div>
      <div className="row">
        <div className="col-lg-4 mb-4">
          <h5>{editandoId !== null ? `Editando producto ${editandoId}` : "Agregar producto"}</h5>
          <form onSubmit={handleSubmit} noValidate>
            <CampoFormularios etiqueta="Título" tipo="text" nombre="titulo" valor={titulo} alCambiar={setTitulo} />
            <CampoFormularios etiqueta="Descripción" tipo="text" nombre="descripcion" valor={descripcion} alCambiar={setDescripcion} />
            <CampoFormularios etiqueta="Precio" tipo="number" nombre="precio" valor={precio} alCambiar={setPrecio} />
            <CampoFormularios etiqueta="Stock" tipo="number" nombre="stock" valor={stock} alCambiar={setStock} />
            <CampoFormularios etiqueta="Imagen (ruta)" tipo="text" nombre="imagen" valor={imagen} alCambiar={setImagen} />

            {error && <div className="alert alert-danger">{error}</div>}
            <BotonFormulario texto={editandoId !== null ? "Guardar cambios" : "Agregar"} />
            {editandoId !== null && (
              <button type="button" className="btn btn-secondary w-100 mt-2" onClick={limpiar}>
                Cancelar
              </button>
            )}
          </form>
        </div>

        <div className="col-lg-8">
          <div className="table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Imagen</th>
                  <th>Título</th>
                  <th>Precio</th>
                  <th>Stock</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {productos.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <img src={p.imagen} alt={p.nombre} style={{ height: 40, width: 40, objectFit: "contain" }} />
                    </td>
                    <td>{p.nombre}</td>
                    <td>${p.precio.toLocaleString("es-CL")}</td>
                    <td>{p.stock}</td>
                    <td className="text-end">
                      <button className="btn btn-outline-primary btn-sm me-2" onClick={() => editar(p)}>
                        Editar
                      </button>
                      <button className="btn btn-outline-danger btn-sm" onClick={() => eliminar(p.id)}>
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <hr className="my-5" />
      <h2 className="text-center mb-4">ADMINISTRAR ROLES DE USUARIOS</h2>
      <div className="table-responsive">
        <table className="table align-middle">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Email</th>
              <th>Rol actual</th>
              <th>Cambiar rol</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td>{u.id}</td>
                <td>{u.nombre ?? u.nombreCompleto ?? u.username ?? "-"}</td>
                <td>{u.email ?? u.correo ?? "-"}</td>
                <td><span className="badge text-bg-dark">{u.rol}</span></td>
                <td style={{ maxWidth: "200px" }}>
                  <select
                    className="form-select form-select-sm"
                    value={u.rol}
                    onChange={(e) => handleCambioRol(u.id, e.target.value)}
                  >
                    <option value="USER">USER (Cliente)</option>
                    <option value="OPERADOR">OPERADOR</option>
                    <option value="REPARTIDOR">REPARTIDOR</option>
                    <option value="ADMIN">ADMIN</option>
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <hr className="my-5" />
      <h2 className="text-center mb-4">MENSAJES DE CLIENTES</h2>
      {mensajes.length === 0 ? (
        <p className="text-center text-muted mb-5">No hay mensajes de clientes.</p>
      ) : (
        <div className="row g-3 mb-5">
          {mensajes.map((m) => (
            <div key={m.id} className="col-12 col-md-6">
              <div className="card h-100">
                <div className="card-body">
                  <div className="d-flex justify-content-between align-items-center">
                    <h5 className="mb-0">
                      #{m.id} - {m.titulo}
                    </h5>
                    <span
                      className={`badge ${
                        m.estado === "RESPONDIDO"
                          ? "bg-success"
                          : "bg-warning text-dark"
                      }`}
                    >
                      {m.estado}
                    </span>
                  </div>
                  <small className="text-muted d-block mb-2">
                    De: <strong>{m.usuarioEmail}</strong> •{" "}
                    {new Date(m.fechaCreacion).toLocaleString("es-CL")}
                  </small>

                  <p className="mb-3">{m.body}</p>

                  {m.respuesta && (
                    <div className="alert alert-secondary py-2">
                      <strong>Respuesta enviada:</strong> {m.respuesta}
                    </div>
                  )}

                  <div className="input-group input-group-sm mt-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder={
                        m.respuesta
                          ? "Actualizar respuesta..."
                          : "Escribe una respuesta para el cliente..."
                      }
                      value={respuestasTexto[m.id] ?? ""}
                      onChange={(e) =>
                        setRespuestasTexto((prev) => ({
                          ...prev,
                          [m.id]: e.target.value,
                        }))
                      }
                    />
                    <button
                      className="btn btn-dark"
                      type="button"
                      onClick={() => handleResponderMensaje(m.id)}
                    >
                      Responder
                    </button>
                    <button
                      className="btn btn-outline-danger"
                      type="button"
                      onClick={() => handleEliminarMensaje(m.id)}
                    >
                      Eliminar
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default PanelAdmin;