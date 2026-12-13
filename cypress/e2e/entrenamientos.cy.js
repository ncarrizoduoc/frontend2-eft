describe('Entrenamientos', () => {
    const entrenamientoCards = '[data-cy="entrenamiento-card"]'
    const entrenamientoCategoria = '[data-cy="entrenamiento-categoria"]'
    const entrenamientoTitulo = '[data-cy="entrenamiento-titulo"]'
    const entrenamientoDuracion = '[data-cy="entrenamiento-duracion"]'
    const enlaceEntrenamientoDetalle = '[data-cy="enlace-entrenamiento-detalle"]'
    const ejercicioCards = '[data-cy="ejercicio-card"]'
    const ejercicioNombre = '[data-cy="ejercicio-nombre"]'
    const caloriasTotales = '[data-cy="calorias-totales"]'
    const inicioTitulo = '[data-cy="inicio-titulo"]'

    it('carga las tarjetas de entrenamientos', () => {
        cy.visit('/entrenamientos')

        // Verifica que se carguen todos los entrenamientos
        cy.get(entrenamientoCards).should('have.length', 4)

        // Verifica que se muestren los datos de uno de los entrenamientos
        cy.contains(entrenamientoCategoria, /^cardio$/).should('be.visible')
        cy.contains(entrenamientoTitulo, /^Cardio HIIT$/).should('be.visible')
        cy.contains(entrenamientoDuracion, /Duración total: 20 minutos/).should('be.visible')
    })

    it('navega a la página de detalle de un entrenamiento y muestra sus ejercicios y calorías totales', () => {
        cy.visit('/entrenamientos')

        // Haz clic en el enlace de "Más información" del entrenamiento Cardio HIIT
        cy.contains(entrenamientoTitulo, /^Cardio HIIT$/)
            .closest(entrenamientoCards)
            .find(enlaceEntrenamientoDetalle)
            .click()

        // Verifica que la URL cambie a la página de detalle del entrenamiento
        cy.url().should('include', '/entrenamientos/2')

        // Verifica que se muestre la información del entrenamiento, sus ejercicios y el total de calorías
        cy.contains('h1', /^Cardio HIIT$/).should('be.visible')
        cy.get(ejercicioCards).should('have.length', 3)
        cy.contains(ejercicioNombre, /^Burpees$/).should('be.visible')
        cy.contains(ejercicioNombre, /^Saltos de tijera$/).should('be.visible')
        cy.contains(ejercicioNombre, /^Mountain climbers$/).should('be.visible')
        cy.contains(caloriasTotales, /^180 kcal$/).should('be.visible')
    })

    it('puede volver a la página de inicio desde la página de detalle', () => {
        cy.visit('/entrenamientos/2')

        // Hacer clic en el botón "Volver a Entrenamientos" para regresar al catálogo
        cy.contains('a', 'Volver a Entrenamientos').click()
        cy.url().should('match', /\/entrenamientos$/)

        // Verifica que se carguen todos los entrenamientos
        cy.get(entrenamientoCards).should('have.length', 4)
        cy.contains(entrenamientoTitulo, /^Cardio HIIT$/).should('be.visible')

        // Hacer clic en el botón "Volver al inicio" para regresar a la página de inicio y verificar URL
        cy.contains('a', 'Volver al inicio').click()
        cy.contains(inicioTitulo, /^Bienvenido a TotalFit$/).should('be.visible')
    })

    it('puede navegar a la página de entrenamientos desde la página de inicio y forzar un error 500', () => {
        cy.visit('/')

        // Hacer clic en el botón "Explorar entrenamientos" para ir a la página de entrenamientos
        cy.contains('a', 'Explorar entrenamientos').click()

        // Verifica que la URL cambie a la página de entrenamientos y que se carguen las tarjetas
        cy.url().should('match', /\/entrenamientos$/)
        cy.get(entrenamientoCards).should('have.length', 4)

        // Forzar un error 500 al hacer clic en el botón "Simular error 500"
        cy.contains('button', 'Simular error 500').click()

        // Verifica que se muestre un mensaje de error en la página de entrenamientos
        cy.contains('p', /Error al cargar planes de entrenamiento\. Intente más tarde$/).should('be.visible')
        cy.contains('p', /Causa del error: El servidor no responde$/).should('be.visible')
    })
})
