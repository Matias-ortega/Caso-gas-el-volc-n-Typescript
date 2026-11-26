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

function PanelAdmin() {
  const [productos, setProductos] = useState<ProductoBackend[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioApi[]>([]);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [precio, setPrecio] = useState("");
  const [stock, setStock] = useState("");
  const [imagen, setImagen] = useState("");
  const [error, setError] = useState("");

  const cargarTodo = async () => {
    const [listaProd, listaUsr] = await Promise.all([
      obtenerProductosAdmin(),
      obtenerUsuarios(),
    ]);
    setProductos(listaProd);
    setUsuarios(listaUsr);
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
    </div>
  );
}

export default PanelAdmin;