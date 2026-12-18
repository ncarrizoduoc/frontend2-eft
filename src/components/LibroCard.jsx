import BotonLink from './BotonLink'

function LibroCard({ libro }) {

    return (
        <div className="h-full bg-gray-100">
            <article data-cy="libro-card" className="flex h-full flex-col rounded border-2 border-gray-400 p-2">
                <div className="flex justify-center">
                    <div className="flex h-40 w-40 items-center justify-center bg-gray-100">
                        <img
                            className="h-full w-full object-cover"
                            src={libro.url}
                            alt={`Imagen de ${libro.nombre}`}
                        />
                    </div>
                </div>

                <div className="flex flex-1 flex-col justify-between px-4 py-4">
                    <div>
                        <p data-cy="libro-genero" className="mb-2 w-full rounded bg-gray-200 px-2 py-1 text-sm text-gray-800">
                            {libro.genero}
                        </p>
                        <p data-cy="libro-isbn" className="text-sm text-gray-500">ISBN {libro.isbn}</p>
                        <p data-cy="libro-titulo" className="mb-2 text-xl font-bold">{libro.nombre}</p>
                        <p data-cy="libro-autor" className="mb-4 text-sm text-gray-700">{libro.autor}</p>
                    </div>
                </div>

                <div className="mt-auto flex flex-col gap-2 px-4 pb-2">
                    <BotonLink
                        texto="Ver detalle"
                        ruta={`/libros/${libro.isbn}`}
                        className="w-full"
                        data-cy="enlace-libro-detalle"
                    />
                </div>
            </article>
        </div>
    )
}

export default LibroCard