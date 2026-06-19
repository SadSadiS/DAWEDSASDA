import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { MessageCircle, BookOpen } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { articleAPI } from '../api/client'
import ArticleCard from '../components/ArticleCard'

export default function HomePage() {
  const [articles, setArticles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    loadArticles()
  }, [])

  const loadArticles = async () => {
    try {
      setLoading(true)
      const data = await articleAPI.getAll()
      setArticles(Array.isArray(data) ? data : [])
    } catch (err) {
      setError('Не удалось загрузить статьи')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const handleChatWithAuthor = (author) => {
    if (!user) {
      navigate('/login')
      return
    }
    localStorage.setItem('chatWith', author)
    navigate('/chat')
  }

  const handleViewArticle = (articleId) => {
    navigate(`/article/${articleId}`)
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center">
          <BookOpen className="w-12 h-12 mx-auto mb-4 text-blue-500 animate-spin" />
          <p>Загрузка статей...</p>
        </div>
      </div>
    )
  }

  return (
    <div>
      <div className="mb-12">
        <h1 className="text-4xl font-bold mb-4">Статьи</h1>
        <p className="text-gray-600">
          Добро пожаловать в наш мини-блог. Здесь вы можете читать статьи и общаться с авторами.
        </p>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-100 border border-red-400 rounded-lg text-red-800">
          {error}
        </div>
      )}

      {articles.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 mx-auto mb-4 text-gray-400" />
          <p className="text-gray-600 mb-6">Статей еще нет</p>
          {user && (
            <button
              onClick={() => navigate('/article')}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg "
            >
              Создать первую статью
            </button>
          )}
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {articles.map((article) => (
            <ArticleCard
              key={article.id}
              article={article}
              onView={() => handleViewArticle(article.id)}
              onChat={() => handleChatWithAuthor(article.author)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
