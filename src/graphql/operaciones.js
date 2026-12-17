import { gql } from "@apollo/client";

export const OBTENER_LIBRO = gql`
  query ObtenerLibro($isbn: String!, $simularError: Boolean = false) {
    libro(isbn: $isbn, simularError: $simularError) {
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
  query ObtenerUsuario($rut: String!, $simularError: Boolean = false) {
    usuario(rut: $rut, simularError: $simularError) {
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