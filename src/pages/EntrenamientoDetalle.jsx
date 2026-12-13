import { useParams, useSearchParams } from "react-router";
import { OBTENER_ENTRENAMIENTO } from "../graphql/operaciones";
import { useQuery } from "@apollo/client/react";
import Spinner from "../components/Spinner";
import BotonLink from "../components/BotonLink";
import ErrorCarga from "../components/ErrorCarga";
import EjercicioCard from "../components/EjercicioCard";
import clockIcon from "../assets/img/clock.svg";
import fireIcon from "../assets/img/fire.svg";
import calcularTotalCalorias from "../util/totalCalorias";

function EntrenamientoDetalle() {
    const { id } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const simularError = searchParams.get("error") === "graphql";

    const { data, loading, error, refetch } = useQuery(OBTENER_ENTRENAMIENTO, {
        variables: { id, simularError }
    });

    const entrenamiento = data?.entrenamiento;
    const totalCalorias = entrenamiento
        ? calcularTotalCalorias(entrenamiento.ejercicios)
        : 0;

    return (
        <section className="flex flex-col gap-6 p-6">
            <div className="flex flex-col md:flex-row gap-4 items-start">
                <BotonLink texto="Volver a Entrenamientos" link="/entrenamientos" />
                <button
                    onClick={() => {
                        setSearchParams({});
                        if (!simularError) {
                            refetch({ id, simularError: false });
                        }
                    }}
                    disabled={loading}
                    className="inline-flex items-center rounded bg-gray-200 px-3 py-2 text-gray-900 font-semibold hover:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                    Volver a cargar
                </button>
                <button
                    onClick={() => setSearchParams({ error: "graphql" })}
                    disabled={loading}
                    className="inline-flex items-center rounded bg-gray-200 px-3 py-2 text-gray-900 font-semibold hover:bg-red-800 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                    Simular error GraphQL
                </button>
            </div>

            {loading && (
                <div role="status" className="flex flex-col items-center gap-3 text-center">
                    <p>Cargando datos del entrenamiento...</p>
                    <Spinner />
                </div>
            )}

            {!loading && error && (
                <ErrorCarga
                    textoPrimario={"Error al cargar entrenamiento. Intente más tarde"}
                    textoSecundario={`Causa del error: ${error.message}`}
                />
            )}

            {!loading && !error && !entrenamiento && (
                <ErrorCarga
                    textoPrimario={"Error al cargar entrenamiento. Intente más tarde"}
                    textoSecundario={"Causa del error: No existe un entrenamiento con el ID ingresado"}
                />
            )}

            {!loading && !error && entrenamiento && (
                <div className="mx-auto w-full max-w-5xl px-6">
                    <h1>{entrenamiento.titulo}</h1>
                    <div className="mx-auto h-64 w-full overflow-hidden rounded-lg border-2 border-gray-800">
                        <img
                            src={entrenamiento.img}
                            alt={`Imagen de ${entrenamiento.titulo}`}
                            className="h-full w-full object-cover"
                        />
                    </div>

                    <div className="my-6 flex flex-col gap-3 text-start">
                        <div className="flex flex-wrap items-center gap-4">
                            <span className="inline-block rounded-full bg-gray-200 px-3 py-1 text-sm font-semibold capitalize text-gray-700">
                                {entrenamiento.categoria}
                            </span>
                            <p className="flex items-center gap-2 text-gray-700">
                                <img src={clockIcon} alt="" className="h-5 w-5" aria-hidden="true" />
                                <span>Duración total: {entrenamiento.duracion} minutos</span>
                            </p>
                        </div>
                        <p className="text-gray-700">{entrenamiento.descripcion}</p>
                    </div>

                    <div className="my-6 flex flex-col gap-4 text-start">
                        <div>
                            <h2>Ejercicios</h2>
                            <p>Completa los siguientes ejercicios para finalizar tu rutina</p>
                        </div>
                        <div className="grid grid-cols-1 gap-4">
                            {entrenamiento.ejercicios.map((ejercicio) => (
                                <EjercicioCard key={ejercicio.nombre} ejercicio={ejercicio} />
                            ))}
                        </div>
                    </div>

                    <div
                        data-cy="calorias-totales-card"
                        className="my-6 flex flex-col gap-2 rounded-xl border-2 border-gray-800 bg-gray-100 p-6 text-start"
                    >
                        <h2>Resumen del entrenamiento</h2>
                        <div className="flex items-center justify-between gap-4">
                            <p className="text-gray-700">
                                Al completar todos los ejercicios de esta rutina quemarás aproximadamente:
                            </p>
                            <p data-cy="calorias-totales" className="inline-flex shrink-0 items-center gap-2 text-2xl font-bold text-gray-900">
                                <img src={fireIcon} alt="" className="h-6 w-6" aria-hidden="true" />
                                <span>{totalCalorias} kcal</span>
                            </p>
                        </div>
                    </div>
                </div>
            )}
        </section>
    )
}

export default EntrenamientoDetalle;
