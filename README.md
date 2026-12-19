# Proyecto: Página para biblioteca

El presente proyecto corresponde a una página para una biblioteca. En ella se puede explorar el catálogo de libros y el listado de usuarios registrados. Para cada libro se pueden visualizar los préstamos vigentes y usuarios solicitantes. Similarmente, para cada usuario se puede visualizar el listado de libros que ha solicitado para préstamo.

## Herramientas utilizadas

El proyecto se construyó usando React (con Vite). En él se utilizan llamadas HTTP hacia endpoints de una **API REST** (con respuestas simuladas con **MSW**) para obtener información de los libros en la página `/libros` y la información de usuarios en la página `/usuarios`. Con **MSW** también se simulan respuestas a consultas **GraphQL** para obtener información detallada de cada libro y usuario, respectivamente.

Otras herramientas utilizadas:
- **React Router**: Para configurar la navegación entre páginas.
- **React Redux**: Para configurar un estado global (persistir filtro de categoría de libros y página seleccionada para poder retornar desde página de detalle de libro).
- **Apollo Client**: Para configurar consultas GraphQL y obtener información detallada de libros y usuarios.
- **Tailwind CSS**: Para definir el diseño y estilo de la página.

Se utiliza Vitest para realizar pruebas unitarias y Cypress para pruebas E2E.

## Cómo ejecutar

Para ejecutar el proyecto se puede acceder al sitio publicado en GitHub Pages usando el siguiente enlace: 

`https://ncarrizoduoc.github.io/frontend2-eft/`

También se pueden descargar los archivos para ser ejecutados de forma local (es importante instalar las dependencias con `npm install` e inicializar MSW con `npx msw init public/ --save` para simular las llamadas REST y GraphQL).

Se puede desplegar la página en un servidor local usando el comando `npm run dev`

Para ejecutar las pruebas, se pueden usar los siguientes comandos, definidos en **package.json**:
- `npm run test:coverage` -> Ejecuta las pruebas unitarias con Vitest y genera el informe de cobertura.
- `npm run cy:coverage` -> Ejecuta las pruebas E2E, levantando un servidor para simular mocks durante las pruebas. Genera un informe de cobertura de las pruebas E2E y lo guarda en `coverage-e2e`