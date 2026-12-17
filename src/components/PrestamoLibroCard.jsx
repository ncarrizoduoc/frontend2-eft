import { Link } from "react-router";

function PrestamoLibroCard({ prestamo, libro }) {
    const datosLibro = libro ?? prestamo?.libro;

    return (
        <article className="flex flex-col gap-4 rounded border-2 border-gray-400 bg-gray-100 p-4 text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-300 pb-2">
                <span className="inline-block rounded bg-gray-800 px-2.5 py-1 text-xs font-semibold text-white">
                    Préstamo #{prestamo.id}
                </span>
                {datosLibro?.isbn && (
                    <Link
                        to={`/libros/${datosLibro.isbn}`}
                        className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                    >
                        Ver libro
                    </Link>
                )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex items-start gap-4">
                    {datosLibro?.url && (
                        <div className="h-24 w-24 shrink-0 overflow-hidden rounded border border-gray-400 bg-white">
                            <img
                                src={datosLibro.url}
                                alt={`Imagen de ${datosLibro.nombre}`}
                                className="h-full w-full object-cover"
                            />
                        </div>
                    )}
                    <div className="flex min-w-0 flex-col gap-1">
                        <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                            Libro
                        </p>
                        <p className="text-base font-bold text-gray-900">
                            {datosLibro?.nombre ?? "No disponible"}
                        </p>
                        <p className="text-sm text-gray-700">
                            <span className="font-semibold">Autor:</span> {datosLibro?.autor ?? "No disponible"}
                        </p>
                        <p className="text-sm text-gray-700">
                            <span className="font-semibold">Género:</span> {datosLibro?.genero ?? "No disponible"}
                        </p>
                        <p className="text-sm text-gray-700">
                            <span className="font-semibold">ISBN:</span> {datosLibro?.isbn ?? prestamo.isbnLibro}
                        </p>
                    </div>
                </div>

                <div className="flex flex-col gap-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Fechas del préstamo
                    </p>
                    <p className="text-sm text-gray-700">
                        <span className="font-semibold">Fecha de préstamo:</span> {prestamo.fechaPrestamo}
                    </p>
                    <p className="text-sm text-gray-700">
                        <span className="font-semibold">Fecha de devolución:</span> {prestamo.fechaDevolucion}
                    </p>
                </div>
            </div>
        </article>
    );
}

export default PrestamoLibroCard;
