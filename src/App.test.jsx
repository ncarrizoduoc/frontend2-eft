import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { Provider } from 'react-redux'
import { createStore } from './store/store.js'
import { setCategoriaFiltro, setPaginaActual } from './store/catalogoSlice.js'
import App from './App.jsx'

describe('App', () => {
    test('renderiza la página de inicio, el navbar y el footer en la ruta /', () => {
        render(
            <Provider store={createStore()}>
                <MemoryRouter initialEntries={['/']}>
                    <App />
                </MemoryRouter>
            </Provider>
        )

        expect(screen.getByRole('navigation')).toBeInTheDocument()
        expect(screen.getByRole('main')).toBeInTheDocument()
        expect(screen.getByRole('contentinfo')).toBeInTheDocument()

        expect(
            screen.getByRole('heading', { level: 1, name: 'Bienvenido a LecturasParaTodos' })
        ).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Explorar libros' })).toHaveAttribute(
            'href',
            '/libros'
        )
    })

    test('reinicia los filtros del catálogo al navegar fuera de /libros', () => {
        const store = createStore()
        store.dispatch(setCategoriaFiltro('Terror'))
        store.dispatch(setPaginaActual(2))

        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/usuarios']}>
                    <App />
                </MemoryRouter>
            </Provider>
        )

        expect(store.getState().catalogo).toEqual({
            categoriaFiltro: 'Todos',
            paginaActual: 1,
        })
    })

    test('mantiene los filtros del catálogo dentro de /libros', () => {
        const store = createStore()
        store.dispatch(setCategoriaFiltro('Terror'))
        store.dispatch(setPaginaActual(2))

        render(
            <Provider store={store}>
                <MemoryRouter initialEntries={['/libros']}>
                    <App />
                </MemoryRouter>
            </Provider>
        )

        expect(store.getState().catalogo).toEqual({
            categoriaFiltro: 'Terror',
            paginaActual: 2,
        })
    })
})
