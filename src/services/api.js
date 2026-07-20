import axios from 'axios'

// 1. Create central Axios instance using environment variable
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'https://fakestoreapi.com',
  headers: {
    'Content-Type': 'application/json',
  },
})

// 2. Request Interceptor: Automatically attach auth token if available in localStorage
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('auth_token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// 3. Response Interceptor: Handle global errors (401, 403, 5xx) consistently
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    if (error.response) {
      const { status } = error.response
      if (status === 401) {
        console.warn('Global 401 Unauthorized: Session expired or missing authentication token.')
      } else if (status === 403) {
        console.warn('Global 403 Forbidden: You do not have permission to perform this action.')
      } else if (status >= 500) {
        console.error('Global 5xx Server Error:', error.response.data || error.message)
      }
    } else {
      console.error('Network Error / Server Unreachable:', error.message)
    }
    return Promise.reject(error)
  }
)

// 4. Named service functions for each API endpoint

export const getProducts = () => api.get('/products')

export const getCategories = () => api.get('/products/categories')

export const getProductById = (id) => api.get(`/products/${id}`)

export const getProductsByCategory = (category) => api.get(`/products/category/${category}`)

export const addToCart = (product) => {
  return api.post('/carts', {
    userId: 1,
    date: new Date().toISOString(),
    products: [{ productId: product.id, quantity: 1 }],
  })
}

export const getUserCart = (userId = 1) => api.get(`/carts/user/${userId}`)

export const deleteCart = (cartId) => api.delete(`/carts/${cartId}`)

export const getUserProfile = (userId = 1) => api.get(`/users/${userId}`)

export const updateUserProfile = (userId = 1, data) => api.put(`/users/${userId}`, data)

export const submitReview = (reviewData) => api.post('/users', reviewData)

export default api
