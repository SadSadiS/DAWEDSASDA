import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Menu, X, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const { user, logout } = useAuth()
  const nav = useNavigate()

  const handleLogout = () => {
    logout()
    nav('/')
  }

  return (
    <header className="bg-gray-800 text-white sticky top-0 z-50 shadow">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="text-2xl font-bold text-blue-500">
            MiniBlog
          </Link>

          <nav className="hidden md:flex gap-6 items-center">
            <Link to="/" className="hover:text-blue-300">Главная</Link>
            {user ? (
              <>
                <Link to="/article" className="hover:text-blue-300">Статья</Link>
                <Link to="/dialogs" className="hover:text-blue-300">Чаты</Link>
                <Link to="/profile" className="hover:text-blue-300">{user.username}</Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="flex items-center gap-1 hover:text-yellow-300 text-yellow-400">
                    <Shield size={16} />
                    Админ
                  </Link>
                )}
                <button onClick={handleLogout} className="px-3 py-1 bg-red-600 hover:bg-red-700 rounded text-sm">
                  Выход
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="hover:text-blue-300">Вход</Link>
                <Link to="/register" className="px-3 py-1 bg-blue-600 rounded text-sm">Регистр</Link>
              </>
            )}
          </nav>

          <button onClick={() => setIsOpen(!isOpen)} className="md:hidden">
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {isOpen && (
          <nav className="md:hidden pb-4 space-y-2">
            <Link to="/" className="block hover:text-blue-300 py-2" onClick={() => setIsOpen(false)}>
              Главная
            </Link>
            {user ? (
              <>
                <Link to="/article" className="block hover:text-blue-300 py-2" onClick={() => setIsOpen(false)}>
                  Создать статью
                </Link>
                <Link to="/dialogs" className="block hover:text-blue-300 py-2" onClick={() => setIsOpen(false)}>
                  Чаты
                </Link>
                <Link to="/profile" className="block hover:text-blue-300 py-2" onClick={() => setIsOpen(false)}>
                  Профиль
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="block text-yellow-400 hover:text-yellow-300 py-2" onClick={() => setIsOpen(false)}>
                    Админ панель
                  </Link>
                )}
                <button onClick={() => {
                  handleLogout()
                  setIsOpen(false)
                }} className="block w-full text-left text-red-400 hover:text-red-300 py-2">
                  Выход
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="block hover:text-blue-300 py-2" onClick={() => setIsOpen(false)}>
                  Вход
                </Link>
                <Link to="/register" className="block hover:text-blue-300 py-2" onClick={() => setIsOpen(false)}>
                  Регистрация
                </Link>
              </>
            )}
          </nav>
        )}
      </div>
    </header>
  )
}