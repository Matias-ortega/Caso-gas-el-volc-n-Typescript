import { useEffect, useState } from "react";
import {
  crearMensaje,
  obtenerMisMensajes,
  type MensajeApi,
} from "../api/mensajesApi";

function Mensajes() {
  const sesion = JSON.parse(localStorage.getItem("sesion") ?? "null");
  const [mensajes, setMensajes] = useState<MensajeApi[]>([]);
  const [titulo, setTitulo] = useState("");
  const [body, setBody] = useState("");
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [exito, setExito] = useState("");

  const cargarMensajes = async () => {
    try {
      setCargando(true);
      const data = await obtenerMisMensajes();
      setMensajes(data);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    if (sesion) {
      cargarMensajes();
    } else {
      setCargando(false);
    }
  }, []);

  if (!sesion) {
    return (
      <h2 className="text-center mt-4">
        Debes iniciar sesión para enviar mensajes
      </h2>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setExito("");

    if (!titulo.trim() || !body.trim()) {
      setError("Debes completar el título y el mensaje.");
      return;
    }

    try {
      setEnviando(true);
      await crearMensaje({ titulo: titulo.trim(), body: body.trim() });
      setTitulo("");
      setBody("");
      setExito("Mensaje enviado correctamente al administrador.");
      await cargarMensajes();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <div className="container mt-4">
      <h1 className="text-center mb-4">CONTACTO / MIS MENSAJES</h1>

      <div className="row g-4">
        {/* Formulario para enviar mensaje */}
        <div className="col-12 col-lg-5">
          <div className="card">
            <div className="card-body">
              <h5 className="card-title mb-3">Enviar nuevo mensaje</h5>
              <form onSubmit={handleSubmit} noValidate>
                <div className="mb-3">
                  <label className="form-label">Título</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Ej: Consulta sobre despacho"
                    maxLength={200}
                    value={titulo}
                    onChange={(e) => setTitulo(e.target.value)}
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Mensaje</label>
                  <textarea
                    className="form-control"
                    rows={4}
                    placeholder="Escribe aquí tu consulta o comentario..."
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                  />
                </div>

                {error && <div className="alert alert-danger">{error}</div>}
                {exito && <div className="alert alert-success">{exito}</div>}

                <button
                  type="submit"
                  className="btn btn-dark w-100"
                  disabled={enviando}
                >
                  {enviando ? "Enviando..." : "Enviar mensaje"}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Lista de mensajes enviados y respuestas */}
        <div className="col-12 col-lg-7">
          <h5 className="mb-3">Historial de mensajes</h5>

          {cargando ? (
            <p className="text-muted">Cargando mensajes...</p>
          ) : mensajes.length === 0 ? (
            <p className="text-muted">Aún no has enviado mensajes.</p>
          ) : (
            <div className="d-flex flex-column gap-3">
              {mensajes.map((m) => (
                <div key={m.id} className="card">
                  <div className="card-body">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <h5 className="mb-0">{m.titulo}</h5>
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
                    <small className="text-muted">
                      Enviado el{" "}
                      {new Date(m.fechaCreacion).toLocaleString("es-CL")}
                    </small>

                    <p className="mt-2 mb-0">{m.body}</p>

                    {m.respuesta ? (
                      <div className="alert alert-secondary mt-3 mb-0">
                        <strong>Respuesta del Administrador:</strong>
                        <p className="mb-1 mt-1">{m.respuesta}</p>
                        {m.fechaRespuesta && (
                          <small className="text-muted">
                            Respondido el{" "}
                            {new Date(m.fechaRespuesta).toLocaleString("es-CL")}
                          </small>
                        )}
                      </div>
                    ) : (
                      <p className="text-muted fst-italic mt-3 mb-0">
                        Esperando respuesta del administrador...
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Mensajes;