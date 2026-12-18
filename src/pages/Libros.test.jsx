import { describe, expect, test } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { Provider } from 'react-redux'
import { http, HttpResponse } from 'msw'
import { server } from '../test/setup'
import { API_BASE_URL } from '../services/apiClient'
import { createStore } from '../store/store'
import librosJson from '../data/libros.json'
import Libros from './Libros.jsx'

const todosLosLibros = librosJson.flatMap((categoria) =>
    categoria.productos.map((producto) => ({
        ...producto,
        genero: categoria.genero,
    }))
)

function renderLibros(store = createStore()) {
    return {
        store,
        ...render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/libros']}>
                    <Libros />
                </MemoryRouter>
            </Provider>
        ),
    }
}

describe('Libros', () => {
    test('muestra el estado de carga inicial con los botones a página de inicio y recarga deshabilitados', () => {
        renderLibros()

        expect(screen.getByRole('heading', { level: 1, name: 'Nuestros Libros' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeDisabled()
        expect(screen.getByRole('status')).toBeInTheDocument()
        expect(screen.getByText('Cargando libros...')).toBeInTheDocument()
    })

    test('carga los libros desde la API y los divide en páginas de a 10', async () => {
        renderLibros()

        // Esperar carga inicial (MSW tiene un delay de 1s)
        expect(await screen.findByText('Crónicas Marcianas', {}, { timeout: 2000 })).toBeInTheDocument()
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.getByText('Página 1 de 2')).toBeInTheDocument()

        // Los primeros 10 libros deben aparecer en la página 1. Los últimos dos no
        expect(screen.getAllByRole('link', { name: 'Ver detalle' })).toHaveLength(10)
        expect(screen.queryByText('Surrender')).not.toBeInTheDocument()
        expect(screen.queryByText('Cómo funciona la música')).not.toBeInTheDocument()
    })

    test('permite navegar entre páginas usando los botones Anterior y Siguiente', async () => {
        const user = userEvent.setup()
        renderLibros()

        await screen.findByText('Crónicas Marcianas', {}, { timeout: 2000 })

        const btnAnterior = screen.getByRole('button', { name: 'Anterior' })
        const btnSiguiente = screen.getByRole('button', { name: 'Siguiente' })
        expect(btnAnterior).toBeDisabled()
        expect(btnSiguiente).toBeEnabled()

        // Avanzar a página 2
        await user.click(btnSiguiente)
        expect(screen.getByText('Página 2 de 2')).toBeInTheDocument()
        expect(screen.getAllByRole('link', { name: 'Ver detalle' })).toHaveLength(2)
        expect(screen.getByText('Surrender')).toBeInTheDocument()
        expect(screen.getByText('Cómo funciona la música')).toBeInTheDocument()
        expect(btnAnterior).toBeEnabled()
        expect(btnSiguiente).toBeDisabled()

        // Volver a página 1 con el botón Anterior
        await user.click(btnAnterior)
        expect(screen.getByText('Página 1 de 2')).toBeInTheDocument()
        expect(screen.getAllByRole('link', { name: 'Ver detalle' })).toHaveLength(10)
        expect(btnAnterior).toBeDisabled()
        expect(btnSiguiente).toBeEnabled()
    })

    test('permite navegar entre páginas usando los botones numéricos', async () => {
        const user = userEvent.setup()
        renderLibros()

        await screen.findByText('Crónicas Marcianas', {}, { timeout: 2000 })

        const btnPagina1 = screen.getByRole('button', { name: '1' })
        const btnPagina2 = screen.getByRole('button', { name: '2' })
        expect(btnPagina1).toHaveAttribute('aria-current', 'page')
        expect(btnPagina2).not.toHaveAttribute('aria-current')

        // Ir a la página 2 usando el botón numérico
        await user.click(btnPagina2)
        expect(screen.getByText('Página 2 de 2')).toBeInTheDocument()
        expect(btnPagina2).toHaveAttribute('aria-current', 'page')
        expect(btnPagina1).not.toHaveAttribute('aria-current')
        expect(screen.getByText('Surrender')).toBeInTheDocument()
        expect(screen.getByText('Cómo funciona la música')).toBeInTheDocument()

        // Volver a la página 1 usando el botón numérico
        await user.click(btnPagina1)
        expect(screen.getByText('Página 1 de 2')).toBeInTheDocument()
        expect(btnPagina1).toHaveAttribute('aria-current', 'page')
        expect(screen.getByText('Crónicas Marcianas')).toBeInTheDocument()
    })

    test('genera opciones de género dinámicamente, filtra los libros y reinicia a la página 1', async () => {
        const user = userEvent.setup()
        renderLibros()

        await screen.findByText('Crónicas Marcianas', {}, { timeout: 2000 })

        const selectGenero = screen.getByLabelText('Filtrar por género:')
        const opciones = Array.from(selectGenero.options).map((opt) => opt.value)
        expect(opciones).toEqual([
            'Todos',
            'Fantasía y Ciencia Ficción',
            'Clásicos',
            'Terror',
            'Historia',
            'No ficción',
        ])

        // Ir a la página 2 antes de filtrar para comprobar que se reinicia a página 1
        await user.click(screen.getByRole('button', { name: 'Siguiente' }))
        expect(screen.getByText('Página 2 de 2')).toBeInTheDocument()

        // Filtrar por Terror
        await user.selectOptions(selectGenero, 'Terror')
        expect(screen.getByText('Página 1 de 1')).toBeInTheDocument()
        expect(screen.getByText('Dracula')).toBeInTheDocument()
        expect(screen.getByText('La Niebla')).toBeInTheDocument()
        expect(screen.queryByText('Crónicas Marcianas')).not.toBeInTheDocument()

        // Volver a Todos
        await user.selectOptions(selectGenero, 'Todos')
        expect(screen.getByText('Página 1 de 2')).toBeInTheDocument()
        expect(screen.getByText('Crónicas Marcianas')).toBeInTheDocument()
    })

    test('vuelve a cargar los libros al presionar el botón Volver a cargar', async () => {
        const user = userEvent.setup()
        let llamadas = 0

        server.use(
            http.get(`${API_BASE_URL}/libros`, () => {
                llamadas += 1
                return HttpResponse.json(todosLosLibros)
            })
        )

        renderLibros()
        await screen.findByText('Crónicas Marcianas')
        expect(llamadas).toBe(1)

        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))
        await waitFor(() => expect(llamadas).toBe(2))
        expect(screen.getByText('Crónicas Marcianas')).toBeInTheDocument()
    })

    test('muestra mensaje de error cuando el servidor responde con 404', async () => {
        server.use(
            http.get(`${API_BASE_URL}/libros`, () =>
                HttpResponse.json({ message: 'Not found' }, { status: 404 })
            )
        )

        renderLibros()

        expect(await screen.findByRole('alert')).toBeInTheDocument()
        expect(screen.getByText('Error al cargar los libros. Intente más tarde')).toBeInTheDocument()
        expect(screen.getByText('Causa del error: No se han encontrado libros')).toBeInTheDocument()
    })

    test('muestra mensaje de error cuando el servidor responde con 500', async () => {
        server.use(
            http.get(`${API_BASE_URL}/libros`, () =>
                HttpResponse.json({ message: 'Internal Server Error' }, { status: 500 })
            )
        )

        renderLibros()

        expect(await screen.findByRole('alert')).toBeInTheDocument()
        expect(screen.getByText('Causa del error: El servidor no responde')).toBeInTheDocument()
    })

    test('muestra mensaje de error cuando ocurre un fallo de conexión', async () => {
        server.use(
            http.get(`${API_BASE_URL}/libros`, () => HttpResponse.error())
        )

        renderLibros()

        expect(await screen.findByRole('alert')).toBeInTheDocument()
        expect(
            screen.getByText('Causa del error: Error al cargar libros, intente más tarde.')
        ).toBeInTheDocument()
    })

    test('muestra mensaje cuando no hay libros disponibles', async () => {
        server.use(
            http.get(`${API_BASE_URL}/libros`, () => HttpResponse.json([]))
        )

        renderLibros()

        expect(
            await screen.findByText('No hay libros para mostrar. Intente nuevamente más tarde.')
        ).toBeInTheDocument()
    })
})
