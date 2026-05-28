import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { ShoppingBag, FileText, Star, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import ProfileSidebar from '../components/ProfileSidebar'
import api from '../api'

export default function Orders() {
  const { user, logout } = useAuth()
  const { t, language } = useLanguage()
  const { success, error: showError } = useToast()
  const [orders, setOrders] = useState([])
  const [serviceBookings, setServiceBookings] = useState([])
  const [animalReservations, setAnimalReservations] = useState([])
  const [expandedOrder, setExpandedOrder] = useState(null)
  const [reviewForm, setReviewForm] = useState({ rating: 5, text: '' })
  const [reviewProductId, setReviewProductId] = useState(null)

  useEffect(() => {
    loadOrders()
  }, [])

  const loadOrders = async () => {
    try {
      const res = await api.get('/orders')
      setOrders(res.data.orders || [])
      const [bookingsRes, reservationsRes] = await Promise.all([
        api.get('/service-bookings'),
        api.get('/animals/my/reservations')
      ])
      setServiceBookings(bookingsRes.data.bookings || [])
      setAnimalReservations(reservationsRes.data.reservations || [])
    } catch (error) {
      console.error('Ошибка загрузки заказов:', error)
    }
  }

  const handleSubmitReview = async (productId) => {
    try {
      await api.post('/reviews', {
        product_id: productId,
        rating: reviewForm.rating,
        text: reviewForm.text
      })
      setReviewForm({ rating: 5, text: '' })
      setReviewProductId(null)
      success('Отзыв добавлен!')
    } catch (error) {
      showError('Ошибка отправки отзыва')
    }
  }

  const cancelServiceBooking = async (bookingId) => {
    try {
      await api.delete(`/service-bookings/${bookingId}`)
      loadOrders()
      success(t('cancel'))
    } catch (error) {
      showError(t('error'))
    }
  }

  const cancelAnimalReservation = async (animalId) => {
    try {
      await api.delete(`/animals/${animalId}/reserve`)
      loadOrders()
      success(t('cancel'))
    } catch (error) {
      showError(t('error'))
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'оформлен': return '#f59e0b'
      case 'выдан': return '#10b981'
      default: return '#6b7280'
    }
  }

  const getServiceBookingStatusLabel = (status) => {
    if (status === 'confirmed') return t('serviceStatusConfirmed')
    if (status === 'cancelled') return t('serviceStatusCancelled')
    if (status === 'completed') return t('serviceStatusCompleted')
    return status
  }

  if (!user) return <div className="loading"><div className="loading__spinner"></div></div>

  const initial = user.first_name?.charAt(0).toUpperCase() || 'U'

  return (
    <div className="section">
      <div className="profile">
        <ProfileSidebar user={user} logout={logout} />

        <div className="profile__content">
          <h2 className="profile__content-title">{t('ordersTitle')}</h2>

          <div className="card" style={{ padding: '1rem', marginBottom: '1rem' }}>
            <h3 style={{ marginBottom: '0.5rem' }}>{t('services')}</h3>
            {serviceBookings.map(b => (
              <div key={b.booking_id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                  <span>{b.Service?.name} - {getServiceBookingStatusLabel(b.status)}</span>
                  {b.status !== 'cancelled' && (
                    <button className="btn btn--outline btn--sm" onClick={() => cancelServiceBooking(b.booking_id)}>
                      {t('cancel')}
                    </button>
                  )}
                </div>
              </div>
            ))}
            <h3 style={{ margin: '1rem 0 0.5rem' }}>{t('animals')}</h3>
            {animalReservations.map(r => (
              <div key={r.reservation_id} style={{ padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
                  <span>{r.Animal?.name} - {r.status}</span>
                  {r.status === 'active' && (
                    <button className="btn btn--outline btn--sm" onClick={() => cancelAnimalReservation(r.Animal?.animal_id)}>
                      {t('cancel')}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {orders.length === 0 ? (
            <div className="empty">
              <ShoppingBag size={64} />
              <h3 className="empty__title">{t('noOrders')}</h3>
              <p className="empty__text">{t('noOrdersText')}</p>
              <Link to="/catalog" className="btn btn--primary">{t('goToCatalog')}</Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {orders.map(order => (
                <div key={order.order_id} className="card" style={{ padding: '1.5rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem', fontWeight: '700' }}>#{order.order_id}</h3>
                      <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                        {new Date(order.order_date).toLocaleDateString(language === 'en' ? 'en-US' : 'ru-RU')} {new Date(order.order_date).toLocaleTimeString(language === 'en' ? 'en-US' : 'ru-RU', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <span style={{ 
                      padding: '0.25rem 0.75rem', 
                      borderRadius: '20px', 
                      fontSize: '0.85rem', 
                      fontWeight: '600',
                      background: getStatusColor(order.status) + '20',
                      color: getStatusColor(order.status)
                    }}>
                      {order.status === 'оформлен' ? t('statusOrdered') : t('statusDelivered')}
                    </span>
                  </div>
                  <button className="btn btn--outline btn--sm" onClick={() => setExpandedOrder(expandedOrder === order.order_id ? null : order.order_id)}>
                    {expandedOrder === order.order_id ? t('collapse') : t('readMore')}
                  </button>

                  {expandedOrder === order.order_id && <div style={{ display: 'flex', gap: '2rem', fontSize: '0.9rem', color: '#6b7280', marginBottom: '1rem' }}>
                    <span>📍 {order.Store?.name}</span>
                    <span>📅 {order.delivery_date} {t('atTime')} {order.delivery_time}</span>
                    <span>💳 {order.payment_method === 'card' ? t('cardOnline') : t('cashInStore')}</span>
                  </div>}

                  {/* Товары в заказе */}
                  <div style={{ borderTop: '1px solid #e5e7eb', paddingTop: '1rem' }}>
                    {order.OrderItems?.map((item, idx) => (
                      <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem 0', borderBottom: idx < order.OrderItems.length - 1 ? '1px solid #f3f4f6' : 'none' }}>
                        <div>
                          <span style={{ fontWeight: '600' }}>{item.Product?.name}</span>
                          <span style={{ color: '#6b7280', marginLeft: '0.5rem' }}>× {item.quantity}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                          <span style={{ fontWeight: '600' }}>
                            {item.use_bonus ? `${(Number(item.bonus_price_at_time) * item.quantity).toFixed(0)} ${t('bonusPoints')}` : `${(Number(item.price_at_time) * item.quantity).toFixed(0)} ₽`}
                          </span>
                          {order.status === 'выдан' && (
                            <button 
                              className="btn btn--outline btn--sm"
                              onClick={() => setReviewProductId(item.product_id === reviewProductId ? null : item.product_id)}
                            >
                              <Star size={14} /> {t('writeReview')}
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Форма отзыва */}
                  {reviewProductId && (
                    <div style={{ marginTop: '1rem', padding: '1rem', background: '#f9fafb', borderRadius: '8px' }}>
                      <h4 style={{ marginBottom: '0.5rem' }}>{t('yourReview')}</h4>
                      <div style={{ display: 'flex', gap: '0.25rem', marginBottom: '0.5rem' }}>
                        {[1,2,3,4,5].map(star => (
                          <button key={star} onClick={() => setReviewForm(p => ({ ...p, rating: star }))} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                            <Star size={24} fill={star <= reviewForm.rating ? '#f59e0b' : 'none'} color="#f59e0b" />
                          </button>
                        ))}
                      </div>
                      <textarea 
                        className="form__input" 
                        rows={2} 
                        placeholder={t('writeProductReview')} 
                        value={reviewForm.text}
                        onChange={e => setReviewForm(p => ({ ...p, text: e.target.value }))}
                      />
                      <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                        <button className="btn btn--primary btn--sm" onClick={() => handleSubmitReview(reviewProductId)}>{t('sendReview')}</button>
                        <button className="btn btn--outline btn--sm" onClick={() => setReviewProductId(null)}>{t('cancel')}</button>
                      </div>
                    </div>
                  )}

                  {/* Итого */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '2px solid #e5e7eb', fontWeight: '700', alignItems: 'center' }}>
                    <span>{t('total')}:</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                      <span>{Number(order.total_amount).toFixed(0)} ₽</span>
                      {order.status === 'выдан' && (
                        <a 
                          href={`http://localhost:5000/api/receipt/${order.order_id}`}
                          className="btn btn--outline btn--sm"
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {t('downloadReceipt')}
                        </a>
                      )}
                    </div>
                  </div>
                  {order.bonus_earned > 0 && (
                    <p style={{ fontSize: '0.85rem', color: '#f59e0b', marginTop: '0.25rem' }}>
                      🎁 {t('bonusEarned')}: +{order.bonus_earned}
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
