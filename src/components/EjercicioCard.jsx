function EjercicioCard({ ejercicio }) {
    const { nombre, repeticiones, img, calorias } = ejercicio

    return (
        <div
            data-cy="ejercicio-card"
            className="w-full max-w-sm overflow-hidden rounded-lg border-2 border-gray-400 lg:flex lg:max-w-full"
        >
            <img
                src={img}
                alt={`Imagen de ejercicio ${nombre}`}
                className="h-48 w-full flex-none object-cover lg:h-auto lg:w-48"
            />
            <div className="flex flex-col justify-between p-4 text-start leading-normal">
                <div className="mb-4">
                    <p data-cy="ejercicio-nombre" className="mb-2 text-xl font-bold text-gray-900">
                        {nombre}
                    </p>
                    <p className="text-base text-gray-700">
                        Repeticiones: {repeticiones}
                    </p>
                </div>
                <div className="flex flex-col items-start gap-1">
                    <p className="text-lg font-bold text-gray-900">
                        Calorías quemadas: {calorias} kcal
                    </p>
                </div>
            </div>
        </div>
    )
}

export default EjercicioCard
