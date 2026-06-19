import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { MessageCircle, ArrowLeft, Loader } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { articleAPI } from '../api/client'

export default function ArticleViewPage() {
  const { id } = useParams()
  const [article, setArticle] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    loadArticle()
  }, [id])

  const loadArticle = async () => {
    try {
      setLoading(true)
      const data = await articleAPI.getAll()
      const found = data.find((a) => a.id == id)
      
      if (found) {
        setArticle(found)
      } else {
        setError('Статья не найдена')
      }
    } catch (err) {
      setError('Не удалось загрузить статью')
    } finally {
      setLoading(false)
    }
  }

  const handleChatWithAuthor = () => {
    if (!user) {
      navigate('/login')
      return
    }
    localStorage.setItem('chatWith', article.author)
    navigate('/chat')
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <Loader className="w-12 h-12 mx-auto mb-4 text-blue-500 animate-spin" />
          <p>Загрузка статьи...</p>
        </div>
      </div>
    )
  }

  if (error || !article) {
    return (
      <div>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
        >
          <ArrowLeft size={20} />
          Вернуться
        </button>
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold text-gray-900">
            {error || 'Статья не найдена'}
          </h2>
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
        Вернуться к статьям
      </button>

      <article className="max-w-3xl mx-auto bg-white rounded-lg shadow-lg p-8">
        <header className="mb-6 pb-6 border-b border-gray-200">
          <h1 className="text-4xl font-bold mb-4">{article.title}</h1>
          <p className="text-gray-600">
            Автор: <span className="font-semibold text-gray-900">{article.author}</span>
          </p>
        </header>

        <div className="prose max-w-none mb-8">
          <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">
            {article.content}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-200">
          <button
            onClick={handleChatWithAuthor}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg"
          >
            <MessageCircle size={20} />
            Написать автору
          </button>
        </div>
      </article>
    </div>
  )
}
