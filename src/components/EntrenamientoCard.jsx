import { Link } from 'react-router'
import clockIcon from '../assets/img/clock.svg'

function EntrenamientoCard({ entrenamiento }) {
    const { id, titulo, duracion, categoria, img } = entrenamiento

    return (
        <div
            data-cy="entrenamiento-card"
            className="flex h-full w-full max-w-sm flex-col overflow-hidden rounded-lg border-2 border-gray-300 shadow-lg"
        >
            <img
                className="h-[200px] w-full object-cover"
                src={img}
                alt={`Imagen de ${titulo}`}
            />
            <div className="flex flex-1 flex-col px-6 pb-4">
                <div className="py-4 text-start">
                    <span
                        data-cy="entrenamiento-categoria"
                        className="mb-2 inline-block rounded-full bg-gray-200 px-3 py-1 text-sm font-semibold capitalize text-gray-700"
                    >
                        {categoria}
                    </span>
                    <p data-cy="entrenamiento-titulo" className="mb-3 text-2xl font-bold text-gray-900">
                        {titulo}
                    </p>
                    <p
                        data-cy="entrenamiento-duracion"
                        className="flex items-center gap-2 text-start text-gray-700"
                    >
                        <img src={clockIcon} alt="" className="h-5 w-5" aria-hidden="true" />
                        <span>Duración total: {duracion} minutos</span>
                    </p>
                </div>
                <Link
                    to={`/entrenamientos/${id}`}
                    className="mt-auto block w-fit rounded bg-gray-700 px-4 py-2 text-center font-bold text-white hover:bg-black"
                    data-cy="enlace-entrenamiento-detalle"
                >
                    Más información
                </Link>
            </div>
        </div>
    )
}

export default EntrenamientoCard
