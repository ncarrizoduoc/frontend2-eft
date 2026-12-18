import './App.css'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Inicio from './pages/Inicio'
import Libros from './pages/Libros'
import LibroDetalle from './pages/LibroDetalle'
import Usuarios from './pages/Usuarios'
import UsuarioDetalle from './pages/UsuarioDetalle'
import NotFound from './pages/NotFound'
import { Routes, Route } from 'react-router'


function App() {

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
