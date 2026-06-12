import { Routes, Route, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Home from './pages/Home'
import Departments from './pages/Departments'
import DepartmentDetail from './pages/DepartmentDetail'
import Diseases from './pages/Diseases'
import Examinations from './pages/Examinations'
import Staff from './pages/Staff'
import Mechanics from './pages/Mechanics'
import DLC from './pages/DLC'
import Mods from './pages/Mods'
import Guide from './pages/Guide'
import About from './pages/About'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <>
      <ScrollToTop />
      <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/departments" element={<Departments />} />
      <Route path="/departments/:id" element={<DepartmentDetail />} />
      <Route path="/diseases" element={<Diseases />} />
      <Route path="/examinations" element={<Examinations />} />
      <Route path="/staff" element={<Staff />} />
      <Route path="/mechanics" element={<Mechanics />} />
      <Route path="/dlc" element={<DLC />} />
      <Route path="/mods" element={<Mods />} />
      <Route path="/guide" element={<Guide />} />
      <Route path="/about" element={<About />} />
    </Routes>
    </>
  )
}
