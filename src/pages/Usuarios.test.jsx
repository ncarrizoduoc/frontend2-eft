import { describe, expect, test } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { http, HttpResponse } from 'msw'
import { server } from '../test/setup'
import { API_BASE_URL } from '../services/apiClient'
import usuariosJson from '../data/usuarios.json'
import Usuarios from './Usuarios.jsx'

function renderUsuarios() {
    return render(
        <MemoryRouter initialEntries={['/usuarios']}>
            <Usuarios />
        </MemoryRouter>
    )
}

describe('Usuarios', () => {
    test('muestra el estado de carga inicial con el botón de volver y recargar deshabilitado', () => {
        renderUsuarios()

        expect(screen.getByRole('heading', { level: 1, name: 'Nuestros Usuarios' })).toBeInTheDocument()
        expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeDisabled()
        expect(screen.getByRole('status')).toBeInTheDocument()
        expect(screen.getByText('Cargando usuarios...')).toBeInTheDocument()
    })

    test('carga y renderiza todos los usuarios desde la API con sus enlaces de detalle', async () => {
        renderUsuarios()

        expect(await screen.findByText(usuariosJson[0].nombre)).toBeInTheDocument()
        expect(screen.queryByRole('status')).not.toBeInTheDocument()

        const linksDetalle = screen.getAllByRole('link', { name: 'Ver detalle' })
        expect(linksDetalle).toHaveLength(usuariosJson.length)

        usuariosJson.forEach((usuario, index) => {
            expect(screen.getByText(usuario.nombre)).toBeInTheDocument()
            expect(screen.getByText(usuario.rut)).toBeInTheDocument()
            expect(screen.getByText(usuario.email)).toBeInTheDocument()
            expect(linksDetalle[index]).toHaveAttribute('href', `/usuarios/${usuario.rut}`)
        })
    })

    test('permite volver a cargar los usuarios al presionar el botón Volver a cargar', async () => {
        const user = userEvent.setup()
        let llamadas = 0

        server.use(
            http.get(`${API_BASE_URL}/usuarios`, () => {
                llamadas += 1
                return HttpResponse.json(usuariosJson)
            })
        )

        renderUsuarios()
        await screen.findByText(usuariosJson[0].nombre)
        expect(llamadas).toBe(1)

        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))
        await waitFor(() => expect(llamadas).toBe(2))
        expect(screen.getByText(usuariosJson[0].nombre)).toBeInTheDocument()
    })

    test('muestra mensaje de error cuando el servidor responde con 404', async () => {
        server.use(
            http.get(`${API_BASE_URL}/usuarios`, () =>
                HttpResponse.json({ message: 'Not found' }, { status: 404 })
            )
        )

        renderUsuarios()

        expect(await screen.findByRole('alert')).toBeInTheDocument()
        expect(screen.getByText('Error al cargar los usuarios. Intente más tarde')).toBeInTheDocument()
        expect(screen.getByText('Causa del error: No se han encontrado usuarios')).toBeInTheDocument()
    })

    test('muestra mensaje de error cuando el servidor responde con 500', async () => {
        server.use(
            http.get(`${API_BASE_URL}/usuarios`, () =>
                HttpResponse.json({ message: 'Internal Server Error' }, { status: 500 })
            )
        )

        renderUsuarios()

        expect(await screen.findByRole('alert')).toBeInTheDocument()
        expect(screen.getByText('Causa del error: El servidor no responde')).toBeInTheDocument()
    })

    test('muestra mensaje de error cuando ocurre un fallo de conexión', async () => {
        server.use(
            http.get(`${API_BASE_URL}/usuarios`, () => HttpResponse.error())
        )

        renderUsuarios()

        expect(await screen.findByRole('alert')).toBeInTheDocument()
        expect(
            screen.getByText('Causa del error: Error al cargar usuarios, intente más tarde.')
        ).toBeInTheDocument()
    })

    test('muestra mensaje cuando no hay usuarios disponibles', async () => {
        server.use(
            http.get(`${API_BASE_URL}/usuarios`, () => HttpResponse.json([]))
        )

        renderUsuarios()

        expect(
            await screen.findByText('No hay usuarios para mostrar. Intente nuevamente más tarde.')
        ).toBeInTheDocument()
    })
})
