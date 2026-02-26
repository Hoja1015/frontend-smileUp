import axios from 'axios'

const api = axios.create({
  // Si la variable VITE_API_URL existe (sur Vercel), on l'utilise.
  // Sinon, on utilise localhost (sur ton PC).
  baseURL: import.meta.env.VITE_API_URL 
    ? `${import.meta.env.VITE_API_URL}/api` 
    : 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json' },
})

// Ajoute le token JWT automatiquement à chaque requête
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

// Déconnecte si le token expire (401)
api.interceptors.response.use(
  (res) => res,
  (err) => {
    // On vérifie que err.response existe pour éviter de faire planter l'app
    if (err.response && err.response.status === 401) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      // Évite la redirection infinie si tu es déjà sur la page d'accueil
      if (window.location.pathname !== '/') {
        window.location.href = '/'
      }
    }
    return Promise.reject(err)
  }
)

export default api