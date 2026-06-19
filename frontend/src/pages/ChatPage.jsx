import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Send, ArrowLeft } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { chatAPI } from '../api/client'

export default function ChatPage() {
  const [messages, setMessages] = useState([])
  const [newMsg, setNewMsg] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const ref = useRef(null)
  const { user } = useAuth()
  const nav = useNavigate()
  const chatUser = localStorage.getItem('chatWith')

  useEffect(() => {
    if (!user || !chatUser) {
      nav('/dialogs')
      return
    }
    loadMsgs()
    const t = setInterval(loadMsgs, 3000)
    return () => clearInterval(t)
  }, [user, chatUser])

  useEffect(() => {
    ref.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const loadMsgs = async () => {
    try {
      const data = await chatAPI.getMessages(user.username, chatUser)
      setMessages(Array.isArray(data) ? data : [])
      setError('')
    } catch (err) {
      setError('Ошибка загрузки')
    } finally {
      setLoading(false)
    }
  }

  const handleSend = async (e) => {
    e.preventDefault()
    const text = newMsg.trim()
    
    if (!text) {
      setError('Напишите сообщение')
      return
    }
    if (text.length > 500) {
      setError('Максимум 500 символов')
      return
    }

    try {
      setSending(true)
      setError('')
      await chatAPI.sendMessage(user.username, chatUser, text)
      setNewMsg('')
      await loadMsgs()
    } catch (err) {
      setError('Ошибка отправки')
    } finally {
      setSending(false)
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <p>Загрузка чата...</p>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-white">
      <div className="bg-white border-b border-gray-300 p-4">
        <button onClick={() => nav('/dialogs')} className="flex items-center gap-2 text-blue-600 hover:text-blue-700 mb-2">
          <ArrowLeft size={20} />
          Назад
        </button>
        <h1 className="text-2xl font-bold">Чат с {chatUser}</h1>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {messages.length === 0 ? (
          <div className="flex justify-center items-center h-full text-gray-500">
            <p>Нет сообщений</p>
          </div>
        ) : (
          messages.map((msg, i) => {
            const text = msg.text ?? msg.message ?? msg.content ?? ''
            const sender = msg.sender ?? msg.from ?? ''
            return (
              <div key={i} className={`flex ${sender === user.username ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-xs px-4 py-2 rounded-lg ${
                    sender === user.username
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-300 text-gray-900'
                  }`}
                >
                  <p className="text-sm break-words">{text}</p>
                </div>
              </div>
            )
          })
        )}
        <div ref={ref} />
      </div>

      <div className="bg-white border-t border-gray-300 p-4">
        {error && <p className="text-red-600 text-sm mb-2">{error}</p>}
        <form onSubmit={handleSend} className="flex gap-2">
          <input
            type="text"
            placeholder="Сообщение..."
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value.slice(0, 500))}
            disabled={sending}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            disabled={sending || !newMsg.trim()}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg flex items-center gap-2"
          >
            <Send size={18} />
          </button>
        </form>
        <p className="text-xs text-gray-500 mt-1">{newMsg.length}/500</p>
      </div>
    </div>
  )
}