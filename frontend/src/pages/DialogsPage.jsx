import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle, ArrowLeft, Loader } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { chatAPI } from '../api/client'

export default function DialogsPage() {
  const [dialogs, setDialogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    loadDialogs()
  }, [user, navigate])

  const loadDialogs = async () => {
    try {
      setLoading(true)
      const data = await chatAPI.getDialogs(user.username)
      setDialogs(Array.isArray(data) ? data : [])
    } catch (err) {
      setError('Не удалось загрузить диалоги')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleOpenDialog = (username) => {
    localStorage.setItem('chatWith', username)
    navigate('/chat')
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <Loader className="w-12 h-12 mx-auto mb-4 text-blue-500 animate-spin" />
          <p>Загрузка диалогов...</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
      >
        <ArrowLeft size={20} />
        Вернуться
      </button>

      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold mb-8">Диалоги</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 rounded-lg text-red-800 dark:text-red-200">
            {error}
          </div>
        )}

        {dialogs.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <MessageCircle className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600">Диалогов еще нет</p>
            <button
              onClick={() => navigate('/')}
              className="mt-6 px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
            >
              Перейти к статьям
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {dialogs.map((username) => (
              <div
                key={username}
                className="flex items-center justify-between p-4 bg-white rounded-lg shadow hover:shadow-lg transition-shadow border border-gray-200"
              >
                <div>
                  <p className="font-semibold">{username}</p>
                  <p className="text-sm text-gray-600">Нажмите чтобы открыть чат</p>
                </div>
                <button
                  onClick={() => handleOpenDialog(username)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center gap-2"
                >
                  <MessageCircle size={18} />
                  Открыть
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
