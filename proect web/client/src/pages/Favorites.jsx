import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import ProfileSidebar from '../components/ProfileSidebar'
import api from '../api'

export default function Favorites() {
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadFavorites()
  }, [])

  const loadFavorites = async () => {
    try {
      const res = await api.get('/favorites')
      setFavorites(res.data.favorites || [])
    } catch (error) {
      console.error('Ошибка загрузки избранного:', error)
    } finally {
      setLoading(false)
    }
  }

  const removeFromFavorites = async (favoriteId) => {
    try {
      await api.delete(`/favorites/${favoriteId}`)
      loadFavorites()
    } catch (error) {
      console.error('Ошибка удаления:', error)
    }
  }

  if (!user) return <div className="loading"><div className="loading__spinner"></div></div>

  return (
    <div className="section">
      <div className="profile">
        <ProfileSidebar user={user} logout={logout} />

        <div className="profile__content">
          <h2 className="profile__content-title">{t('favoritesTitle')} ({favorites.length})</h2>

          {loading ? (
            <div className="loading"><div className="loading__spinner"></div></div>
          ) : favorites.length === 0 ? (
            <div className="empty">
              <Heart size={64} />
              <h3 className="empty__title">{t('emptyFavorites')}</h3>
              <p className="empty__text">{t('emptyFavoritesText')}</p>
              <Link to="/catalog" className="btn btn--primary">{t('goToCatalog')}</Link>
            </div>
          ) : (
            <div className="grid grid--4" style={{ gap: '1rem' }}>
              {favorites.map(fav => {
                const product = fav.Product
                if (!product) return null
                const imageUrl = product.ProductPhotos?.[0]?.photo_url || 'https://placehold.co/300x200/6366f1/ffffff?text=Photo'
                const price = product.discount_price || product.sale_price
                return (
                  <div key={fav.favorite_id} className="card" style={{ position: 'relative' }}>
                    <Link to={`/products/${product.product_id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                      <img src={imageUrl} alt={product.name} style={{ width: '100%', height: '150px', objectFit: 'cover', borderRadius: '10px 10px 0 0' }} />
                      <div style={{ padding: '0.75rem' }}>
                        <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>{product.name}</h4>
                        <p style={{ fontWeight: '700', color: 'var(--primary)' }}>{Number(price).toFixed(0)} ₽</p>
                      </div>
                    </Link>
                    <button 
                      onClick={() => removeFromFavorites(fav.favorite_id)}
                      style={{ position: 'absolute', top: '0.5rem', right: '0.5rem', background: 'rgba(239,68,68,0.9)', border: 'none', borderRadius: '50%', width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: 'white' }}
                    >
                      ×
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
