import BotonProducto from "../atoms/BotonProducto";
import BotonAgregar from "../atoms/botonAgregarProducto";

interface Cardprops {
  id: number;
  nombre: string;
  descripcion: string;
  precio: number;
  stock: number;
  imagen: string;
  onAgregado?: () => void;
}

function CardProductos({ id, nombre, descripcion, precio, stock, imagen, onAgregado }: Cardprops) {
  return (
    <div className="card h-100">
      <img
        src={imagen}
        className="card-img-top img-fluid"
        alt={nombre}
        style={{ height: "200px", objectFit: "contain" }}
      />
      <div className="card-body d-flex flex-column text-center">
        <h5 className="card-title">{nombre}</h5>
        <p className="card-text">{descripcion}</p>
        <p className="card-text fw-bold">${precio.toLocaleString("es-CL")}</p>
        <p className="card-text">Stock: {stock}</p>

        <div className="mt-auto d-flex flex-wrap gap-2 justify-content-center">
          <BotonProducto
            id={id}
            titulo={nombre}
            descripcion={descripcion}
            precio={precio}
            stock={stock}
            imagen={imagen}
          />
          <BotonAgregar id={id} stock={stock} onAgregado={onAgregado} />
        </div>
      </div>
    </div>
  );
}

export default CardProductos;