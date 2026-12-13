import { afterEach, describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { ApolloClient, ApolloLink, HttpLink, InMemoryCache } from '@apollo/client'
import { ApolloProvider } from '@apollo/client/react'
import EntrenamientoDetalle from './EntrenamientoDetalle.jsx'
import { GRAPHQL_ENDPOINT } from '../graphql/endpoint.js'
import entrenamientosJson from '../data/entrenamientos.json'
import calcularTotalCalorias from '../util/totalCalorias.js'

const clientesActivos = []

function renderEntrenamientoDetalle(initialEntry = '/entrenamientos/1') {
    const requests = []
    const client = new ApolloClient({
        link: new ApolloLink((operation, forward) => {
            requests.push(operation.variables)
            return forward(operation)
        }).concat(new HttpLink({ uri: GRAPHQL_ENDPOINT })),
        cache: new InMemoryCache({ addTypename: false }),
    })
    clientesActivos.push(client)

    return {
        ...render(
            <ApolloProvider client={client}>
                <MemoryRouter initialEntries={[initialEntry]}>
                    <Routes>
                        <Route path="/entrenamientos/:id" element={<EntrenamientoDetalle />} />
                    </Routes>
                </MemoryRouter>
            </ApolloProvider>
        ),
        requests,
    }
}

afterEach(() => {
    while (clientesActivos.length > 0) {
        clientesActivos.pop().stop()
    }
})

describe('EntrenamientoDetalle', () => {
    test('muestra el estado de carga mientras espera la respuesta de GraphQL', () => {
        renderEntrenamientoDetalle('/entrenamientos/1')

        // Verifica que se muestre el indicador de carga
        expect(screen.getByRole('status')).toBeInTheDocument()
        expect(screen.getByText('Cargando datos del entrenamiento...')).toBeInTheDocument()

        // Verificar que el botón para volver a la página de Entrenamientos esté presente
        expect(
            screen.getByRole('link', { name: 'Volver a Entrenamientos' })
        ).toHaveAttribute('href', '/entrenamientos')

        // Verificar que los otros botones estén presentes durante la carga pero deshabilitados
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeDisabled()
        expect(screen.getByRole('button', { name: 'Simular error GraphQL' })).toBeDisabled()
    })

    test('renderiza correctamente los datos del entrenamiento cuando la consulta GraphQL responde con éxito', async () => {
        const entrenamientoEsperado = entrenamientosJson.find((item) => item.id === 1)
        const caloriasEsperadas = calcularTotalCalorias(entrenamientoEsperado.ejercicios)

        renderEntrenamientoDetalle('/entrenamientos/1')

        // Esperar carga del título del entrenamiento (con timeout de 3 segundos por el delay de MSW)
        const titulo = await screen.findByRole(
            'heading',
            { level: 1, name: entrenamientoEsperado.titulo },
            { timeout: 3000 }
        )
        expect(titulo).toBeInTheDocument()

        // El estado de carga desaparece y no hay alertas de error
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()

        // Los botones de acción vuelven a estar habilitados
        expect(screen.getByRole('button', { name: 'Volver a cargar' })).toBeEnabled()
        expect(screen.getByRole('button', { name: 'Simular error GraphQL' })).toBeEnabled()

        // Verifica la imagen principal, categoría, duración y descripción
        const img = screen.getByRole('img', {
            name: `Imagen de ${entrenamientoEsperado.titulo}`,
        })
        expect(img).toBeInTheDocument()
        expect(img).toHaveAttribute('src', entrenamientoEsperado.img)

        expect(screen.getByText(entrenamientoEsperado.categoria)).toBeInTheDocument()
        expect(
            screen.getByText(`Duración total: ${entrenamientoEsperado.duracion} minutos`)
        ).toBeInTheDocument()
        expect(screen.getByText(entrenamientoEsperado.descripcion)).toBeInTheDocument()

        // Verificar que los datos de ejercicios se hayan cargado correctamente
        expect(screen.getByRole('heading', { level: 2, name: 'Ejercicios' })).toBeInTheDocument()
        expect(
            screen.getByText('Completa los siguientes ejercicios para finalizar tu rutina')
        ).toBeInTheDocument()

        entrenamientoEsperado.ejercicios.forEach((ejercicio) => {
            expect(screen.getByText(ejercicio.nombre)).toBeInTheDocument()
            expect(
                screen.getByText(`Repeticiones: ${ejercicio.repeticiones}`)
            ).toBeInTheDocument()
            expect(
                screen.getByText(`Calorías quemadas: ${ejercicio.calorias} kcal`)
            ).toBeInTheDocument()
        })

        // Verificar la tarjeta de resumen con las calorías totales quemadas
        expect(
            screen.getByRole('heading', { level: 2, name: 'Resumen del entrenamiento' })
        ).toBeInTheDocument()
        expect(screen.getByText(`${caloriasEsperadas} kcal`)).toBeInTheDocument()
    })

    test('muestra un mensaje de error cuando la consulta GraphQL falla', async () => {
        renderEntrenamientoDetalle('/entrenamientos/1?error=graphql')

        const alerta = await screen.findByRole('alert', {}, { timeout: 3000 })
        expect(alerta).toBeInTheDocument()
        expect(
            screen.getByText('Error al cargar entrenamiento. Intente más tarde')
        ).toBeInTheDocument()
        expect(screen.getByText(/Causa del error:/i)).toBeInTheDocument()

        // No debe mostrar el estado de carga ni los datos del entrenamiento
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
    })

    test('muestra un mensaje de error cuando no existe un entrenamiento con el ID indicado', async () => {
        renderEntrenamientoDetalle('/entrenamientos/999')

        const alerta = await screen.findByRole('alert', {}, { timeout: 3000 })
        expect(alerta).toBeInTheDocument()
        expect(
            screen.getByText('Error al cargar entrenamiento. Intente más tarde')
        ).toBeInTheDocument()
        expect(
            screen.getByText('Causa del error: No existe un entrenamiento con el ID ingresado')
        ).toBeInTheDocument()

        // No debe mostrar los datos de ningún entrenamiento
        expect(screen.queryByRole('status')).not.toBeInTheDocument()
        expect(screen.queryByRole('heading', { level: 1 })).not.toBeInTheDocument()
    })

    test('permite simular un error GraphQL y luego volver a cargar el entrenamiento correctamente', async () => {
        const user = userEvent.setup()
        const entrenamientoEsperado = entrenamientosJson.find((item) => item.id === 1)

        renderEntrenamientoDetalle('/entrenamientos/1')

        // Espera a que cargue inicialmente
        await screen.findByRole(
            'heading',
            { level: 1, name: entrenamientoEsperado.titulo },
            { timeout: 3000 }
        )

        // Simular error GraphQL mediante el botón
        await user.click(screen.getByRole('button', { name: 'Simular error GraphQL' }))

        expect(await screen.findByRole('alert', {}, { timeout: 3000 })).toBeInTheDocument()
        expect(
            screen.getByText('Error al cargar entrenamiento. Intente más tarde')
        ).toBeInTheDocument()

        // Vuelve a cargar el entrenamiento sin error
        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))

        expect(
            await screen.findByRole(
                'heading',
                { level: 1, name: entrenamientoEsperado.titulo },
                { timeout: 3000 }
            )
        ).toBeInTheDocument()
        expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })

    test('realiza una sola consulta al reintentar después de un error GraphQL', async () => {
        const user = userEvent.setup()
        const entrenamientoEsperado = entrenamientosJson.find((item) => item.id === 1)
        const { requests } = renderEntrenamientoDetalle('/entrenamientos/1?error=graphql')

        expect(await screen.findByRole('alert', {}, { timeout: 3000 })).toBeInTheDocument()

        await user.click(screen.getByRole('button', { name: 'Volver a cargar' }))

        expect(
            await screen.findByRole(
                'heading',
                { level: 1, name: entrenamientoEsperado.titulo },
                { timeout: 3000 }
            )
        ).toBeInTheDocument()
        expect(requests.filter(({ simularError }) => !simularError)).toHaveLength(1)
    })
})
