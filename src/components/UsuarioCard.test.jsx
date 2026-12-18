import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import UsuarioCard from './UsuarioCard.jsx'

const usuario = {
    "rut": "22.222.222-2",
    "nombre": "Juan Pérez",
    "email": "juan.perez@example.com"
}

describe('UsuarioCard', () => {
    test('se renderiza correctamente con los datos del usuario y link a la página de detalle', () => {
        render(
        <MemoryRouter>
            <UsuarioCard usuario={usuario} />
        </MemoryRouter>)

        // Datos del usuario
        expect(screen.getByText(usuario.nombre)).toBeInTheDocument()
        expect(screen.getByText(usuario.rut)).toBeInTheDocument()
        expect(screen.getByText(usuario.email)).toBeInTheDocument()

        //El BotonLink se renderiza correctamente con el enlace a la página de detalle del usuario
        const botonLink = screen.getByRole('link', { name: "Ver detalle" })
        expect(botonLink).toBeInTheDocument()
        expect(botonLink).toHaveAttribute('href', `/usuarios/${usuario.rut}`) 
    })
})
