import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import { Star, ShoppingCart, Heart, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import api from '../api'

export default function ProductCard({ product, onUpdate }) {
  const { user, addToLocalCart, addToLocalFavorites, removeFromLocalFavorites, isInLocalFavorites, refreshServerFavorites, getServerFavoriteId } = useAuth()
  const { success, info } = useToast()
  const { t } = useLanguage()
  const [added, setAdded] = useState(false)
  const [stock, setStock] = useState(product.stock_quantity || 0)

  const isFavorite = isInLocalFavorites(product.product_id)

  const categoryFallbacks = {
    1: 'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600&q=80',
    2: 'https://images.unsplash.com/photo-1576201836106-db1758fd1c97?w=600&q=80',
    3: 'https://images.unsplash.com/photo-1601758124510-52d02ddb7cbd?w=600&q=80',
    4: 'https://images.unsplash.com/photo-1601758124510-52d02ddb7cbd?w=600&q=80',
    5: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=600&q=80'
  }
  const fallbackImage = categoryFallbacks[product.category_id] || 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&q=80'
  const imageUrl = product.ProductPhotos?.[0]?.photo_url || fallbackImage

  const getStockColor = (qty) => {
    if (qty <= 10) return '#ef4444'
    if (qty <= 34) return '#eab308'
    return '#22c55e'
  }

  const getStockLabel = (qty) => {
    if (qty <= 10) return t('lowStock')
    if (qty <= 34) return t('limitedStock')
    return t('inStock')
  }

  const hasDiscount = product.discount_percent > 0
  const displayPrice = Number(hasDiscount ? product.discount_price : product.sale_price) || 0

  const handleImageError = (e) => {
    e.target.src = fallbackImage
  }

  const handleAddToCart = async () => {
    if (stock <= 0) {
      info(t('outOfStock'))
      return
    }
    
    if (!user) {
      // Для неавторизованных - добавляем в локальную корзину
      addToLocalCart(product, 1)
      setAdded(true)
      setStock(prev => prev - 1)
      setTimeout(() => setAdded(false), 2000)
      success(`${product.name}: ${t('added')}`)
      window.dispatchEvent(new Event('cartUpdated'))
      return
    }
    
    try {
      await api.post('/cart/add', { product_id: product.product_id, quantity: 1 })
      setAdded(true)
      setStock(prev => prev - 1)
      setTimeout(() => setAdded(false), 2000)
      success(`${product.name}: ${t('added')}`)
      window.dispatchEvent(new Event('cartUpdated'))
    } catch (error) {
      info(t('cart'))
    }
  }

  const handleFavorite = async () => {
    if (!user) {
      if (isFavorite) {
        removeFromLocalFavorites(product.product_id)
        info(t('favorites'))
      } else {
        addToLocalFavorites(product)
        success(t('addedToFavorites') || 'Добавлено в избранное')
      }
      return
    }

    try {
      if (isFavorite) {
        const favId = getServerFavoriteId(product.product_id)
        if (favId) {
          await api.delete(`/favorites/${favId}`)
        }
        removeFromLocalFavorites(product.product_id)
        info(t('removedFromFavorites') || 'Удалено из избранного')
      } else {
        await api.post('/favorites/add', { product_id: product.product_id })
        addToLocalFavorites(product)
        success(t('addedToFavorites') || 'Добавлено в избранное')
      }
      await refreshServerFavorites()
    } catch (error) {
      console.error('Ошибка:', error)
      info(t('error'))
    }
  }

  return (
    <div className="card product-card">
      <Link to={`/products/${product.product_id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <div className="card__image-wrapper">
          <img 
            src={imageUrl} 
            alt={product.name}
            className="card__image"
            onError={handleImageError}
          />
          {hasDiscount && (
            <span className="card__discount-badge">-{product.discount_percent}%</span>
          )}
        </div>
      </Link>
      <div className="card__content">
        <Link to={`/products/${product.product_id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
          <h3 className="card__title" title={product.name}>{product.name}</h3>
        </Link>
        
        <div className="card__rating">
          {[1,2,3,4,5].map(star => (
            <Star 
              key={star}
              size={14} 
              fill={star <= Math.round(product.rating) ? '#f59e0b' : 'none'} 
              color={star <= Math.round(product.rating) ? '#f59e0b' : '#d1d5db'}
            />
          ))}
          <span style={{ fontSize: '0.8rem', color: '#6b7280', marginLeft: '0.25rem' }}>
            {product.rating}
          </span>
        </div>

        <div className="card__price">
          {hasDiscount ? (
            <>
              <span className="card__price--discount">{displayPrice.toFixed(0)} ₽</span>
              <span className="card__price--old">{Number(product.sale_price).toFixed(0)} ₽</span>
            </>
          ) : (
            <span className="card__price--current">{displayPrice.toFixed(0)} ₽</span>
          )}
        </div>

        {product.bonus_eligible && (
          <p style={{ fontSize: '0.75rem', color: '#f59e0b', fontWeight: '600', margin: '0.25rem 0' }}>
            🎁 +{Math.floor(displayPrice / 2000) * 50} {t('bonus')}
          </p>
        )}

        {product.stock_quantity !== undefined && product.stock_quantity !== null && (
          <p style={{ 
            fontSize: '0.7rem', 
            fontWeight: '600', 
            margin: '0.25rem 0',
            color: getStockColor(stock),
            display: 'flex',
            alignItems: 'center',
            gap: '0.25rem'
          }}>
            <span style={{
              width: '6px',
              height: '6px',
              borderRadius: '50%',
              background: getStockColor(stock)
            }} />
            {getStockLabel(stock)} ({stock} {t('items')})
          </p>
        )}

        <div className="card__actions">
          <button 
            className={`btn ${added ? 'btn--success' : 'btn--primary'} btn--sm`}
            onClick={handleAddToCart}
            disabled={added}
          >
            {added ? <Check size={16} /> : <ShoppingCart size={16} />}
            {added ? t('added') : t('addToCart')}
          </button>
          <button 
            className={`btn btn--outline btn--sm favorite-btn ${isFavorite ? 'active' : ''}`}
            onClick={handleFavorite}
          >
            <Heart size={16} fill={isFavorite ? '#ef4444' : 'none'} color={isFavorite ? '#ef4444' : 'currentColor'} />
          </button>
        </div>
      </div>
    </div>
  )
}
