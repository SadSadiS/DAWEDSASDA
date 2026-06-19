import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { articleAPI } from '../api/client'

export default function ArticleCreatePage() {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const { user } = useAuth()
  const nav = useNavigate()

  const validate = () => {
    if (!title.trim()) return 'Напишите заголовок'
    if (title.length > 200) return 'Заголовок максимум 200 символов'
    if (!content.trim()) return 'Напишите текст'
    if (content.length > 5000) return 'Текст максимум 5000 символов'
    return null
  }

  const handlePublish = async (e) => {
    e.preventDefault()
    const err = validate()
    if (err) {
      setError(err)
      return
    }

    try {
      setLoading(true)
      const data = await articleAPI.create(title, content, user.username)
      if (data.success) {
        nav('/')
      } else {
        setError(data.error || 'Ошибка')
      }
    } catch (err) {
      setError('Ошибка сервера')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <button
        onClick={() => nav('/')}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
      >
        <ArrowLeft size={20} />
        Вернуться
      </button>

      <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <h1 className="text-3xl font-bold mb-6">Создание статьи</h1>

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 rounded-lg text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handlePublish} className="space-y-6">
          <div>
            <label className="block text-sm font-medium mb-2">Заголовок</label>
            <input
              type="text"
              placeholder="Введите заголовок статьи"
              value={title}
              onChange={(e) => setTitle(e.target.value.slice(0, 200))}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">{title.length}/200</p>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">Текст статьи</label>
            <textarea
              placeholder="Напишите текст вашей статьи..."
              value={content}
              onChange={(e) => setContent(e.target.value.slice(0, 5000))}
              rows="10"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
              disabled={loading}
            />
            <p className="text-xs text-gray-500 mt-1">{content.length}/5000</p>
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium rounded-lg"
            >
              <Send size={20} />
              {loading ? 'Опубликование...' : 'Опубликовать'}
            </button>
            <button
              type="button"
              onClick={() => nav('/')}
              disabled={loading}
              className="px-6 py-3 bg-gray-400 hover:bg-gray-500 disabled:bg-gray-300 text-white font-medium rounded-lg"
            >
              Отмена
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
