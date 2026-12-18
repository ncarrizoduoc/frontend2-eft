import BotonLink from "../components/BotonLink";

function NotFound() {
    return (
        <section className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-center justify-center gap-4 p-6 text-center">
            <p className="rounded-full bg-gray-200 px-3 py-1 text-sm font-semibold text-gray-800">
                Error 404
            </p>
            <h1>Página no encontrada</h1>
            <p className="text-gray-700">
                La página que estás buscando no existe o se ha eliminado.
            </p>
            <div className="mt-2">
                <BotonLink texto="Volver al inicio" ruta="/" data-cy="not-found-volver-inicio"/>
            </div>
        </section>
    );
}

export default NotFound;