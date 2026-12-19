import { useEffect } from 'react'
import { useDispatch } from 'react-redux'
import './App.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Inicio from './pages/Inicio'
import Libros from './pages/Libros'
import LibroDetalle from './pages/LibroDetalle'
import Usuarios from './pages/Usuarios'
import UsuarioDetalle from './pages/UsuarioDetalle'
import NotFound from './pages/NotFound'
import { Routes, Route, useLocation } from 'react-router'
import { resetFiltros } from './store/catalogoSlice'


function App() {
  const { pathname } = useLocation()
  const dispatch = useDispatch()

  // Reiniciar filtro de categoría y paginación de libros si se sale de la página de libros (o detalle)
  useEffect(() => {
    const enSeccionLibros = pathname === '/libros' || pathname.startsWith('/libros/')
    if (!enSeccionLibros) {
      dispatch(resetFiltros())
    }
  }, [pathname, dispatch])

  return (
    <>
      <header>
        <Navbar />
      </header>
      <main className="flex flex-1 flex-col">
        <Routes>
          <Route path='/' element={<Inicio />}/>
          <Route path='/libros' element={<Libros />}/>
          <Route path='/libros/:isbn' element={<LibroDetalle />}/>
          <Route path='/usuarios' element={<Usuarios />} />
          <Route path='/usuarios/:rut' element={<UsuarioDetalle />} />
          <Route path='*' element={<NotFound />} />
        </Routes>
      </main>
      
      <Footer />
    </>
  )
}

export default App
