import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CreditCard, Wallet, CheckCircle, MapPin, Clock } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import api from '../api'

export default function Checkout() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const { error: showError } = useToast()
  const [stores, setStores] = useState([])
  const [cart, setCart] = useState([])
  const [loading, setLoading] = useState(false)
  const [orderComplete, setOrderComplete] = useState(false)
  const [orderData, setOrderData] = useState(null)
  
  const [formData, setFormData] = useState({
    store_id: '',
    delivery_date: '',
    delivery_time: '',
    payment_method: 'card',
    bonus_used: 0
  })

  // Доступные интервалы времени
  const timeSlots = [
    { value: '09:00-12:00', label: '09:00 — 12:00', icon: '🌅' },
    { value: '13:00-16:00', label: '13:00 — 16:00', icon: '☀️' },
    { value: '17:00-19:00', label: '17:00 — 19:00', icon: '🌇' }
  ]

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      const [storesRes, cartRes] = await Promise.all([
        api.get('/stores'),
        api.get('/cart')
      ])
      setStores(storesRes.data.stores || [])
      setCart(cartRes.data.cart || [])

      // Автовыбор сохранённого магазина
      const savedStore = localStorage.getItem('selectedStore')
      if (savedStore) {
        const store = JSON.parse(savedStore)
        setFormData(prev => ({ ...prev, store_id: (store.store_id ?? store.id)?.toString() || '' }))
      }

      // Установить минимальную дату (завтра)
      const tomorrow = new Date()
      tomorrow.setDate(tomorrow.getDate() + 1)
      setFormData(prev => ({ ...prev, delivery_date: tomorrow.toISOString().split('T')[0] }))
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    }
  }

  const total = cart.reduce((sum, item) => {
    const price = item.Product?.discount_price || item.Product?.sale_price || 0
    return sum + (price * item.quantity)
  }, 0)

  const bonusEarned = Math.floor(total / 2000) * 50

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!formData.store_id) {
      showError(t('selectStoreForDelivery'))
      return
    }
    if (!formData.delivery_date) {
      showError(t('deliveryDate'))
      return
    }
    if (!formData.delivery_time) {
      showError(t('timeSlot'))
      return
    }
    setLoading(true)

    try {
      const orderData = {
        store_id: parseInt(formData.store_id),
        delivery_date: formData.delivery_date,
        delivery_time: formData.delivery_time,
        payment_method: formData.payment_method,
        bonus_used: formData.bonus_used || 0,
        items: cart.map(item => ({
          product_id: item.product_id,
          quantity: item.quantity,
          use_bonus: Boolean(item.use_bonus)
        }))
      }

      const res = await api.post('/orders/create', orderData)
      setOrderComplete(true)
      setOrderData(res.data)
    } catch (error) {
      const errData = error.response?.data || {};
      console.error('Checkout error:', JSON.stringify(errData), error.message);
      alert('Ошибка заказа: ' + (errData.error || '') + ' | ' + (errData.details || '') + ' | ' + error.message);
      showError(errData.error || errData.details || t('error'))
    } finally {
      setLoading(false)
    }
  }

  // Минимальная дата - завтра
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  if (orderComplete) {
    return (
      <div className="section">
        <div style={{ maxWidth: '600px', margin: '0 auto', textAlign: 'center' }}>
          <div className="card" style={{ padding: '3rem' }}>
            <CheckCircle size={80} color="#10b981" style={{ marginBottom: '1.5rem' }} />
            <h1 style={{ fontSize: '2rem', fontWeight: '800', marginBottom: '1rem' }}>
              {t('confirmOrder')} 🎉
            </h1>
            <p style={{ color: '#6b7280', marginBottom: '2rem', fontSize: '1.1rem' }}>
              #{orderData?.order?.order_id}
            </p>

            <div style={{ background: 'var(--card-bg)', border: '1px solid var(--border)', padding: '1.5rem', borderRadius: '12px', marginBottom: '2rem', textAlign: 'left', color: 'var(--text)' }}>
              <h3 style={{ marginBottom: '1rem' }}>{t('yourOrder')}:</h3>
              <p>💰 {t('total')}: <strong>{Number(orderData?.order?.total_amount).toFixed(0)} ₽</strong></p>
              {orderData?.bonus_earned > 0 && (
                <p>🎁 {t('bonusEarned')}: <strong style={{ color: '#f59e0b' }}>+{orderData.bonus_earned}</strong></p>
              )}
              <p>📍 {t('store')}: <strong>{stores.find(s => s.store_id === orderData?.order?.store_id)?.name}</strong></p>
              <p>📅 {t('deliveryDate')}: <strong>{orderData?.order?.delivery_date}</strong></p>
              <p>⏰ {t('timeSlot')}: <strong>{orderData?.order?.delivery_time}</strong></p>
              <p>💳 {t('paymentMethod')}: <strong>{orderData?.order?.payment_method === 'card' ? t('cardOnline') : t('cashInStore')}</strong></p>
            </div>

            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/orders" className="btn btn--primary">
                {t('ordersTitle')}
              </Link>
              <Link to="/catalog" className="btn btn--outline">
                {t('goToCatalog')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (cart.length === 0) {
    return (
      <div className="section">
        <div className="empty">
          <h2>{t('emptyCart')}</h2>
          <p>{t('emptyCartText')}</p>
          <Link to="/catalog" className="btn btn--primary">{t('goToCatalog')}</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="section">
      <h1 className="section__title" style={{ marginBottom: '2rem' }}>{t('checkoutTitle')}</h1>
      
      <form onSubmit={handleSubmit} style={{ maxWidth: '800px', margin: '0 auto' }}>
        {/* Выбор магазина */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}><MapPin size={20} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }}/> {t('selectStoreForDelivery')}</h3>
          <div className="grid grid--2" style={{ gap: '1rem' }}>
            {stores.map(store => (
              <label 
                key={store.store_id}
                className={`card ${formData.store_id === store.store_id.toString() ? 'selected' : ''}`}
                style={{ 
                  padding: '1rem', 
                  cursor: 'pointer',
                  border: formData.store_id === store.store_id.toString() ? '2px solid #6366f1' : '2px solid transparent',
                  transition: 'all 0.2s'
                }}
              >
                <input
                  type="radio"
                  name="store"
                  value={store.store_id}
                  checked={formData.store_id === store.store_id.toString()}
                  onChange={(e) => setFormData(prev => ({ ...prev, store_id: e.target.value }))}
                  style={{ marginBottom: '0.5rem' }}
                  required
                />
                <h4>{store.name}</h4>
                <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>{store.address}</p>
                <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>⭐ {store.rating} | {store.working_hours}</p>
              </label>
            ))}
          </div>
        </div>

        {/* Дата и время */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}><Clock size={20} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }}/> {t('dateAndTime')}</h3>
          
          <div style={{ marginBottom: '1rem' }}>
            <label className="form__label">{t('deliveryDate')}</label>
            <input
              type="date"
              className="form__input"
              value={formData.delivery_date}
              min={minDate}
              onChange={(e) => setFormData(prev => ({ ...prev, delivery_date: e.target.value }))}
              required
            />
          </div>

          <label className="form__label" style={{ marginBottom: '0.5rem', display: 'block' }}>{t('timeSlot')}</label>
          <div className="grid grid--3" style={{ gap: '0.75rem' }}>
            {timeSlots.map(slot => (
              <label 
                key={slot.value}
                style={{ 
                  padding: '1rem', 
                border: `2px solid ${formData.delivery_time === slot.value ? '#6366f1' : 'var(--border)'}`, 
                  borderRadius: '12px', 
                  cursor: 'pointer',
                background: formData.delivery_time === slot.value ? 'rgba(99,102,241,0.12)' : 'var(--card-bg)',
                  textAlign: 'center',
                  transition: 'all 0.2s'
                }}
              >
                <input
                  type="radio"
                  name="delivery_time"
                  value={slot.value}
                  checked={formData.delivery_time === slot.value}
                  onChange={(e) => setFormData(prev => ({ ...prev, delivery_time: e.target.value }))}
                  style={{ display: 'none' }}
                />
                <div style={{ fontSize: '1.5rem', marginBottom: '0.25rem' }}>{slot.icon}</div>
                <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{slot.label}</div>
              </label>
            ))}
          </div>
        </div>

        {/* Способ оплаты */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>💳 {t('paymentMethod')}</h3>
          <div className="grid grid--2" style={{ gap: '1rem' }}>
            <label 
              style={{ 
                padding: '1rem', 
                border: `2px solid ${formData.payment_method === 'card' ? '#6366f1' : 'var(--border)'}`, 
                borderRadius: '12px', 
                cursor: 'pointer',
                background: formData.payment_method === 'card' ? 'rgba(99,102,241,0.12)' : 'var(--card-bg)',
                transition: 'all 0.2s'
              }}
            >
              <input
                type="radio"
                name="payment"
                value="card"
                checked={formData.payment_method === 'card'}
                onChange={(e) => setFormData(prev => ({ ...prev, payment_method: e.target.value }))}
                style={{ display: 'none' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <CreditCard size={24} color={formData.payment_method === 'card' ? '#6366f1' : '#6b7280'} />
                <div>
                  <strong>{t('cardOnline')}</strong>
                  <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: 0 }}>{t('visaMastercardMir')}</p>
                </div>
              </div>
            </label>
            <label 
              style={{ 
                padding: '1rem', 
                border: `2px solid ${formData.payment_method === 'cash' ? '#6366f1' : 'var(--border)'}`, 
                borderRadius: '12px', 
                cursor: 'pointer',
                background: formData.payment_method === 'cash' ? 'rgba(99,102,241,0.12)' : 'var(--card-bg)',
                transition: 'all 0.2s'
              }}
            >
              <input
                type="radio"
                name="payment"
                value="cash"
                checked={formData.payment_method === 'cash'}
                onChange={(e) => setFormData(prev => ({ ...prev, payment_method: e.target.value }))}
                style={{ display: 'none' }}
              />
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Wallet size={24} color={formData.payment_method === 'cash' ? '#6366f1' : '#6b7280'} />
                <div>
                  <strong>{t('cashInStore')}</strong>
                  <p style={{ fontSize: '0.85rem', color: '#6b7280', margin: 0 }}>{t('cashOnPickup')}</p>
                </div>
              </div>
            </label>
          </div>
        </div>

        {/* Итого */}
        <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>📦 {t('yourOrder')}</h3>
          {cart.map(item => (
            <div key={item.cart_id} style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f3f4f6' }}>
              <span>{item.Product?.name} × {item.quantity}</span>
              <strong>
                {item.use_bonus
                  ? `${(Number(item.Product?.bonus_price || 0) * item.quantity).toFixed(0)} бонусов`
                  : `${(Number(item.Product?.discount_price || item.Product?.sale_price || 0) * item.quantity).toFixed(0)} ₽`}
              </strong>
            </div>
          ))}
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem', paddingTop: '1rem', borderTop: '2px solid #e5e7eb', fontSize: '1.25rem', fontWeight: '800' }}>
            <span>{t('totalToPay')}:</span>
            <span style={{ color: '#6366f1' }}>{total.toFixed(0)} ₽</span>
          </div>
          {bonusEarned > 0 && (
            <p style={{ color: '#f59e0b', fontWeight: '600', marginTop: '0.5rem' }}>
              🎁 {t('bonusEarned')}: +{bonusEarned}
            </p>
          )}
        </div>

        <button type="submit" className="btn btn--primary btn--lg" style={{ width: '100%' }} disabled={loading || !formData.store_id}>
          {loading ? t('processing') : `✅ ${t('confirmOrder')}`}
        </button>
      </form>
    </div>
  )
}
