import { Link, useParams, useSearchParams } from "react-router";
import { OBTENER_USUARIO } from "../graphql/operaciones";
import { useQuery } from "@apollo/client/react";
import Spinner from "../components/Spinner";
import ErrorCarga from "../components/ErrorCarga";
import PrestamoLibroCard from "../components/PrestamoLibroCard";

function UsuarioDetalle() {
    const { rut } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const simularError = searchParams.get("error") === "graphql";

    const { data, loading, error, refetch } = useQuery(OBTENER_USUARIO, {
        variables: { rut, simularError }
    });

    const usuario = data?.usuario;
    const prestamos = usuario?.prestamos ?? [];

    return (
        <section className="flex flex-col gap-6 p-6">
            <div className="flex flex-col md:flex-row gap-4 items-start">
                <Link
                    to="/usuarios"
                    className="inline-flex items-center rounded bg-gray-800 px-3 py-2 text-white font-semibold hover:bg-gray-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                    Volver a Usuarios
                </Link>
                <button
                    onClick={() => {
                        setSearchParams({});
                        if (!simularError) {
                            refetch({ rut, simularError: false });
                        }
                    }}
                    disabled={loading}
                    className="inline-flex items-center rounded bg-gray-200 px-3 py-2 text-gray-900 font-semibold hover:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                    Volver a cargar
                </button>
            </div>

            {loading && (
                <div role="status" className="flex flex-col items-center gap-3 text-center">
                    <p>Cargando datos del usuario...</p>
                    <Spinner />
                </div>
            )}

            {!loading && error && (
                <ErrorCarga
                    textoPrimario={"Error al cargar el usuario. Intente más tarde"}
                    textoSecundario={`Causa del error: ${error.message}`}
                />
            )}

            {!loading && !error && !usuario && (
                <ErrorCarga
                    textoPrimario={"Error al cargar el usuario. Intente más tarde"}
                    textoSecundario={"Causa del error: No existe un usuario con el RUT ingresado"}
                />
            )}

            {!loading && !error && usuario && (
                <div className="mx-auto w-full max-w-5xl px-6">
                    <h1>{usuario.nombre}</h1>

                    <div className="my-6 flex flex-col justify-between gap-6 rounded-xl border-2 border-gray-800 bg-gray-50 p-6 text-start md:flex-row md:items-center">
                        <div className="flex flex-col gap-2">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                Información del usuario
                            </p>
                            <p className="text-base text-gray-800">
                                <span className="font-semibold">Nombre:</span> {usuario.nombre}
                            </p>
                            <p className="text-base text-gray-800">
                                <span className="font-semibold">RUT:</span> {usuario.rut}
                            </p>
                            <p className="text-base text-gray-800">
                                <span className="font-semibold">Email:</span> {usuario.email}
                            </p>
                        </div>

                        <div className="rounded-lg border border-gray-300 bg-white p-4 md:min-w-[200px]">
                            <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                                Libros en préstamo
                            </p>
                            <p className="mt-1 text-2xl font-bold text-gray-900">
                                {prestamos.length}
                            </p>
                        </div>
                    </div>

                    <div className="my-6 flex flex-col gap-4 text-start">
                        <div>
                            <h2>Préstamos actuales</h2>
                            <p className="text-gray-700">
                                Libros que este usuario tiene actualmente en préstamo.
                            </p>
                        </div>

                        {prestamos.length === 0 ? (
                            <p className="rounded border border-gray-300 bg-gray-50 p-4 text-gray-700">
                                Este usuario no tiene préstamos registrados actualmente.
                            </p>
                        ) : (
                            <div className="grid grid-cols-1 gap-4">
                                {prestamos.map((prestamo) => (
                                    <PrestamoLibroCard
                                        key={prestamo.id}
                                        prestamo={prestamo}
                                        libro={prestamo.libro}
                                    />
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}

export default UsuarioDetalle;
