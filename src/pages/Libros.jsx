import { useState, useEffect, useCallback, useRef } from 'react'
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import LibroCard from "../components/LibroCard"
import ErrorCarga from "../components/ErrorCarga"
import Spinner from "../components/Spinner";
import { getLibros } from "../services/librosService";
import { setCategoriaFiltro, setPaginaActual } from "../store/catalogoSlice";

const LIBROS_POR_PAGINA = 10;

function normalizarLibros(data) {
    if (!Array.isArray(data)) {
        return [];
    }

    return data.flatMap((item) =>
        Array.isArray(item.productos)
            ? item.productos.map((producto) => ({
                ...producto,
                genero: producto.genero ?? item.genero,
            }))
            : [item]
    );
}

function Libros() {

    const dispatch = useDispatch();
    const categoriaFiltro = useSelector((state) => state.catalogo.categoriaFiltro);
    const paginaActual = useSelector((state) => state.catalogo.paginaActual);

    const [libros, setLibros] = useState([]);
    const [cargando, setCargando] = useState(true);
    const [error, setError] = useState("");

    const controllerRef = useRef(null);

    const ejecutarCarga = useCallback((tipoError = "") => {
        controllerRef.current?.abort();

        const controller = new AbortController();
        controllerRef.current = controller;

        getLibros(tipoError, controller.signal)
            .then((data) => {
                if (controllerRef.current === controller) {
                    setLibros(normalizarLibros(data));
                }
            })
            .catch((error) => {
                if (
                    controllerRef.current === controller &&
                    error.name !== "AbortError"
                ) {
                    setError(error.message);
                }
            })
            .finally(() => {
                if (controllerRef.current === controller) {
                    setCargando(false);
                }
            });
    }, []);

    const cargarLibros = useCallback((tipoError = "") => {
        setCargando(true);
        setError("");
        ejecutarCarga(tipoError);
    }, [ejecutarCarga]);

    useEffect(() => {
        ejecutarCarga();

        return () => {
            controllerRef.current?.abort();
            controllerRef.current = null;
        };
    }, [ejecutarCarga]);

    const categorias = [
        "Todos",
        ...new Set(libros.map((libro) => libro.genero).filter(Boolean)),
    ];

    const librosFiltrados =
        categoriaFiltro === "Todos"
            ? libros
            : libros.filter((libro) => libro.genero === categoriaFiltro);

    const totalPaginas = Math.max(1, Math.ceil(librosFiltrados.length / LIBROS_POR_PAGINA));
    const paginaSegura = Math.min(paginaActual, totalPaginas);
    const indiceInicio = (paginaSegura - 1) * LIBROS_POR_PAGINA;
    const librosPaginados = librosFiltrados.slice(indiceInicio, indiceInicio + LIBROS_POR_PAGINA);
    const paginas = Array.from({ length: totalPaginas }, (_, index) => index + 1);

    return (
        <>
            <section className="flex flex-col gap-4 p-6">
                <div className="flex flex-col md:flex-row gap-4 items-start">
                    <Link
                        to="/"
                        className="inline-flex items-center rounded bg-gray-800 px-3 py-2 text-white font-semibold hover:bg-gray-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                    >
                        Volver al inicio
                    </Link>
                    <button
                        onClick={() => cargarLibros()}
                        disabled={cargando}
                        className="inline-flex items-center rounded bg-gray-200 px-3 py-2 text-gray-900 font-semibold hover:bg-gray-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700">
                        Volver a cargar
                    </button>
                </div>

                <div className="flex flex-col items-center">
                    <h1>Nuestros Libros</h1>
                    <p>Explora nuestro catálogo de libros. Haz clic en "Ver detalle" para consultar más información.</p>

                </div>

                {cargando && !error && (
                    <div role="status" className="flex flex-col items-center gap-3 text-center">
                        <p>Cargando libros...</p>
                        <Spinner/>
                    </div>
                )}

                {error && (
                    <>
                        <ErrorCarga
                            textoPrimario={"Error al cargar los libros. Intente más tarde"}
                            textoSecundario={`Causa del error: ${error}`}
                        />
                    </>
                )}

                {!cargando && !error && libros.length === 0 && (
                    <p>No hay libros para mostrar. Intente nuevamente más tarde.</p>
                )}

                {!cargando && !error && libros.length > 0 && (
                    <>
                        <div className="mx-auto flex w-full max-w-6xl items-center justify-end gap-3 px-4">
                            <label htmlFor="categoria-filtro" className="text-sm font-semibold text-gray-800">
                                Filtrar por género:
                            </label>
                            <select
                                id="categoria-filtro"
                                value={categoriaFiltro}
                                onChange={(e) => dispatch(setCategoriaFiltro(e.target.value))}
                                className="rounded border border-gray-400 bg-white px-3 py-2 text-sm text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                            >
                                {categorias.map((categoria) => (
                                    <option key={categoria} value={categoria}>
                                        {categoria}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mx-auto grid w-full max-w-6xl grid-cols-1 place-items-stretch gap-6 px-4 md:grid-cols-2 lg:grid-cols-3">
                            {librosPaginados.map((libro) => (
                                <LibroCard
                                    key={libro.isbn}
                                    libro={libro}
                                />
                            ))}
                        </div>

                        <nav
                            aria-label="Paginación de libros"
                            className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-4 pt-2 sm:flex-row"
                        >
                            <p className="text-sm text-gray-700">
                                Página {paginaSegura} de {totalPaginas}
                            </p>
                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => dispatch(setPaginaActual(Math.max(1, paginaSegura - 1)))}
                                    disabled={paginaSegura === 1}
                                    className="rounded bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-900 hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                                >
                                    Anterior
                                </button>
                                {paginas.map((pagina) => (
                                    <button
                                        key={pagina}
                                        type="button"
                                        onClick={() => dispatch(setPaginaActual(pagina))}
                                        aria-current={pagina === paginaSegura ? "page" : undefined}
                                        className={`rounded px-3 py-2 text-sm font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${
                                            pagina === paginaSegura
                                                ? "bg-gray-800 text-white"
                                                : "bg-gray-200 text-gray-900 hover:bg-gray-300"
                                        }`}
                                    >
                                        {pagina}
                                    </button>
                                ))}
                                <button
                                    type="button"
                                    onClick={() => dispatch(setPaginaActual(Math.min(totalPaginas, paginaSegura + 1)))}
                                    disabled={paginaSegura === totalPaginas}
                                    className="rounded bg-gray-200 px-3 py-2 text-sm font-semibold text-gray-900 hover:bg-gray-300 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                                >
                                    Siguiente
                                </button>
                            </div>
                        </nav>
                    </>
                )}
            </section>

        </>
    )

}

export default Libros