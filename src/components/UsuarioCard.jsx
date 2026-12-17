import { Link } from 'react-router'

function UsuarioCard({ usuario }) {

    return (
        <article className="flex flex-col gap-4 rounded border-2 border-gray-400 bg-gray-100 p-4 text-left sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
                <p className="text-xl font-bold text-gray-900">{usuario.nombre}</p>
                <p className="text-sm text-gray-700">
                    <span className="font-semibold">RUT:</span> {usuario.rut}
                </p>
                <p className="text-sm text-gray-700">
                    <span className="font-semibold">Email:</span> {usuario.email}
                </p>
            </div>

            <div className="flex shrink-0 items-center">
                <Link
                    to={`/usuarios/${usuario.rut}`}
                    className="rounded-full bg-black px-4 py-2 text-sm font-semibold text-white hover:bg-gray-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                >
                    Ver detalle
                </Link>
            </div>
        </article>
    )
}

export default UsuarioCard
