import { useState, useEffect, useCallback, useRef } from 'react'
import { Link } from "react-router";
import UsuarioCard from "../components/UsuarioCard"
import ErrorCarga from "../components/ErrorCarga"
import Spinner from "../components/Spinner";
import { getUsuarios } from "../services/usuariosService";

function Usuarios() {

    const [usuarios, setUsuarios] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const controllerRef = useRef(null);

    const ejecutarCarga = useCallback((tipoError = "") => {
        controllerRef.current?.abort();

        const controller = new AbortController();
        controllerRef.current = controller;

        getUsuarios(tipoError, controller.signal)
            .then((data) => {
                if (controllerRef.current === controller) {
                    setUsuarios(Array.isArray(data) ? data : []);
                }
            })
            .catch((error) => {
                if (
                    controllerRef.current === controller &&
                    error.name !== "AbortError"
                ) {
                    setError(error.message);
                }
            })
            .finally(() => {
                if (controllerRef.current === controller) {
                    setCargando(false);
                }
            });
    }, []);

    const cargarUsuarios = useCallback((tipoError = "") => {
        setCargando(true);
        setError("");
        ejecutarCarga(tipoError);
    }, [ejecutarCarga]);

    useEffect(() => {
        ejecutarCarga();

        return () => {
            controllerRef.current?.abort();
            controllerRef.current = null;
        };
    }, [ejecutarCarga]);

    return (
        <section className="flex flex-col gap-6 p-6">
            <div className="flex flex-col md:flex-row gap-4 items-start">
                <Link
                    to="/"
                    className="inline-flex items-center rounded bg-gray-800 px-3 py-2 text-white font-semibold hover:bg-gray-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                    Volver al inicio
                </Link>
                <button
                    onClick={() => cargarUsuarios()}
                    disabled={cargando}
                    className="inline-flex items-center rounded bg-gray-200 px-3 py-2 text-gray-900 font-semibold hover:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                    Volver a cargar
                </button>
            </div>

            <div className="flex flex-col items-center">
                <h1>Nuestros Usuarios</h1>
                <p>Explora los usuarios registrados en la biblioteca. Haz clic en "Ver detalle" para consultar sus préstamos.</p>
            </div>

            {cargando && !error && (
                <div role="status" className="flex flex-col items-center gap-3 text-center">
                    <p>Cargando usuarios...</p>
                    <Spinner />
                </div>
            )}

            {error && (
                <ErrorCarga
                    textoPrimario={"Error al cargar los usuarios. Intente más tarde"}
                    textoSecundario={`Causa del error: ${error}`}
                />
            )}

            {!cargando && !error && usuarios.length === 0 && (
                <p>No hay usuarios para mostrar. Intente nuevamente más tarde.</p>
            )}

            {!cargando && !error && usuarios.length > 0 && (
                <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 px-4">
                    {usuarios.map((usuario) => (
                        <UsuarioCard
                            key={usuario.rut}
                            usuario={usuario}
                        />
                    ))}
                </div>
            )}
        </section>
    )
}

export default Usuarios
