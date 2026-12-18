import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import LibroCard from './LibroCard.jsx'

const libro = {
    isbn: '9784829103745',
    nombre: 'Crónicas Marcianas',
    autor: 'Ray Bradbury',
    genero: 'Fantasía y Ciencia Ficción',
    url: 'https://picsum.photos/seed/cronicasmarcianas/300/300',
    stock: 25,
}

describe('LibroCard', () => {
    test('se renderiza correctamente con los datos del libro y link a la página de detalle', () => {
        render(
            <MemoryRouter>
                <LibroCard libro={libro} />
            </MemoryRouter>)

        // Datos del libro
        expect(screen.getByText(libro.genero)).toBeInTheDocument()
        expect(screen.getByText(libro.nombre)).toBeInTheDocument()
        expect(screen.getByText(`ISBN ${libro.isbn}`)).toBeInTheDocument()
        expect(screen.getByText(libro.autor)).toBeInTheDocument()

        // Imagen del libro
        const img = screen.getByRole('img', { name: `Imagen de ${libro.nombre}` })
        expect(img).toHaveAttribute('src', libro.url)
        expect(img).toHaveAttribute('alt', `Imagen de ${libro.nombre}`)

        //El BotonLink se renderiza correctamente con el enlace a la página de detalle del libro
        const botonLink = screen.getByRole('link', { name: "Ver detalle" })
        expect(botonLink).toBeInTheDocument()
        expect(botonLink).toHaveAttribute('href', `/libros/${libro.isbn}`)
    })
})
