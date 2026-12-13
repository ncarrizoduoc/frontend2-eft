import Entrenamientos from './Entrenamientos'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { describe, expect, test, vi } from 'vitest'
import entrenamientosJson from '../data/entrenamientos.json'

function renderEntrenamientos() {
    return render(
        <MemoryRouter>
            <Entrenamientos />
        </MemoryRouter>
    )
}

describe('Entrenamientos', () => {
    test('muestra el estado de carga mientras espera la respuesta de la API', () => {
        renderEntrenamientos()

        expect(screen.getByRole('status')).toBeInTheDocument()
        expect(screen.getByText('Cargando entrenamientos...')).toBeInTheDocument()

        // Verificar que el botón para volver al inicio esté presente
        expect(screen.getByRole('link', { name: 'Volver al inicio' })).toHaveAttribute('href', '/')

        // Verificar que los otros botones estén presentes y deshabilitados durante la carga
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Simular error 404' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Simular error 500' })).toBeDisabled()
    })

    test('renderiza correctamente los entrenamientos cuando la API responde con éxito', async () => {
        renderEntrenamientos()

        // Esperar a que carguen los entrenamientos (timeout de 3 segundos por el delay de MSW)
        expect(
            await screen.findByText(entrenamientosJson[0].titulo, {}, { timeout: 3000 })
        ).toBeInTheDocument()

        // El estado de carga desaparece y no hay alertas de error
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()

        // Verificar encabezado
        expect(
            screen.getByRole('heading', { level: 1, name: 'Nuestros Entrenamientos' })
        ).toBeInTheDocument()

        // Los botones de acción vuelven a estar habilitados
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 404' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 500' })).toBeEnabled()

        // Verificar que cada entrenamiento del JSON se renderice con sus datos e imagen
        const enlacesDetalle = screen.getAllByRole('link', { name: 'Más información' })
        expect(enlacesDetalle).toHaveLength(entrenamientosJson.length)

        entrenamientosJson.forEach((entrenamiento, index) => {
            const tituloElemento = screen.getByText(entrenamiento.titulo)
            const card = tituloElemento.closest('[data-cy="entrenamiento-card"]')

            expect(card).toBeInTheDocument()
            expect(within(card).getByText(entrenamiento.categoria)).toBeInTheDocument()
            expect(
                within(card).getByText(`Duración total: ${entrenamiento.duracion} minutos`)
            ).toBeInTheDocument()

            const img = within(card).getByRole('img', {
                name: `Imagen de ${entrenamiento.titulo}`,
            })
            expect(img).toHaveAttribute('src', entrenamiento.img)

            expect(enlacesDetalle[index]).toHaveAttribute(
                'href',
                `/entrenamientos/${entrenamiento.id}`
            )
        })
    })

    test('permite simular un error 404 y luego volver a cargar los entrenamientos', async () => {
        const user = userEvent.setup()
        renderEntrenamientos()

        // Esperar a que carguen inicialmente los entrenamientos
        await screen.findByText(entrenamientosJson[0].titulo, {}, { timeout: 3000 })

        // Simular error 404 mediante el botón
        await user.click(screen.getByRole('button', { name: 'Simular error 404' }))

        const alerta = await screen.findByRole('alert', {}, { timeout: 3000 })
        expect(alerta).toBeInTheDocument()
        expect(
            screen.getByText('Error al cargar planes de entrenamiento. Intente más tarde')
        ).toBeInTheDocument()
        expect(
            screen.getByText('Causa del error: No se han encontrado entrenamientos')
        ).toBeInTheDocument()

        // No debe mostrar el estado de carga ni las tarjetas de entrenamientos
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByText(entrenamientosJson[0].titulo)).not.toBeInTheDocument()

        // Los botones vuelven a estar habilitados
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 404' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 500' })).toBeEnabled()

        // Volver a cargar los entrenamientos sin error
        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))

        expect(
            await screen.findByText(entrenamientosJson[0].titulo, {}, { timeout: 3000 })
        ).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    test('permite simular un error 500 y luego volver a cargar los entrenamientos', async () => {
        const user = userEvent.setup()
        renderEntrenamientos()

        // Esperar a que carguen inicialmente los entrenamientos
        await screen.findByText(entrenamientosJson[0].titulo, {}, { timeout: 3000 })

        // Simular error 500 mediante el botón
        await user.click(screen.getByRole('button', { name: 'Simular error 500' }))

        const alerta = await screen.findByRole('alert', {}, { timeout: 3000 })
        expect(alerta).toBeInTheDocument()
        expect(
            screen.getByText('Error al cargar planes de entrenamiento. Intente más tarde')
        ).toBeInTheDocument()
        expect(
            screen.getByText('Causa del error: El servidor no responde')
        ).toBeInTheDocument()

        // No debe mostrar el estado de carga ni las tarjetas de entrenamientos
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByText(entrenamientosJson[0].titulo)).not.toBeInTheDocument()

        // Los botones vuelven a estar habilitados
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 404' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error 500' })).toBeEnabled()

        // Volver a cargar los entrenamientos
        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))

        expect(
            await screen.findByText(entrenamientosJson[0].titulo, {}, { timeout: 3000 })
        ).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    test('muestra un mensaje si falla la conexión en la solicitud HTTP', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockRejectedValue(new TypeError('Failed to fetch'))
        )

        try {
            renderEntrenamientos()

            expect(
                await screen.findByText(
                    'Causa del error: Error al cargar entrenamientos, intente más tarde.'
                )
            ).toBeInTheDocument()
        } finally {
            vi.unstubAllGlobals()
        }
    })

    test('muestra error desconocido si se produce un error con status diferente a 404 o 500', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({ ok: false, status: 418 })
        )

        try {
            renderEntrenamientos()

            expect(
                await screen.findByText('Causa del error: Error desconocido')
            ).toBeInTheDocument()
        } finally {
            vi.unstubAllGlobals()
        }
    })

    test('muestra un mensaje cuando la API devuelve una lista vacía', async () => {
        vi.stubGlobal(
            'fetch',
            vi.fn().mockResolvedValue({
                ok: true,
                json: vi.fn().mockResolvedValue([]),
            })
        )

        try {
            renderEntrenamientos()

            expect(
                await screen.findByText(
                    'No hay planes de entrenamiento para mostrar. Intente nuevamente más tarde.'
                )
            ).toBeInTheDocument()
        } finally {
            vi.unstubAllGlobals()
        }
    })
})
