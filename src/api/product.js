// src/api/index.js
import axios from 'axios'

const API_BASE_URL = 'http://localhost:8081/api'

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
})

// 用户相关API
export const login = (data) => api.post('/user/login', data)
export const register = (data) => api.post('/user/register', data)

// 商品相关API
export const getProducts = () => api.get('/products')
export const getProductById = (id) => api.get(`/products/${id}`)
export const addProduct = (product) => api.post('/products', product)
export const updateProduct = (id, product) => api.put(`/products/${id}`, product)
export const deleteProduct = (id) => api.delete(`/products/${id}`)
export const getProductsByCategory = (categoryId) => api.get(`/products/category/${categoryId}`)
export const searchProducts = (keyword) => api.get(`/products/search?keyword=${keyword}`)

export default api