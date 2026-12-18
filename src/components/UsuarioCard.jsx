import BotonLink from './BotonLink'

function UsuarioCard({ usuario }) {

    return (
        <article data-cy="usuario-card" className="flex flex-col gap-4 rounded border-2 border-gray-400 bg-gray-100 p-4 text-left sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-col gap-1">
                <p data-cy="usuario-nombre" className="text-xl font-bold text-gray-900">{usuario.nombre}</p>
                <p className="text-sm text-gray-700">
                    <span className="font-semibold">RUT:</span> {usuario.rut}
                </p>
                <p className="text-sm text-gray-700">
                    <span className="font-semibold">Email:</span> {usuario.email}
                </p>
            </div>

            <div className="flex shrink-0 items-center">
                <BotonLink texto="Ver detalle" ruta={`/usuarios/${usuario.rut}`} data-cy="enlace-usuario-detalle" />
            </div>
        </article>
    )
}

export default UsuarioCard
