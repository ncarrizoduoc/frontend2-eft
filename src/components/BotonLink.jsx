import { Link } from "react-router";

function BotonLink({ texto = "Volver al inicio", ruta = "/", className = "", ...props }) {
    return (
        <Link
            to={ruta}
            className={`inline-flex items-center justify-center rounded bg-gray-800 px-3 py-2 text-sm font-semibold text-white hover:bg-gray-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 ${className}`.trim()}
            {...props}
        >
            {texto}
        </Link>
    );
}

export default BotonLink;
