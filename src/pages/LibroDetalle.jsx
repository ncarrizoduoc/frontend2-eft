import { Link, useParams, useSearchParams } from "react-router";
import { OBTENER_LIBRO } from "../graphql/operaciones";
import { useQuery } from "@apollo/client/react";
import Spinner from "../components/Spinner";
import ErrorCarga from "../components/ErrorCarga";
import PrestamoCard from "../components/PrestamoCard";

function LibroDetalle() {
    const { isbn } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const simularError = searchParams.get("error") === "graphql";

    const { data, loading, error, refetch } = useQuery(OBTENER_LIBRO, {
        variables: { isbn, simularError }
    });

    const libro = data?.libro;
    const prestamos = libro?.prestamos ?? [];
    const unidadesPrestadas = prestamos.length;
    const unidadesDisponibles = libro
        ? Math.max(0, libro.stock - unidadesPrestadas)
        : 0;

    return (
        <section className="flex flex-col gap-6 p-6">
            <div className="flex flex-col md:flex-row gap-4 items-start">
                <Link
                    to="/libros"
                    className="inline-flex items-center rounded bg-gray-800 px-3 py-2 text-white font-semibold hover:bg-gray-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                    Volver a Libros
                </Link>
                <button
                    onClick={() => {
                        setSearchParams({});
                        if (!simularError) {
                            refetch({ isbn, simularError: false });
                        }
                    }}
                    disabled={loading}
                    className="inline-flex items-center rounded bg-gray-200 px-3 py-2 text-gray-900 font-semibold hover:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                    Volver a cargar
                </button>
            </div>

            {loading && (
                <div role="status" className="flex flex-col items-center gap-3 text-center">
                    <p>Cargando datos del libro...</p>
                    <Spinner />
                </div>
            )}

            {!loading && error && (
                <ErrorCarga
                    textoPrimario={"Error al cargar el libro. Intente más tarde"}
                    textoSecundario={`Causa del error: ${error.message}`}
                />
            )}

            {!loading && !error && !libro && (
                <ErrorCarga
                    textoPrimario={"Error al cargar el libro. Intente más tarde"}
                    textoSecundario={"Causa del error: No existe un libro con el ISBN ingresado"}
                />
            )}

            {!loading && !error && libro && (
                <div className="mx-auto w-full max-w-5xl px-6">
                    <h1>{libro.nombre}</h1>

                    <div className="my-6 grid grid-cols-1 items-start gap-8 rounded-xl border-2 border-gray-800 bg-gray-50 p-6 text-start md:grid-cols-[auto_1fr]">
                        <div className="mx-auto h-60 w-60 shrink-0 overflow-hidden rounded-lg border-2 border-gray-400 bg-gray-100 md:mx-0">
                            <img
                                src={libro.url}
                                alt={`Imagen de ${libro.nombre}`}
                                className="h-full w-full object-cover"
                            />
                        </div>

                        <div className="flex min-w-0 flex-col justify-between gap-4">
                            <div className="flex flex-col gap-2">
                                <div className="flex flex-wrap items-center gap-3">
                                    <span className="inline-block rounded-full bg-gray-200 px-3 py-1 text-sm font-semibold text-gray-800">
                                        {libro.genero}
                                    </span>
                                    <span className="text-sm font-medium text-gray-600">
                                        ISBN: {libro.isbn}
                                    </span>
                                </div>
                                <p className="text-base text-gray-800">
                                    <span className="font-semibold">Autor:</span> {libro.autor}
                                </p>
                                <p className="text-gray-700">{libro.descripcion}</p>
                            </div>

                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="rounded-lg border border-gray-300 bg-white p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Unidades disponibles
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-gray-900">
                                        {unidadesDisponibles}
                                    </p>
                                </div>
                                <div className="rounded-lg border border-gray-300 bg-white p-4">
                                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                        Unidades prestadas
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-gray-900">
                                        {unidadesPrestadas}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="my-6 flex flex-col gap-4 text-start">
                        <div>
                            <h2>Préstamos actuales</h2>
                            <p className="text-gray-700">
                                Usuarios que actualmente tienen este libro en préstamo.
                            </p>
                        </div>

                        {prestamos.length === 0 ? (
                            <p className="rounded border border-gray-300 bg-gray-50 p-4 text-gray-700">
                                Este libro no tiene préstamos registrados actualmente.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {prestamos.map((prestamo) => (
                                    <PrestamoCard
                                        key={prestamo.id}
                                        prestamo={prestamo}
                                        usuario={prestamo.usuario}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    )
}

export default LibroDetalle;
