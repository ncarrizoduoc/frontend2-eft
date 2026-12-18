function PrestamoCard({ prestamo, usuario }) {

    return (
        <article data-cy="prestamo-card" className="flex flex-col gap-4 rounded border-2 border-gray-400 bg-gray-100 p-4 text-left">
            <div className="flex items-center justify-between border-b border-gray-300 pb-2">
                <span className="inline-block rounded bg-gray-800 px-2.5 py-1 text-xs font-semibold text-white">
                    Préstamo #{prestamo.id}
                </span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                        Usuario
                    </p>
                    <p data-cy="prestamo-usuario-nombre" className="text-base font-bold text-gray-900">
                        {usuario.nombre}
                    </p>
                    <p className="text-sm text-gray-700">
                        <span className="font-semibold">RUT:</span> {usuario.rut}
                    </p>
                    <p className="text-sm text-gray-700">
                        <span className="font-semibold">Email:</span> {usuario.email}
                    </p>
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
    )
}

export default PrestamoCard