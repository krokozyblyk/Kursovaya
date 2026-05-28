import React, { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Star, ShoppingCart, Heart, ChevronLeft, ChevronRight, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import { useToast } from '../context/ToastContext'
import api from '../api'

export default function ProductDetail() {
  const { t } = useLanguage()
  const { id } = useParams()
  const { user } = useAuth()
  const { success, error: showError } = useToast()
  const [product, setProduct] = useState(null)
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [currentPhoto, setCurrentPhoto] = useState(0)
  const [isFavorite, setIsFavorite] = useState(false)
  const [reviewForm, setReviewForm] = useState({ rating: 5, text: '' })
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    loadData()
  }, [id])

  const loadData = async () => {
    try {
      const [productRes, reviewsRes] = await Promise.all([
        api.get(`/products/${id}`),
        api.get(`/reviews/product/${id}`)
      ])
      setProduct(productRes.data.product)
      setReviews(reviewsRes.data.reviews || [])

      // Проверить избранное
      if (user) {
        try {
          const favRes = await api.get('/favorites')
          const fav = favRes.data.favorites.find(f => f.product_id === parseInt(id))
          if (fav) setIsFavorite(fav.favorite_id)
        } catch(e) {}
      }
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleAddToCart = async () => {
    if (!user) {
      window.location.href = '/login'
      return
    }
    try {
      await api.post('/cart/add', { product_id: product.product_id, quantity: 1 })
      success(t('added'))
    } catch (error) {
      showError(t('error'))
    }
  }

  const handleFavorite = async () => {
    if (!user) {
      window.location.href = '/login'
      return
    }
    try {
      if (isFavorite) {
        await api.delete(`/favorites/${isFavorite}`)
        setIsFavorite(false)
      } else {
        const res = await api.post('/favorites/add', { product_id: product.product_id })
        setIsFavorite(res.data.favorite.favorite_id)
      }
    } catch (error) {
      console.error('Ошибка:', error)
    }
  }

  const handleSubmitReview = async (e) => {
    e.preventDefault()
    if (!user) {
      window.location.href = '/login'
      return
    }
    if (!reviewForm.text.trim()) {
      showError(t('yourReview'))
      return
    }
    setSubmitting(true)
    try {
      await api.post('/reviews', {
        product_id: product.product_id,
        rating: reviewForm.rating,
        text: reviewForm.text
      })
      setReviewForm({ rating: 5, text: '' })
      loadData()
    } catch (error) {
showError(t('error'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="loading__spinner"></div>
        <div style={{textAlign: 'center', marginTop: '1rem'}}>{t('loading')}</div>
      </div>
    )
  }

  if (!product) {
    return <div className="section"><div className="empty"><h2>{t('error')}</h2></div></div>
  }

  const photos = product.ProductPhotos?.length > 0 
    ? product.ProductPhotos.map(p => p.photo_url) 
    : ['https://images.pexels.com/photos/825947/pexels-photo-825947.jpeg?w=800&q=80']

  const hasDiscount = product.discount_percent > 0
  const displayPrice = Number(hasDiscount ? product.discount_price : product.sale_price) || 0

  return (
    <div className="section">
      <div className="product-detail">
        {/* Фото галерея */}
        <div className="product-gallery">
          <div className="product-gallery__main">
            <img 
              src={photos[currentPhoto]} 
              alt={product.name}
              className="product-gallery__image"
              onError={(e) => { e.target.src = 'https://placehold.co/600x600/6366f1/ffffff?text=Photo' }}
            />
            {hasDiscount && (
              <span className="product-gallery__badge">-{product.discount_percent}%</span>
            )}
          </div>
          {photos.length > 1 && (
            <div className="product-gallery__thumbs">
              {photos.map((photo, idx) => (
                <button 
                  key={idx}
                  className={`product-gallery__thumb ${idx === currentPhoto ? 'active' : ''}`}
                  onClick={() => setCurrentPhoto(idx)}
                >
                  <img src={photo} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Информация о товаре */}
        <div className="product-info">
          <h1 className="product-info__title">{product.name}</h1>

          <div className="product-info__rating">
            {[1,2,3,4,5].map(star => (
              <Star 
                key={star}
                size={20} 
                fill={star <= Math.round(product.rating) ? '#f59e0b' : 'none'} 
                color={star <= Math.round(product.rating) ? '#f59e0b' : '#d1d5db'}
              />
            ))}
            <span style={{ marginLeft: '0.5rem', fontWeight: '600' }}>{product.rating}</span>
            <span style={{ color: '#6b7280' }}>({reviews.length} {t('writeReview')})</span>
          </div>

          <div className="product-info__price">
            {hasDiscount ? (
              <>
                <span className="product-info__price--current">{displayPrice.toFixed(0)} ₽</span>
                <span className="product-info__price--old">{Number(product.sale_price).toFixed(0)} ₽</span>
                <span className="product-info__price--discount">{t('discount')} {(Number(product.sale_price) - displayPrice).toFixed(0)} ₽</span>
              </>
            ) : (
              <span className="product-info__price--current">{displayPrice.toFixed(0)} ₽</span>
            )}
          </div>

          {product.bonus_eligible && (
            <div className="product-info__bonus">
              🎁 {t('bonusEarned')} <strong>+{Math.floor(displayPrice / 2000) * 50} {t('bonus')}</strong>
            </div>
          )}

          <p className="product-info__description">{product.description}</p>

          {product.composition && (
            <div className="product-info__composition">
              <h3>{t('composition')}:</h3>
              <p>{product.composition}</p>
            </div>
          )}

          <div className="product-info__stock">
            <span className={`product-info__stock--${product.stock_quantity > 0 ? 'in' : 'out'}`}>
              {product.stock_quantity > 0 ? `✅ ${t('inStock')}: ${product.stock_quantity} ${t('items')}` : `❌ ${t('outOfStock')}`}
            </span>
          </div>

          {product.expiration_date && (
            <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>
              ⏰ {t('expirationDate')}: {new Date(product.expiration_date).toLocaleDateString('ru-RU')}
            </p>
          )}

          <div className="product-info__actions">
            <button className="btn btn--primary btn--lg" onClick={handleAddToCart} style={{ flex: 1 }}>
              <ShoppingCart size={20} />
              {t('addToCart')}
            </button>
            <button 
              className={`btn btn--lg favorite-btn-large ${isFavorite ? 'active' : ''}`}
              onClick={handleFavorite}
            >
              <Heart size={20} fill={isFavorite ? '#ef4444' : 'none'} color={isFavorite ? '#ef4444' : 'currentColor'} />
            </button>
          </div>
        </div>
      </div>

      {/* Отзывы */}
      <div className="product-reviews">
        <h2 className="product-reviews__title">{t('reviews')} ({reviews.length})</h2>

        {/* Форма отзыва */}
        {user ? (
          <form onSubmit={handleSubmitReview} className="product-reviews__form">
            <h3>{t('writeReview')}</h3>
            <div className="product-reviews__rating-select">
              <span>{t('yourRating')}</span>
              <div className="product-reviews__stars">
                {[1,2,3,4,5].map(star => (
                  <button
                    key={star}
                    type="button"
                    className={`product-reviews__star ${star <= reviewForm.rating ? 'active' : ''}`}
                    onClick={() => setReviewForm(prev => ({ ...prev, rating: star }))}
                  >
                    <Star size={24} fill={star <= reviewForm.rating ? '#f59e0b' : 'none'} color="#f59e0b" />
                  </button>
                ))}
              </div>
            </div>
            <textarea
              className="form__input"
              placeholder={t('writeProductReview')}
              value={reviewForm.text}
              onChange={(e) => setReviewForm(prev => ({ ...prev, text: e.target.value }))}
              rows={4}
              required
            />
            <button type="submit" className="btn btn--primary" disabled={submitting}>
              <Send size={16} />
              {submitting ? t('processing') : t('sendReview')}
            </button>
          </form>
        ) : (
          <div className="product-reviews__login">
            <p>{t('loginToReview')} <Link to="/login">{t('login')}</Link> / <Link to="/register">{t('registerBtn')}</Link></p>
          </div>
        )}

        {/* Список отзывов */}
        <div className="product-reviews__list">
          {reviews.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#6b7280', padding: '2rem' }}>{t('noReviews')}</p>
          ) : (
            reviews.map(review => (
              <div key={review.review_id} className="product-reviews__item">
                <div className="product-reviews__item-header">
                  <div className="product-reviews__item-user">
                    <div className="product-reviews__item-avatar">
                      {review.User?.first_name?.charAt(0) || '?'}
                    </div>
                    <div>
                      <strong>{review.User?.first_name} {review.User?.last_name}</strong>
                      <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                        {new Date(review.created_at).toLocaleDateString('ru-RU')}
                      </div>
                    </div>
                  </div>
                  <div className="product-reviews__item-rating">
                    {[1,2,3,4,5].map(star => (
                      <Star 
                        key={star}
                        size={16} 
                        fill={star <= review.rating ? '#f59e0b' : 'none'} 
                        color={star <= review.rating ? '#f59e0b' : '#d1d5db'}
                      />
                    ))}
                  </div>
                </div>
                <p className="product-reviews__item-text">{review.text}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
