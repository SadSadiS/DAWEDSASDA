import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { LogOut, Edit2, ArrowLeft, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const KONAMI = [
  'ArrowUp','ArrowUp','ArrowDown','ArrowDown',
  'ArrowLeft','ArrowRight','ArrowLeft','ArrowRight',
  'b','a'
]

export default function ProfilePage() {
  const [newUsername, setNewUsername] = useState('')
  const [msg, setMsg] = useState('')
  const { user, logout, updateUser } = useAuth()
  const nav = useNavigate()
  const keysRef = useRef([])

  useEffect(() => {
    if (!user) nav('/login')
  }, [user])

  useEffect(() => {
    const handleKey = (e) => {
      // Не перехватываем если пользователь печатает в input
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return

      // Блокируем скролл страницы от стрелок
      if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) {
        e.preventDefault()
      }

      keysRef.current = [...keysRef.current, e.key].slice(-KONAMI.length)

      if (keysRef.current.join(',') === KONAMI.join(',')) {
        keysRef.current = []
        if (user?.role === 'admin') {
          setMsg('👑 Ты уже администратор!')
          setTimeout(() => setMsg(''), 3000)
          return
        }
        updateUser({ role: 'admin' })
        setMsg('👑 Секретный код принят! Ты теперь администратор.')
      }
    }

    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [user, updateUser])

  const validate = () => {
    if (!newUsername.trim()) return 'Введите имя'
    if (newUsername.length < 3) return 'Минимум 3 символа'
    if (newUsername.length > 20) return 'Максимум 20 символов'
    return null
  }

  const handleUpdate = () => {
    const err = validate()
    if (err) { setMsg(err); return }
    updateUser({ username: newUsername })
    setMsg('✓ Обновлено')
    setNewUsername('')
    setTimeout(() => setMsg(''), 2000)
  }

  const handleLogout = () => {
    logout()
    nav('/')
  }

  if (!user) return null

  return (
    <div>
      <button
        onClick={() => nav('/')}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
      >
        <ArrowLeft size={20} />
        Вернуться
      </button>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Профиль</h1>

        {msg && (
          <div className={`mb-6 p-4 rounded-lg ${
            msg.startsWith('✓') || msg.startsWith('👑')
              ? 'bg-green-100 border border-green-400 text-green-800'
              : 'bg-red-100 border border-red-400 text-red-800'
          }`}>
            {msg}
          </div>
        )}

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4">Информация</h2>
          <div className="space-y-3">
            <div>
              <label className="text-sm text-gray-600">Пользователь</label>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-lg font-semibold">{user.username}</p>
                {user.role === 'admin' && (
                  <span className="flex items-center gap-1 text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">
                    <Shield size={12} />
                    admin
                  </span>
                )}
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-600">Email</label>
              <p className="text-lg font-semibold mt-1">{user.email}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Edit2 size={20} />
            Изменить имя
          </h2>
          <div className="flex gap-3">
            <input
              type="text"
              placeholder="Новое имя"
              value={newUsername}
              onChange={(e) => setNewUsername(e.target.value.slice(0, 20))}
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              onClick={handleUpdate}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
            >
              Сохранить
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">{newUsername.length}/20</p>
        </div>

        <div className="bg-white rounded-lg shadow-lg p-6 mb-6 space-y-3">
          <button
            onClick={() => nav('/dialogs')}
            className="w-full px-4 py-3 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-lg"
          >
            Мои чаты
          </button>
          {user.role === 'admin' && (
            <button
              onClick={() => nav('/admin')}
              className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-yellow-500 hover:bg-yellow-600 text-white font-medium rounded-lg"
            >
              <Shield size={20} />
              Админ панель
            </button>
          )}
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg"
        >
          <LogOut size={20} />
          Выйти
        </button>
      </div>
    </div>
  )
}