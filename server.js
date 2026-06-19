const express = require('express')
const cors = require('cors')
const sqlite3 = require('sqlite3').verbose()
const path = require('path')
const fs = require('fs')

const app = express()

app.use(cors())
app.use(express.json())

const distPath = path.join(__dirname, 'dist')
const isDist = fs.existsSync(distPath)

if (isDist) {
  app.use(express.static(distPath))
}

const db = new sqlite3.Database('./database.db')

db.serialize(() => {

  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE,
      email TEXT UNIQUE,
      password TEXT,
      role TEXT DEFAULT 'user',
      banned INTEGER DEFAULT 0
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT,
      content TEXT,
      author TEXT
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender TEXT,
      receiver TEXT,
      text TEXT
    )
  `)

  db.run(`ALTER TABLE users ADD COLUMN role TEXT DEFAULT 'user'`, () => {})
  db.run(`ALTER TABLE users ADD COLUMN banned INTEGER DEFAULT 0`, () => {})

})

// ─── AUTH ────────────────────────────────────────────────

app.post('/api/register', (req, res) => {
  const { username, email, password } = req.body

  db.get(`SELECT COUNT(*) as count FROM users`, [], (err, row) => {
    const role = row.count === 0 ? 'admin' : 'user'

    db.run(
      `INSERT INTO users (username, email, password, role) VALUES (?, ?, ?, ?)`,
      [username, email, password, role],
      (err) => {
        if (err) {
          res.json({ success: false, error: 'Пользователь уже существует' })
        } else {
          res.json({ success: true })
        }
      }
    )
  })
})

app.post('/api/login', (req, res) => {
  const { email, password } = req.body

  db.get(
    `SELECT * FROM users WHERE email = ? AND password = ?`,
    [email, password],
    (err, user) => {
      if (!user) {
        return res.json({ success: false, error: 'Неверные данные' })
      }
      if (user.banned) {
        return res.json({ success: false, error: 'Аккаунт заблокирован' })
      }
      res.json({ success: true, user })
    }
  )
})

// ─── ARTICLES ────────────────────────────────────────────

app.get('/api/articles', (req, res) => {
  db.all(`SELECT * FROM articles ORDER BY id DESC`, [], (err, articles) => {
    res.json(articles)
  })
})

app.post('/api/articles', (req, res) => {
  const { title, content, author } = req.body

  db.run(
    `INSERT INTO articles (title, content, author) VALUES (?, ?, ?)`,
    [title, content, author],
    (err) => {
      if (err) {
        res.json({ success: false, error: 'Ошибка публикации' })
      } else {
        res.json({ success: true })
      }
    }
  )
})

// ─── MESSAGES ────────────────────────────────────────────

app.get('/api/messages/:user1/:user2', (req, res) => {
  const { user1, user2 } = req.params

  db.all(
    `SELECT * FROM messages
     WHERE (sender = ? AND receiver = ?)
     OR    (sender = ? AND receiver = ?)
     ORDER BY id ASC`,
    [user1, user2, user2, user1],
    (err, messages) => {
      res.json(messages)
    }
  )
})

app.post('/api/messages', (req, res) => {
  const { sender, receiver, text } = req.body

  db.run(
    `INSERT INTO messages (sender, receiver, text) VALUES (?, ?, ?)`,
    [sender, receiver, text],
    (err) => {
      res.json(err ? { success: false } : { success: true })
    }
  )
})

app.get('/api/dialogs/:username', (req, res) => {
  const { username } = req.params

  db.all(
    `SELECT * FROM messages WHERE sender = ? OR receiver = ?`,
    [username, username],
    (err, messages) => {
      const dialogs = []
      messages.forEach(m => {
        const user = m.sender === username ? m.receiver : m.sender
        if (!dialogs.includes(user)) dialogs.push(user)
      })
      res.json(dialogs)
    }
  )
})

// ─── ADMIN ───────────────────────────────────────────────

app.get('/api/admin/users', (req, res) => {
  db.all(
    `SELECT id, username, email, role, banned FROM users ORDER BY id ASC`,
    [],
    (err, users) => {
      res.json(users)
    }
  )
})

app.post('/api/admin/users/:username/ban', (req, res) => {
  db.run(
    `UPDATE users SET banned = 1 WHERE username = ?`,
    [req.params.username],
    (err) => { res.json(err ? { success: false } : { success: true }) }
  )
})

app.post('/api/admin/users/:username/unban', (req, res) => {
  db.run(
    `UPDATE users SET banned = 0 WHERE username = ?`,
    [req.params.username],
    (err) => { res.json(err ? { success: false } : { success: true }) }
  )
})

app.post('/api/admin/users/:username/make-admin', (req, res) => {
  db.run(
    `UPDATE users SET role = 'admin' WHERE username = ?`,
    [req.params.username],
    (err) => { res.json(err ? { success: false } : { success: true }) }
  )
})

app.post('/api/admin/users/:username/remove-admin', (req, res) => {
  db.run(
    `UPDATE users SET role = 'user' WHERE username = ?`,
    [req.params.username],
    (err) => { res.json(err ? { success: false } : { success: true }) }
  )
})

app.delete('/api/admin/articles/:id', (req, res) => {
  db.run(
    `DELETE FROM articles WHERE id = ?`,
    [req.params.id],
    (err) => { res.json(err ? { success: false } : { success: true }) }
  )
})

// ─── SPA FALLBACK ─────────────────────────────────────────
// Только если собран dist, иначе фронт крутится на Vite
if (isDist) {
  app.get('*', (req, res) => {
    res.sendFile(path.join(distPath, 'index.html'))
  })
}

// ─── START ────────────────────────────────────────────────
app.listen(3000, () => {
  console.log('SERVER STARTED: http://localhost:3000')
  if (!isDist) {
    console.log('Фронт запускай отдельно: npm run dev')
  }
})