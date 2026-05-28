import React, { createContext, useContext, useState, useEffect } from 'react'
import api from '../api'

const AuthContext = createContext()

const CART_KEY = 'prizma_cart'
const FAVORITES_KEY = 'prizma_favorites'

// Загрузка из localStorage сразу
const loadFromStorage = (key, defaultValue = []) => {
  try {
    const saved = localStorage.getItem(key)
    return saved ? JSON.parse(saved) : defaultValue
  } catch (e) {
    console.error('Error parsing', key, e)
    return defaultValue
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)
  const [localCart, setLocalCart] = useState(() => loadFromStorage(CART_KEY))
  // localFavorites хранит массив product_id (number[])
  const [localFavorites, setLocalFavorites] = useState(() => {
    const raw = loadFromStorage(FAVORITES_KEY)
    if (!Array.isArray(raw)) return []
    return raw
      .map((x) => (typeof x === 'number' ? x : x?.product_id))
      .map((x) => Number(x))
      .filter((x) => Number.isFinite(x))
  })
  const [serverFavorites, setServerFavorites] = useState([])

  // Сохранение корзины в localStorage при изменениях
  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(localCart))
    console.log('Cart saved:', localCart.length, 'items')
  }, [localCart])

  // Сохранение избранного в localStorage при изменениях
  useEffect(() => {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(localFavorites))
    console.log('Favorites saved:', localFavorites.length, 'items')
  }, [localFavorites])

  // Проверка токена при загрузке
  useEffect(() => {
    const token = localStorage.getItem('token')
    if (token) {
      api.get('/auth/profile')
        .then(async res => {
          setUser(res.data.user)
          // Загружаем корзину с сервера после входа
          try {
            const cartRes = await api.get('/cart')
            const serverCart = cartRes.data.cart || []
            if (serverCart.length > 0) {
              setLocalCart(serverCart.map(item => ({ product_id: item.product_id, quantity: item.quantity })))
            }
          } catch (e) {
            console.error('Error loading cart:', e)
          }
          // Загружаем избранное с сервера
          try {
            const favRes = await api.get('/favorites')
            const serverFavs = favRes.data.favorites || []
            setServerFavorites(serverFavs)
            setLocalFavorites(serverFavs.map(f => f.product_id))
          } catch (e) {
            console.error('Error loading favorites:', e)
          }
        })
        .catch(() => {
          localStorage.removeItem('token')
        })
        .finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [])

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password })
    localStorage.setItem('token', res.data.token)
    setUser(res.data.user)
    
    // После входа синхронизируем корзину
    try {
      const cartRes = await api.get('/cart')
      const serverCart = cartRes.data.cart || []
      const mergedCart = [...serverCart]
      
      for (const localItem of localCart) {
        const existing = mergedCart.find(item => item.product_id === localItem.product_id)
        if (existing) {
          existing.quantity += localItem.quantity
        } else {
          mergedCart.push(localItem)
        }
      }
      
      for (const item of mergedCart) {
        if (item.cart_id) {
          await api.put(`/cart/${item.cart_id}`, { quantity: item.quantity })
        } else {
          await api.post('/cart/add', { product_id: item.product_id, quantity: item.quantity })
        }
      }
      
      setLocalCart([])
      localStorage.removeItem(CART_KEY)
    } catch (e) {
      console.error('Error syncing cart:', e)
    }

    try {
      const favRes = await api.get('/favorites')
      const serverFavs = favRes.data.favorites || []
      const serverFavIds = serverFavs.map(f => f.product_id)
      
      for (const productId of localFavorites) {
        if (!serverFavIds.includes(productId)) {
          await api.post('/favorites/add', { product_id: productId })
        }
      }
      
      const refreshed = await api.get('/favorites')
      const refreshedFavs = refreshed.data.favorites || []
      setServerFavorites(refreshedFavs)
      setLocalFavorites(refreshedFavs.map(f => f.product_id))
    } catch (e) {
      console.error('Error syncing favorites:', e)
    }
    
    return res.data.user
  }

  const register = async (data) => {
    const res = await api.post('/auth/register', data)
    localStorage.setItem('token', res.data.token)
    setUser(res.data.user)
    
    setLocalCart([])
    setLocalFavorites([])
    localStorage.removeItem(CART_KEY)
    localStorage.removeItem(FAVORITES_KEY)
    
    return res.data.user
  }

  const logout = () => {
    localStorage.removeItem('token')
    setUser(null)
    setServerFavorites([])
  }

  const updateProfile = (updates) => {
    setUser(prev => ({ ...prev, ...updates }))
  }

  const addToLocalCart = (product, quantity = 1) => {
    setLocalCart(prev => {
      const existing = prev.find(item => item.product_id === product.product_id)
      if (existing) {
        return prev.map(item => 
          item.product_id === product.product_id 
            ? { ...item, quantity: item.quantity + quantity }
            : item
        )
      }
      return [...prev, { ...product, quantity }]
    })
  }

  const removeFromLocalCart = (productId) => {
    setLocalCart(prev => prev.filter(item => item.product_id !== productId))
  }

  const updateLocalCartQuantity = (productId, quantity) => {
    if (quantity <= 0) {
      removeFromLocalCart(productId)
    } else {
      setLocalCart(prev => prev.map(item => 
        item.product_id === productId ? { ...item, quantity } : item
      ))
    }
  }

  const addToLocalFavorites = (product) => {
    setLocalFavorites(prev => {
      const id = Number(product?.product_id)
      if (!Number.isFinite(id)) return prev
      if (prev.includes(id)) return prev
      return [...prev, id]
    })
  }

  const removeFromLocalFavorites = (productId) => {
    const id = Number(productId)
    setLocalFavorites(prev => prev.filter(x => x !== id))
  }

  const isInLocalFavorites = (productId) => {
    const id = Number(productId)
    return localFavorites.includes(id)
  }

  const getServerFavoriteId = (productId) => {
    const id = Number(productId)
    const fav = (serverFavorites || []).find(f => Number(f.product_id) === id)
    return fav?.favorite_id || null
  }

  const refreshServerFavorites = async () => {
    if (!user) return
    try {
      const favRes = await api.get('/favorites')
      const serverFavs = favRes.data.favorites || []
      setServerFavorites(serverFavs)
      setLocalFavorites(serverFavs.map(f => f.product_id))
    } catch (e) {
      console.error('Error refreshing favorites:', e)
    }
  }

  return (
    <AuthContext.Provider value={{ 
      user, setUser, login, register, logout, updateProfile, loading,
      localCart, setLocalCart, addToLocalCart, removeFromLocalCart, updateLocalCartQuantity,
      localFavorites, setLocalFavorites, addToLocalFavorites, removeFromLocalFavorites, isInLocalFavorites,
      serverFavorites, refreshServerFavorites, getServerFavoriteId
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
