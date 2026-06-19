import { BookOpen, MessageCircle } from 'lucide-react'

export default function ArticleCard({ article, onView, onChat }) {
  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow p-6 border border-gray-200">
      <h2 className="text-xl font-bold mb-2 line-clamp-2">{article.title}</h2>
      
      <p className="text-sm text-gray-500 mb-3">
        Автор: <span className="font-medium">{article.author}</span>
      </p>
      
      <p className="text-gray-600 line-clamp-3 mb-4">
        {article.content}
      </p>

      <div className="flex gap-2">
        <button
          onClick={onView}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg "
        >
          <BookOpen size={18} />
          Читать
        </button>
        <button
          onClick={onChat}
          className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg "
        >
          <MessageCircle size={18} />
          Написать
        </button>
      </div>
    </div>
  )
}
