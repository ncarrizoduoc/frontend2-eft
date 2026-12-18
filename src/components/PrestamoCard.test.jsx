import { describe, expect, test } from 'vitest'
import { render, screen } from '@testing-library/react'
import PrestamoCard from './PrestamoCard.jsx'

const usuario = {
    "rut": "22.222.222-2",
    "nombre": "Juan Pérez",
    "email": "juan.perez@example.com"
}

const prestamo = {

    "id": 1,
    "rutUsuario": "11.111.111-1",
    "isbnLibro": "9783176492058",
    "fechaPrestamo": "2024-06-01",
    "fechaDevolucion": "2024-06-15"
}

describe('PrestamoCard', () => {
    test('se renderiza correctamente con los datos del usuario y del préstamo', () => {
        render(<PrestamoCard usuario={usuario} prestamo={prestamo} />)

        // ID del préstamo
        expect(screen.getByText(`Préstamo #${prestamo.id}`)).toBeInTheDocument()

        // Datos del usuario
        expect(screen.getByText(usuario.nombre)).toBeInTheDocument()
        expect(screen.getByText(usuario.rut)).toBeInTheDocument()
        expect(screen.getByText(usuario.email)).toBeInTheDocument()
        
        //Datos del préstamo
        expect(screen.getByText(prestamo.fechaPrestamo)).toBeInTheDocument()
        expect(screen.getByText(prestamo.fechaDevolucion)).toBeInTheDocument()
    })
})
