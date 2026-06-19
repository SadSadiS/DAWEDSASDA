import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Shield, Users, BookOpen, Ban, Trash2,
  ArrowLeft, Loader, RefreshCw, ShieldCheck, ShieldOff
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { adminAPI, articleAPI } from '../api/client'

function Toast({ toast }) {
  if (!toast) return null
  return (
    <div className={`fixed top-4 right-4 z-50 flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-white transition-all ${
      toast.type === 'error' ? 'bg-red-600' : 'bg-green-600'
    }`}>
      {toast.type === 'error' ? <Ban size={18} /> : <ShieldCheck size={18} />}
      {toast.msg}
    </div>
  )
}

export default function AdminPage() {
  const [tab, setTab] = useState('users')
  const [users, setUsers] = useState([])
  const [articles, setArticles] = useState([])
  const [loadingUsers, setLoadingUsers] = useState(true)
  const [loadingArticles, setLoadingArticles] = useState(true)
  const [actionLoading, setActionLoading] = useState(null)
  const [toast, setToast] = useState(null)
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/')
      return
    }
    loadUsers()
    loadArticles()
  }, [user])

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3000)
  }

  const loadUsers = async () => {
    try {
      setLoadingUsers(true)
      const data = await adminAPI.getUsers()
      setUsers(Array.isArray(data) ? data : [])
    } catch {
      showToast('Не удалось загрузить пользователей', 'error')
    } finally {
      setLoadingUsers(false)
    }
  }

  const loadArticles = async () => {
    try {
      setLoadingArticles(true)
      const data = await articleAPI.getAll()
      setArticles(Array.isArray(data) ? data : [])
    } catch {
      showToast('Не удалось загрузить статьи', 'error')
    } finally {
      setLoadingArticles(false)
    }
  }

  const handleBan = async (username, isBanned) => {
    setActionLoading(`ban-${username}`)
    try {
      if (isBanned) {
        await adminAPI.unbanUser(username)
        setUsers(prev => prev.map(u => u.username === username ? { ...u, banned: false } : u))
        showToast(`${username} разбанен`)
      } else {
        await adminAPI.banUser(username)
        setUsers(prev => prev.map(u => u.username === username ? { ...u, banned: true } : u))
        showToast(`${username} забанен`)
      }
    } catch {
      showToast('Ошибка при изменении статуса', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const handleToggleAdmin = async (username, isAdmin) => {
    if (!confirm(isAdmin
      ? `Убрать права администратора у ${username}?`
      : `Выдать права администратора ${username}?`
    )) return

    setActionLoading(`role-${username}`)
    try {
      if (isAdmin) {
        await adminAPI.removeAdmin(username)
        setUsers(prev => prev.map(u => u.username === username ? { ...u, role: 'user' } : u))
        showToast(`Права админа убраны у ${username}`)
      } else {
        await adminAPI.makeAdmin(username)
        setUsers(prev => prev.map(u => u.username === username ? { ...u, role: 'admin' } : u))
        showToast(`${username} теперь администратор`)
      }
    } catch {
      showToast('Ошибка при изменении роли', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  const handleDeleteArticle = async (id, title) => {
    if (!confirm(`Удалить статью "${title}"?`)) return
    setActionLoading(`article-${id}`)
    try {
      await adminAPI.deleteArticle(id)
      setArticles(prev => prev.filter(a => a.id !== id))
      showToast('Статья удалена')
    } catch {
      showToast('Ошибка при удалении статьи', 'error')
    } finally {
      setActionLoading(null)
    }
  }

  if (!user || user.role !== 'admin') return null

  const bannedCount = users.filter(u => u.banned).length
  const adminCount = users.filter(u => u.role === 'admin').length

  return (
    <div className="max-w-4xl mx-auto">
      <Toast toast={toast} />

      <button
        onClick={() => navigate('/')}
        className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-6"
      >
        <ArrowLeft size={20} />
        Вернуться
      </button>

      <div className="flex items-center gap-3 mb-8">
        <Shield className="text-yellow-500" size={32} />
        <h1 className="text-3xl font-bold">Админ панель</h1>
      </div>

      {/* Статистика */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {[
          { icon: <Users size={22} className="text-blue-600" />, bg: 'bg-blue-100', label: 'Пользователей', value: users.length },
          { icon: <BookOpen size={22} className="text-green-600" />, bg: 'bg-green-100', label: 'Статей', value: articles.length },
          { icon: <Ban size={22} className="text-red-600" />, bg: 'bg-red-100', label: 'Забанено', value: bannedCount },
          { icon: <Shield size={22} className="text-yellow-600" />, bg: 'bg-yellow-100', label: 'Админов', value: adminCount },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-lg shadow p-4 border border-gray-200">
            <div className="flex items-center gap-3">
              <div className={`p-2 ${s.bg} rounded-lg`}>{s.icon}</div>
              <div>
                <p className="text-xs text-gray-500">{s.label}</p>
                <p className="text-2xl font-bold">{s.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Вкладки */}
      <div className="flex gap-2 mb-6">
        {[
          { id: 'users', icon: <Users size={18} />, label: 'Пользователи' },
          { id: 'articles', icon: <BookOpen size={18} />, label: 'Статьи' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg font-medium transition-colors ${
              tab === t.id
                ? 'bg-blue-600 text-white'
                : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {/* Пользователи */}
      {tab === 'users' && (
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Список пользователей</h2>
            <button onClick={loadUsers} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
              <RefreshCw size={15} /> Обновить
            </button>
          </div>

          {loadingUsers ? (
            <div className="flex justify-center p-12">
              <Loader className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          ) : users.length === 0 ? (
            <div className="text-center p-12 text-gray-400">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Пользователей нет</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {users.map((u) => (
                <div key={u.username} className="flex items-center justify-between p-4 hover:bg-gray-50 gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center font-bold text-blue-600 shrink-0">
                      {u.username?.[0]?.toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium">{u.username}</p>
                        {u.role === 'admin' && (
                          <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-0.5 rounded-full font-medium">
                            admin
                          </span>
                        )}
                        {u.banned && (
                          <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium">
                            забанен
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 truncate">{u.email}</p>
                    </div>
                  </div>

                  {/* Не показываем кнопки для себя */}
                  {u.username !== user.username && (
                    <div className="flex gap-2 shrink-0">
                      {/* Кнопка выдачи/снятия роли админа */}
                      <button
                        onClick={() => handleToggleAdmin(u.username, u.role === 'admin')}
                        disabled={!!actionLoading}
                        title={u.role === 'admin' ? 'Снять права админа' : 'Сделать админом'}
                        className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 ${
                          u.role === 'admin'
                            ? 'bg-yellow-100 hover:bg-yellow-200 text-yellow-700'
                            : 'bg-gray-100 hover:bg-gray-200 text-gray-600'
                        }`}
                      >
                        {actionLoading === `role-${u.username}` ? (
                          <Loader size={15} className="animate-spin" />
                        ) : u.role === 'admin' ? (
                          <ShieldOff size={15} />
                        ) : (
                          <ShieldCheck size={15} />
                        )}
                        <span className="hidden sm:inline">
                          {u.role === 'admin' ? 'Снять' : 'Админ'}
                        </span>
                      </button>

                      {/* Кнопка бана (только для не-админов) */}
                      {u.role !== 'admin' && (
                        <button
                          onClick={() => handleBan(u.username, u.banned)}
                          disabled={!!actionLoading}
                          className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 ${
                            u.banned
                              ? 'bg-green-100 hover:bg-green-200 text-green-700'
                              : 'bg-red-100 hover:bg-red-200 text-red-700'
                          }`}
                        >
                          {actionLoading === `ban-${u.username}` ? (
                            <Loader size={15} className="animate-spin" />
                          ) : (
                            <Ban size={15} />
                          )}
                          <span className="hidden sm:inline">
                            {u.banned ? 'Разбанить' : 'Забанить'}
                          </span>
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Статьи */}
      {tab === 'articles' && (
        <div className="bg-white rounded-lg shadow border border-gray-200">
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <h2 className="text-lg font-semibold">Список статей</h2>
            <button onClick={loadArticles} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700">
              <RefreshCw size={15} /> Обновить
            </button>
          </div>

          {loadingArticles ? (
            <div className="flex justify-center p-12">
              <Loader className="w-8 h-8 text-blue-500 animate-spin" />
            </div>
          ) : articles.length === 0 ? (
            <div className="text-center p-12 text-gray-400">
              <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p>Статей нет</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {articles.map((article) => (
                <div key={article.id} className="flex items-center justify-between p-4 hover:bg-gray-50 gap-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium truncate">{article.title}</p>
                    <p className="text-sm text-gray-500">
                      Автор: <span className="font-medium">{article.author}</span>
                    </p>
                    <p className="text-sm text-gray-400 line-clamp-1 mt-0.5">{article.content}</p>
                  </div>
                  <button
                    onClick={() => handleDeleteArticle(article.id, article.title)}
                    disabled={!!actionLoading}
                    className="flex items-center gap-1.5 px-3 py-2 bg-red-100 hover:bg-red-200 text-red-700 rounded-lg text-sm font-medium transition-colors disabled:opacity-50 shrink-0"
                  >
                    {actionLoading === `article-${article.id}` ? (
                      <Loader size={15} className="animate-spin" />
                    ) : (
                      <Trash2 size={15} />
                    )}
                    <span className="hidden sm:inline">Удалить</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}