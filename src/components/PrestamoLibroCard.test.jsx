import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import PrestamoLibroCard from './PrestamoLibroCard.jsx'

const libro = {
    isbn: '9784829103745',
    nombre: 'Crónicas Marcianas',
    autor: 'Ray Bradbury',
    genero: 'Fantasía y Ciencia Ficción',
    url: 'https://picsum.photos/seed/cronicasmarcianas/300/300',
    stock: 25,
}

const prestamo = {
    id: 1,
    rutUsuario: '11.111.111-1',
    isbnLibro: '9784829103745',
    fechaPrestamo: '2024-06-01',
    fechaDevolucion: '2024-06-15',
}

describe('PrestamoLibroCard', () => {
    test('se renderiza correctamente con los datos del libro y del préstamo', () => {
        render(
            <MemoryRouter>
                <PrestamoLibroCard libro={libro} prestamo={prestamo} />
            </MemoryRouter>
        )

        // ID del préstamo y enlace al libro
        expect(screen.getByText(`Préstamo #${prestamo.id}`)).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Ver libro' })).toHaveAttribute('href', `/libros/${libro.isbn}`)

        // Datos del libro
        expect(screen.getByText(libro.nombre)).toBeInTheDocument()
        expect(screen.getByText(libro.autor)).toBeInTheDocument()
        expect(screen.getByText(libro.genero)).toBeInTheDocument()
        expect(screen.getByText(libro.isbn)).toBeInTheDocument()

        const img = screen.getByRole('img', { name: `Imagen de ${libro.nombre}` })
        expect(img).toHaveAttribute('src', libro.url)
        expect(img).toHaveAttribute('alt', `Imagen de ${libro.nombre}`)

        // Datos del préstamo
        expect(screen.getByText(prestamo.fechaPrestamo)).toBeInTheDocument()
        expect(screen.getByText(prestamo.fechaDevolucion)).toBeInTheDocument()
    })
})
