import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import api from '../api'

export default function Cart() {
  const { t } = useLanguage()
  const { user, localCart, updateLocalCartQuantity, removeFromLocalCart } = useAuth()
  const navigate = useNavigate()
  const [serverCart, setServerCart] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (user) {
      loadServerCart()
    } else {
      setLoading(false)
    }
  }, [user])

  const loadServerCart = async () => {
    try {
      const res = await api.get('/cart')
      setServerCart(res.data.cart || [])
    } catch (error) {
      console.error('Ошибка загрузки корзины:', error)
    } finally {
      setLoading(false)
    }
  }

  const cart = user ? serverCart : (localCart || [])

  const updateQuantity = async (cartId, newQuantity) => {
    if (newQuantity < 1) return
    if (user) {
      try {
        await api.put(`/cart/${cartId}`, { quantity: newQuantity })
        loadServerCart()
      } catch (error) {
        console.error('Ошибка обновления:', error)
      }
    } else {
      const item = localCart.find(i => i.product_id === cartId)
      if (item) {
        updateLocalCartQuantity(item.product_id, newQuantity)
      }
    }
  }

  const removeFromCart = async (cartId) => {
    if (user) {
      try {
        await api.delete(`/cart/${cartId}`)
        loadServerCart()
      } catch (error) {
        console.error('Ошибка удаления:', error)
      }
    } else {
      removeFromLocalCart(cartId)
    }
  }

  const total = cart.reduce((sum, item) => {
    const useBonus = Boolean(item.use_bonus && item.Product?.bonus_eligible && item.Product?.bonus_price)
    const price = useBonus ? 0 : Number(item.Product?.discount_price || item.Product?.sale_price || item.sale_price || 0)
    return sum + (price * item.quantity)
  }, 0)

  const totalBonusCost = cart.reduce((sum, item) => {
    const useBonus = Boolean(item.use_bonus && item.Product?.bonus_eligible && item.Product?.bonus_price)
    if (!useBonus) return sum
    return sum + (Number(item.Product?.bonus_price || 0) * item.quantity)
  }, 0)

  const totalOld = cart.reduce((sum, item) => {
    const price = Number(item.Product?.sale_price || item.sale_price || 0)
    return sum + (price * item.quantity)
  }, 0)

  const discount = totalOld - total
  const bonusEarned = Math.floor(total / 2000) * 50
  const bonusEnough = (user?.bonus_balance || 0) >= totalBonusCost

  const toggleBonusPurchase = async (item) => {
    if (!user) return
    try {
      await api.put(`/cart/${item.cart_id}`, { quantity: item.quantity, use_bonus: !item.use_bonus })
      loadServerCart()
    } catch (error) {
      console.error('Ошибка переключения бонусной оплаты:', error)
    }
  }

  if (loading) {
    return <div className="loading"><div className="loading__spinner"></div></div>
  }

  if (cart.length === 0) {
    return (
      <div className="section">
        <div className="empty">
          <ShoppingBag size={64} />
          <h2 className="empty__title">{t('emptyCart')}</h2>
          <p className="empty__text">{t('emptyCartText')}</p>
          <Link to="/catalog" className="btn btn--primary">{t('goToCatalog')}</Link>
        </div>
      </div>
    )
  }

  return (
    <div className="section">
      <h1 className="section__title" style={{ marginBottom: '2rem' }}>{t('cartTitle')} ({cart.length})</h1>
      
      <div className="cart">
        <div className="cart__items">
          {cart.map(item => {
            const useBonus = Boolean(item.use_bonus && item.Product?.bonus_eligible && item.Product?.bonus_price)
            const price = useBonus ? 0 : Number(item.Product?.discount_price || item.Product?.sale_price || item.sale_price || 0)
            const oldPrice = Number(item.Product?.sale_price || item.sale_price || 0)
            const itemKey = user ? item.cart_id : item.product_id
            return (
              <div key={itemKey} className="cart__item">
                <img 
                  className="cart__item-image"
                  src={item.Product?.ProductPhotos?.[0]?.photo_url || item.photo_url || 'https://images.pexels.com/photos/825947/pexels-photo-825947.jpeg?w=200&q=80'}
                  alt={item.Product?.name || item.name}
                  onError={(e) => { e.target.src = 'https://placehold.co/100x100/6366f1/ffffff?text=Photo' }}
                />
                <div className="cart__item-info">
                  <h3 className="cart__item-title">{item.Product?.name || item.name}</h3>
                  <div className="cart__item-price">
                    {useBonus ? `${item.Product?.bonus_price} ${t('bonusPoints')}` : `${price.toFixed(0)} ₽`}
                    {!useBonus && oldPrice > price && (
                      <span style={{ textDecoration: 'line-through', color: '#9ca3af', fontSize: '0.9rem', marginLeft: '0.5rem' }}>
                        {oldPrice.toFixed(0)} ₽
                      </span>
                    )}
                  </div>
                  {user && item.Product?.bonus_eligible && item.Product?.bonus_price && (
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem', color: useBonus ? '#10b981' : 'var(--text-light)', marginBottom: '0.5rem' }}>
                      <input type="checkbox" checked={Boolean(item.use_bonus)} onChange={() => toggleBonusPurchase(item)} />
                      {t('payByBonuses')} ({item.Product.bonus_price} {t('bonusPoints')})
                    </label>
                  )}
                  <div className="cart__item-quantity">
                    <button onClick={() => updateQuantity(itemKey, item.quantity - 1)}>
                      <Minus size={16} />
                    </button>
                    <span>{item.quantity}</span>
                    <button onClick={() => updateQuantity(itemKey, item.quantity + 1)}>
                      <Plus size={16} />
                    </button>
                    <button 
                      onClick={() => removeFromCart(itemKey)}
                      style={{ marginLeft: 'auto', color: '#ef4444', background: 'none', border: 'none', cursor: 'pointer' }}
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        <div className="cart__summary">
          <h3 className="cart__summary-title">{t('total')}</h3>
          
          <div className="cart__summary-row">
            <span>{t('items')} ({cart.reduce((s, i) => s + i.quantity, 0)}):</span>
            <span>{totalOld.toFixed(0)} ₽</span>
          </div>
          
          {discount > 0 && (
            <div className="cart__summary-row" style={{ color: '#10b981' }}>
              <span>{t('discount')}:</span>
              <span>-{discount.toFixed(0)} ₽</span>
            </div>
          )}
          
          {bonusEarned > 0 && (
            <div className="cart__summary-row cart__bonus">
              <span>{t('bonusEarned')}:</span>
              <span>+{bonusEarned} {t('bonusPoints')}</span>
            </div>
          )}

          {user && (
            <>
              <div className="cart__summary-row" style={{ color: bonusEnough ? '#10b981' : '#ef4444' }}>
                <span>{t('bonusToPay')}:</span>
                <span>{totalBonusCost} {t('bonusPoints')} / {user?.bonus_balance || 0}</span>
              </div>
              {!bonusEnough && totalBonusCost > 0 && (
                <div style={{ fontSize: '0.85rem', color: '#ef4444', marginTop: '0.5rem' }}>
                  {t('notEnoughBonuses')}
                </div>
              )}
            </>
          )}
          
          <div className="cart__summary-row--total">
            <span>{t('totalToPay')}:</span>
            <span>{total.toFixed(0)} ₽</span>
          </div>

          {user ? (
            <Link to="/checkout" className="btn btn--primary btn--lg" style={{ width: '100%', marginTop: '1rem', pointerEvents: bonusEnough ? 'auto' : 'none', opacity: bonusEnough ? 1 : 0.6 }}>
              {t('checkout')}
            </Link>
          ) : (
            <Link to="/login" className="btn btn--primary btn--lg" style={{ width: '100%', marginTop: '1rem' }}>
              {t('login')}
            </Link>
          )}
        </div>
      </div>
    </div>
  )
}
