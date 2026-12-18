import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import BotonLink from './BotonLink.jsx'
import { MemoryRouter } from 'react-router'

describe('BotonLink', () => {
    test('se renderiza correctamente con el texto y la ruta especificados', () => {
        render(
            <MemoryRouter>
                <BotonLink texto="Volver a Libros" ruta="/libros" />
            </MemoryRouter>
        )

        expect(screen.getByRole('link', { name: 'Volver a Libros' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Volver a Libros' })).toHaveAttribute('href', '/libros')
    }),

    test('se renderiza correctamente con los valores por defecto', () => {
        render(
            <MemoryRouter>
                <BotonLink />
            </MemoryRouter>
        )

        expect(screen.getByRole('link', { name: 'Volver al inicio' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
    })
})
