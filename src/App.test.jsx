import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import App from './App.jsx'

describe('App', () => {
    test('renderiza la página de inicio, el navbar y el footer en la ruta /', () => {
        render(
            <MemoryRouter initialEntries={['/']}>
                <App />
            </MemoryRouter>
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
})
