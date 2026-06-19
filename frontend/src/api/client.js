const API_URL = '/api'

export const apiCall = async (endpoint, options = {}) => {
  const url = `${API_URL}${endpoint}`
  
  try {
    const response = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.error || 'API Error')
    }

    return data
  } catch (error) {
    throw error
  }
}

export const authAPI = {
  register: (username, email, password) =>
    apiCall('/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    }),

  login: (email, password) =>
    apiCall('/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    }),
}

export const articleAPI = {
  getAll: () =>
    apiCall('/articles'),

  create: (title, content, author) =>
    apiCall('/articles', {
      method: 'POST',
      body: JSON.stringify({ title, content, author }),
    }),

  getById: (id) =>
    apiCall(`/articles/${id}`),
}

export const chatAPI = {
  getDialogs: (username) =>
    apiCall(`/dialogs/${username}`),

  getMessages: (user1, user2) =>
    apiCall(`/messages/${user1}/${user2}`),

  sendMessage: (sender, receiver, message) =>
    apiCall('/messages', {
      method: 'POST',
      body: JSON.stringify({ sender, receiver, text: message }),
    }),
}

export const adminAPI = {
  getUsers: () =>
    apiCall('/admin/users'),

  banUser: (username) =>
    apiCall(`/admin/users/${username}/ban`, {
      method: 'POST',
    }),

  unbanUser: (username) =>
    apiCall(`/admin/users/${username}/unban`, {
      method: 'POST',
    }),

  makeAdmin: (username) =>
    apiCall(`/admin/users/${username}/make-admin`, {
      method: 'POST',
    }),

  removeAdmin: (username) =>
    apiCall(`/admin/users/${username}/remove-admin`, {
      method: 'POST',
    }),

  deleteArticle: (id) =>
    apiCall(`/admin/articles/${id}`, {
      method: 'DELETE',
    }),
}