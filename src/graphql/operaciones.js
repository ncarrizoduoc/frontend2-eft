import { gql } from "@apollo/client";

export const OBTENER_LIBRO = gql`
  query ObtenerLibro($isbn: String!) {
    libro(isbn: $isbn) {
      isbn
      nombre
      autor
      genero
      url
      stock
      descripcion
      prestamos {
        id
        rutUsuario
        isbnLibro
        fechaPrestamo
        fechaDevolucion
        usuario {
          rut
          nombre
          email
        }
      }
    }
  }
`;

export const OBTENER_USUARIO = gql`
  query ObtenerUsuario($rut: String!) {
    usuario(rut: $rut) {
      rut
      nombre
      email
      prestamos {
        id
        rutUsuario
        isbnLibro
        fechaPrestamo
        fechaDevolucion
        libro {
          isbn
          nombre
          autor
          genero
          url
        }
      }
    }
  }
`;