describe('Biblioteca', () => {
    const libroCards = '[data-cy="libro-card"]'
    const libroGenero = '[data-cy="libro-genero"]'
    const libroTitulo = '[data-cy="libro-titulo"]'
    const libroAutor = '[data-cy="libro-autor"]'
    const enlaceLibroDetalle = '[data-cy="enlace-libro-detalle"]'
    const prestamoCards = '[data-cy="prestamo-card"]'
    const prestamoUsuarioNombre = '[data-cy="prestamo-usuario-nombre"]'
    const unidadesDisponibles = '[data-cy="unidades-disponibles"]'
    const unidadesPrestadas = '[data-cy="unidades-prestadas"]'
    const usuarioCards = '[data-cy="usuario-card"]'
    const usuarioNombre = '[data-cy="usuario-nombre"]'
    const enlaceUsuarioDetalle = '[data-cy="enlace-usuario-detalle"]'
    const inicioTitulo = '[data-cy="inicio-titulo"]'
    const notFoundVolverInicio = '[data-cy="not-found-volver-inicio"]'

    it('carga las tarjetas de libros en /libros', () => {
        cy.visit('/libros')

        // Verifica que se carguen los primeros 10 libros de la página 1
        cy.get(libroCards).should('have.length', 10)

        // Verifica que se muestren los datos de uno de los libros
        cy.contains(libroGenero, /^Fantasía y Ciencia Ficción$/).should('be.visible')
        cy.contains(libroTitulo, /^Crónicas Marcianas$/).should('be.visible')
        cy.contains(libroAutor, /^Ray Bradbury$/).should('be.visible')
    })

    it('navega a la página de detalle de un libro y muestra sus unidades y préstamos a usuarios', () => {
        cy.visit('/libros')

        // Haz clic en el enlace de "Ver detalle" del libro Crónicas Marcianas
        cy.contains(libroTitulo, /^Crónicas Marcianas$/)
            .closest(libroCards)
            .find(enlaceLibroDetalle)
            .click()

        // Verifica que la URL cambie a la página de detalle del libro
        cy.url().should('include', '/libros/9784829103745')

        // Verifica que se muestre la información del libro, sus unidades y sus préstamos
        cy.contains('h1', /^Crónicas Marcianas$/).should('be.visible')
        cy.contains(unidadesDisponibles, /^23$/).should('be.visible')
        cy.contains(unidadesPrestadas, /^2$/).should('be.visible')
        cy.get(prestamoCards).should('have.length', 2)
        cy.contains(prestamoUsuarioNombre, /^Ana López$/).should('be.visible')
        cy.contains(prestamoUsuarioNombre, /^Juan Pérez$/).should('be.visible')
    })

    it('puede volver a la página de inicio desde la página de detalle de libro', () => {
        cy.visit('/libros/9784829103745')

        // Hacer clic en el botón "Volver a Libros" para regresar al catálogo
        cy.contains('a', 'Volver a Libros').click()
        cy.url().should('match', /\/libros$/)

        // Verifica que se carguen los libros del catálogo
        cy.get(libroCards).should('have.length', 10)
        cy.contains(libroTitulo, /^Crónicas Marcianas$/).should('be.visible')

        // Hacer clic en el botón "Volver al inicio" para regresar a la página de inicio y verificar título
        cy.contains('a', 'Volver al inicio').click()
        cy.contains(inicioTitulo, /^Bienvenido a LecturasParaTodos$/).should('be.visible')
    })

    it('puede navegar a la página de libros desde la página de inicio y recargar', () => {
        cy.visit('/')

        // Hacer clic en el botón "Explorar libros" para ir al catálogo
        cy.contains('a', 'Explorar libros').click()

        // Verifica que la URL cambie a la página de libros y que se carguen las tarjetas
        cy.url().should('match', /\/libros$/)
        cy.get(libroCards).should('have.length', 10)

        // Recargar el catálogo usando el botón "Volver a cargar"
        cy.contains('button', 'Volver a cargar').click()

        // Verifica que vuelva a mostrar el estado de carga y luego las tarjetas de libros
        cy.contains('p', /^Cargando libros\.\.\.$/).should('be.visible')
        cy.get(libroCards).should('have.length', 10)
        cy.contains(libroTitulo, /^Crónicas Marcianas$/).should('be.visible')
    })

    it('permite paginar y filtrar libros por género en /libros', () => {
        cy.visit('/libros')

        // Avanzar a la página 2 y volver a la página 1
        cy.get(libroCards).should('have.length', 10)
        cy.contains('button', 'Siguiente').click()
        cy.contains('p', /^Página 2 de 2$/).should('be.visible')
        cy.get(libroCards).should('have.length', 2)

        // Filtrar por Terror y verificar que reinicia a la página 1
        cy.get('#categoria-filtro').select('Terror')
        cy.contains('p', /^Página 1 de 1$/).should('be.visible')
        cy.get(libroCards).should('have.length', 2)
        cy.contains(libroTitulo, /^Dracula$/).should('be.visible')
        cy.contains(libroTitulo, /^La Niebla$/).should('be.visible')
    })

    it('carga los usuarios en /usuarios y navega al detalle de un usuario con sus préstamos', () => {
        cy.visit('/usuarios')

        // Verifica que se carguen los 5 usuarios registrados
        cy.get(usuarioCards).should('have.length', 5)

        // Haz clic en "Ver detalle" de Carlos Muñoz
        cy.contains(usuarioNombre, /^Carlos Muñoz$/)
            .closest(usuarioCards)
            .find(enlaceUsuarioDetalle)
            .click()

        // Verifica que la URL y la información del usuario y sus préstamos se muestren
        cy.url().should('include', '/usuarios/44.444.444-4')
        cy.contains('h1', /^Carlos Muñoz$/).should('be.visible')
        cy.contains('Breve Historia de Chile').should('be.visible')
        cy.contains('Cómo funciona la música').should('be.visible')
    })

    it('muestra un página comodín si se navega a una ruta no definida, con enlace al inicio', () => {
        cy.visit('/noexiste')

        cy.contains('p', 'Error 404')
        cy.contains('h1', 'Página no encontrada')
        cy.contains('p', 'La página que estás buscando no existe o se ha eliminado.')

        cy.get(notFoundVolverInicio).should('be.visible').click()
        cy.location('pathname').should('eq', '/frontend2-eft')
        cy.contains(inicioTitulo, /^Bienvenido a LecturasParaTodos$/).should('be.visible')
    })
})
