import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Percent, Calendar, Tag, Info, ArrowRight, Clock } from 'lucide-react'
import api from '../api'
import { useLanguage } from '../context/LanguageContext'

export default function Promotions() {
  const { t } = useLanguage()
  const [promotions, setPromotions] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedPromo, setSelectedPromo] = useState(null)

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [promosRes, catsRes] = await Promise.all([
        api.get('/promotions'),
        api.get('/categories')
      ])
      setPromotions(promosRes.data.promotions || [])
      setCategories(catsRes.data.categories || [])
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    } finally {
      setLoading(false)
    }
  }

  const getCategoryName = (categoryId) => {
    const cat = categories.find(c => c.category_id === categoryId)
    return cat ? cat.name : t('allProducts')
  }

  const isActive = (promo) => {
    const now = new Date().toISOString().split('T')[0]
    return promo.start_date <= now && promo.end_date >= now
  }

  const isUpcoming = (promo) => {
    const now = new Date().toISOString().split('T')[0]
    return promo.start_date > now
  }

  const isExpired = (promo) => {
    const now = new Date().toISOString().split('T')[0]
    return promo.end_date < now
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('ru-RU', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    })
  }

  const getDaysLeft = (promo) => {
    const now = new Date()
    const end = new Date(promo.end_date)
    const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24))
    return diff > 0 ? diff : 0
  }

  const getPromoColor = (promo) => {
    const daysLeft = getDaysLeft(promo)
    if (daysLeft === 0) return { bg: 'linear-gradient(135deg, #ef4444, #dc2626)', border: '#ef4444', label: 'Последний день!', labelBg: '#fef2f2' }
    if (daysLeft <= 3) return { bg: 'linear-gradient(135deg, #f59e0b, #d97706)', border: '#f59e0b', label: `Осталось ${daysLeft} дн.`, labelBg: '#fffbeb' }
    return { bg: 'linear-gradient(135deg, #10b981, #059669)', border: '#10b981', label: 'Активна', labelBg: '#ecfdf5' }
  }

  if (loading) {
    return <div className="loading"><div className="loading__spinner"></div></div>
  }

  return (
    <div className="section">
      <h1 className="section__title" style={{ marginBottom: '0.5rem' }}>{t('promotionsTitle')}</h1>
      <p className="section__subtitle" style={{ marginBottom: '2rem' }}>
        {t('promotionsSubtitle')}
      </p>

      {/* Активные акции */}
      {promotions.filter(p => isActive(p)).length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: '#10b981' }}>
            ✅ {t('activePromotions')}
          </h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
            {promotions.filter(p => isActive(p)).map(promo => {
              const colors = getPromoColor(promo)
              return (
                <div 
                  key={promo.promotion_id} 
                  className="card" 
                  style={{ cursor: 'pointer', border: `2px solid ${colors.border}` }}
                  onClick={() => setSelectedPromo(selectedPromo === promo.promotion_id ? null : promo.promotion_id)}
                >
                  <div style={{ 
                    background: colors.bg, 
                    padding: '1.5rem', 
                    color: 'white',
                    borderRadius: '10px 10px 0 0'
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div>
                        <div style={{ fontSize: '3rem', fontWeight: '800' }}>-{promo.discount_percent}%</div>
                        <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>{t('discount')}</div>
                      </div>
                      <div style={{ background: 'rgba(255,255,255,0.25)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' }}>
                        {colors.label}
                      </div>
                    </div>
                  </div>
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>{promo.name}</h3>
                  <p style={{ color: '#6b7280', fontSize: '0.9rem', marginBottom: '1rem' }}>
                    {t('category')}: <strong>{getCategoryName(promo.category_id)}</strong>
                  </p>
                  
                  <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: '#6b7280', marginBottom: '1rem' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Calendar size={14} />
                      {formatDate(promo.start_date)}
                    </span>
                    <span>—</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Calendar size={14} />
                      {formatDate(promo.end_date)}
                    </span>
                  </div>

                  {selectedPromo === promo.promotion_id && (
                    <div style={{ 
                      background: '#f0fdf4', 
                      padding: '1rem', 
                      borderRadius: '8px',
                      marginTop: '1rem',
                      borderTop: '2px solid #10b981'
                    }}>
                      <h4 style={{ fontWeight: '700', marginBottom: '0.75rem', color: '#059669' }}>
                        📋 Условия акции
                      </h4>
                      <ul style={{ fontSize: '0.9rem', color: '#374151', lineHeight: '1.8', paddingLeft: '1.25rem' }}>
                        <li>Скидка <strong>{promo.discount_percent}%</strong> применяется ко всем товарам категории «{getCategoryName(promo.category_id)}»</li>
                        <li>Акция действует с <strong>{formatDate(promo.start_date)}</strong> по <strong>{formatDate(promo.end_date)}</strong></li>
                        <li>Скидка применяется автоматически при добавлении товара в корзину</li>
                        <li>Акция суммируется с бонусной программой</li>
                        <li>Осталось дней: <strong style={{ color: '#10b981' }}>{getDaysLeft(promo)}</strong></li>
                      </ul>
                    </div>
                  )}

                  <button className="btn btn--outline btn--sm" style={{ marginTop: '0.5rem' }}>
                    {selectedPromo === promo.promotion_id ? t('collapse') : t('readMore')} <ArrowRight size={14} />
                  </button>
                </div>
              </div>
            )
          })}
          </div>
        </div>
      )}

      {/* Предстоящие акции */}
      {promotions.filter(p => isUpcoming(p)).length > 0 && (
        <div style={{ marginBottom: '3rem' }}>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: '#f59e0b' }}>
            ⏳ {t('upcomingPromotions')}
          </h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
            {promotions.filter(p => isUpcoming(p)).map(promo => (
              <div key={promo.promotion_id} className="card" style={{ opacity: 0.8 }}>
                <div style={{ 
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)', 
                  padding: '1.5rem', 
                  color: 'white',
                  borderRadius: '10px 10px 0 0'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '3rem', fontWeight: '800' }}>-{promo.discount_percent}%</div>
                      <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>{t('discount')}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.85rem' }}>
                      ⏳ Скоро
                    </div>
                  </div>
                </div>
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>{promo.name}</h3>
                  <p style={{ color: '#6b7280', fontSize: '0.9rem' }}>
                    {t('category')}: <strong>{getCategoryName(promo.category_id)}</strong>
                  </p>
                  <p style={{ color: '#6b7280', fontSize: '0.85rem', marginTop: '0.5rem' }}>
                    {t('from')}: {formatDate(promo.start_date)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Завершённые акции */}
      {promotions.filter(p => isExpired(p)).length > 0 && (
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '1rem', color: '#6b7280' }}>
            📁 {t('expiredPromotions')}
          </h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(350px, 1fr))', gap: '1.5rem' }}>
            {promotions.filter(p => isExpired(p)).map(promo => (
              <div key={promo.promotion_id} className="card" style={{ opacity: 0.5 }}>
                <div style={{ 
                  background: 'linear-gradient(135deg, #9ca3af, #6b7280)', 
                  padding: '1.5rem', 
                  color: 'white',
                  borderRadius: '10px 10px 0 0'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <div style={{ fontSize: '3rem', fontWeight: '800' }}>-{promo.discount_percent}%</div>
                      <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>{t('discount')}</div>
                    </div>
                    <div style={{ background: 'rgba(255,255,255,0.2)', padding: '0.5rem 1rem', borderRadius: '20px', fontSize: '0.85rem' }}>
                      ✅ Завершена
                    </div>
                  </div>
                </div>
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: '700', marginBottom: '0.5rem' }}>{promo.name}</h3>
                  <p style={{ color: '#6b7280', fontSize: '0.85rem' }}>
                    {t('promotionConditions')}: {formatDate(promo.start_date)} — {formatDate(promo.end_date)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {promotions.length === 0 && (
        <div className="empty">
          <Percent size={64} />
          <h3 className="empty__title">{t('noPromotions')}</h3>
          <p className="empty__text">{t('followUpdates')}</p>
        </div>
      )}
    </div>
  )
}
