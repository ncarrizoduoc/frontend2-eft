import { useState, useEffect, useCallback, useRef } from 'react'
import EntrenamientoCard from "../components/EntrenamientoCard"
import ErrorCarga from "../components/ErrorCarga"
import Spinner from "../components/Spinner";
import BotonLink from "../components/BotonLink";
import { getEntrenamientos } from "../services/entrenamientosService";


function Entrenamientos() {

    const [entrenamientos, setEntrenamientos] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const controllerRef = useRef(null);

    const ejecutarCarga = useCallback((tipoError = "") => {
        controllerRef.current?.abort();

        const controller = new AbortController();
        controllerRef.current = controller;

        getEntrenamientos(tipoError, controller.signal)
            .then((data) => {
                if (controllerRef.current === controller) {
                    setEntrenamientos(data);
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

    const cargarEntrenamientos = useCallback((tipoError = "") => {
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
        <>
            <section className="flex flex-col gap-6 p-6">
                <div className="flex flex-col md:flex-row gap-4 items-start">
                    <BotonLink/>
                    <button
                        onClick={() => cargarEntrenamientos()}
                        disabled={cargando}
                        className="inline-flex items-center rounded bg-gray-200 px-3 py-2 text-gray-900 font-semibold hover:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                        Volver a cargar
                    </button>
                    <button
                        onClick={() => cargarEntrenamientos("404")}
                        disabled={cargando}
                        className="inline-flex items-center rounded bg-gray-200 px-3 py-2 text-gray-900 font-semibold hover:bg-red-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                        Simular error 404
                    </button>
                    <button
                        onClick={() => cargarEntrenamientos("500")}
                        disabled={cargando}
                        className="inline-flex items-center rounded bg-gray-200 px-3 py-2 text-gray-900 font-semibold hover:bg-red-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                        Simular error 500
                    </button>
                </div>

                <div className="flex flex-col items-center">
                    <h1>Nuestros Entrenamientos</h1>
                    <p>Explora planes de entrenamientos. Haz clic en "Más información" para consultar detalles.</p>

                </div>

                {cargando && !error && (
                    <div role="status" className="flex flex-col items-center gap-3 text-center">
                        <p>Cargando entrenamientos...</p>
                        <Spinner/>
                    </div>
                )}

                {error && (
                    <>
                        <ErrorCarga
                            textoPrimario={"Error al cargar planes de entrenamiento. Intente más tarde"}
                            textoSecundario={`Causa del error: ${error}`}
                        />
                    </>
                )}

                {!cargando && !error && entrenamientos.length === 0 && (
                    <p >No hay planes de entrenamiento para mostrar. Intente nuevamente más tarde.</p>
                )}

                {!cargando && !error && entrenamientos.length > 0 && (
                    <div className="mx-auto grid max-w-6xl grid-cols-1 place-items-stretch gap-6 px-4 md:grid-cols-2 lg:grid-cols-3">
                        {entrenamientos.map((entrenamiento) => (
                            <EntrenamientoCard
                                key={entrenamiento.id}
                                entrenamiento={entrenamiento}
                            />
                        ))}
                    </div>
                )}
            </section>

        </>
    )

}

export default Entrenamientos