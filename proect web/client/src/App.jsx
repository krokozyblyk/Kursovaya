import React, { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import AnimatedBackground from './components/AnimatedBackground'
import Home from './pages/Home'
import Catalog from './pages/Catalog'
import ProductDetail from './pages/ProductDetail'
import AnimalDetail from './pages/AnimalDetail'
import Cart from './pages/Cart'
import Checkout from './pages/Checkout'
import Login from './pages/Login'
import Register from './pages/Register'
import Profile from './pages/Profile'
import Favorites from './pages/Favorites'
import Orders from './pages/Orders'
import Bonus from './pages/Bonus'
import Animals from './pages/Animals'
import Article from './pages/Article'
import Promotions from './pages/Promotions'
import Reservations from './pages/Reservations'
import MerchandiserDashboard from './pages/MerchandiserDashboard'
import AdminDashboard from './pages/AdminDashboard'
import Notifications from './pages/Notifications'
import ServiceBooking from './pages/ServiceBooking'
import Services from './pages/Services'
import { AuthProvider, useAuth } from './context/AuthContext'
import './index.css'

function PageWrapper({ children, bgType }) {
  const location = useLocation()

  useEffect(() => {
    document.body.className = ''
    document.body.classList.add(`page-${bgType}`)
    return () => { document.body.className = '' }
  }, [bgType, location])

  return (
    <>
      <AnimatedBackground type={bgType} />
      {children}
    </>
  )
}

function PrivateRoute({ children, requiredRole }) {
  const { user, loading } = useAuth()
  if (loading) return <div className="loading"><div className="loading__spinner"></div></div>
  if (!user) return <Navigate to="/login" />
  if (requiredRole && user.role !== requiredRole) return <Navigate to="/" />
  return children
}

function AppContent() {
  const { user } = useAuth()
  const location = useLocation()

  const getBgType = () => {
    const path = location.pathname
    if (path === '/' || path === '') return 'home'
    if (path === '/catalog') return 'catalog'
    if (path.startsWith('/products/')) return 'catalog'
    if (path === '/animals' || path.startsWith('/animals/')) return 'animals'
    if (path === '/cart') return 'cart'
    if (path === '/checkout') return 'cart'
    if (path === '/profile' || path === '/orders' || path === '/bonus' || path === '/favorites' || path === '/notifications') return 'profile'
    if (path === '/login' || path === '/register') return 'login'
    if (path.startsWith('/article/')) return 'article'
    if (path === '/merchandiser') return 'catalog'
    if (path === '/admin') return 'profile'
    return 'home'
  }

  return (
    <div className="app">
      <PageWrapper bgType={getBgType()}>
        <Header />
        <main className="page-enter">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/catalog" element={<Catalog />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/animals" element={<Animals />} />
            <Route path="/animals/:id" element={<AnimalDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<PrivateRoute><Checkout /></PrivateRoute>} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
            <Route path="/favorites" element={<PrivateRoute><Favorites /></PrivateRoute>} />
            <Route path="/orders" element={<PrivateRoute><Orders /></PrivateRoute>} />
            <Route path="/bonus" element={<PrivateRoute><Bonus /></PrivateRoute>} />
            <Route path="/notifications" element={<PrivateRoute><Notifications /></PrivateRoute>} />
            <Route path="/reservations" element={<PrivateRoute><Reservations /></PrivateRoute>} />
            <Route path="/article/:id" element={<Article />} />
            <Route path="/promotions" element={<Promotions />} />
            <Route path="/services" element={<Services />} />
            <Route path="/merchandiser" element={<PrivateRoute requiredRole="merchandiser"><MerchandiserDashboard /></PrivateRoute>} />
            <Route path="/admin" element={<PrivateRoute requiredRole="admin"><AdminDashboard /></PrivateRoute>} />
            <Route path="/services/book/:id" element={<PrivateRoute><ServiceBooking /></PrivateRoute>} />
            <Route path="*" element={<div className="section"><div className="empty"><h2 className="empty__title">404</h2><p className="empty__text">Страница не найдена</p></div></div>} />
          </Routes>
        </main>
        <Footer />
      </PageWrapper>
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
