# Proyecto: Página para aplicación de entrenamiento

El presente proyecto corresponde a una página para una aplicación de entrenamiento. En ella se pueden explorar distintos planes de ejercicio. Para cada plan se pueden visualizar los ejercicios que lo componen y el total de calorías quemadas.

## Herramientas utilizadas

El proyecto se construyó usando React (con Vite). En él se utilizan llamadas **REST** (simuladas con MSW) para obtener información de los destinos. Por otra parte, utiliza **GraphQL** para obtener información detallada de cada destino de viaje.

Se utiliza Vitest para realizar pruebas unitarias y Cypress para pruebas E2E.

## Cómo ejecutar

Para ejecutar el proyecto se puede acceder al sitio publicado en GitHub Pages usando el siguiente enlace: 

``https://ncarrizoduoc.github.io/frontend2-semana8/``

También se pueden descargar los archivos para ser ejecutados de forma local (es importante instalar las dependencias con ``npm install``e inicializar MSW con ``npx msw init public/ --save`` para simular las llamadas REST)

Para ejecutar las pruebas, se pueden usar los siguientes comandos, definidos en **package.json**:
- ``npm run test:coverage`` -> Ejecuta las pruebas unitarias con Vitest y genera el informe de cobertura.
- ``npm run cy:run:servidor`` -> Ejecuta las pruebas E2E, levantando un servidor para simular mocks durante las pruebas.