import React, { useState, useEffect } from 'react'
import { Award, TrendingUp, TrendingDown } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import ProfileSidebar from '../components/ProfileSidebar'
import api from '../api'

export default function Bonus() {
  const { user, setUser, logout } = useAuth()
  const { t, language } = useLanguage()
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadTransactions()
  }, [])

  const loadTransactions = async () => {
    try {
      const res = await api.get('/bonus/transactions')
      setTransactions(res.data.transactions || [])
    } catch (error) {
      console.error('Ошибка загрузки транзакций:', error)
    } finally {
      setLoading(false)
    }
  }

  if (!user) return <div className="loading"><div className="loading__spinner"></div></div>

  const totalEarned = transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0)
  const totalSpent = transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + Math.abs(t.amount), 0)

  return (
    <div className="section">
      <div className="profile">
        <ProfileSidebar user={user} logout={logout} />

        <div className="profile__content">
          <h2 className="profile__content-title">{t('bonusProgram')}</h2>

          {/* Статистика */}
          <div className="grid grid--3" style={{ gap: '1rem', marginBottom: '2rem' }}>
            <div className="card" style={{ padding: '1.5rem', textAlign: 'center', background: 'linear-gradient(135deg, #fef3c7, #fde68a)' }}>
              <Award size={32} color="#f59e0b" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{t('currentBalance')}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#f59e0b' }}>{user.bonus_balance || 0} ₽</div>
            </div>
            <div className="card" style={{ padding: '1.5rem', textAlign: 'center', background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)' }}>
              <TrendingUp size={32} color="#10b981" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{t('totalEarned')}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#10b981' }}>+{totalEarned} ₽</div>
            </div>
            <div className="card" style={{ padding: '1.5rem', textAlign: 'center', background: 'linear-gradient(135deg, #fee2e2, #fecaca)' }}>
              <TrendingDown size={32} color="#ef4444" style={{ marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{t('totalSpent')}</div>
              <div style={{ fontSize: '1.5rem', fontWeight: '800', color: '#ef4444' }}>-{totalSpent} ₽</div>
            </div>
          </div>

          {/* Как начисляются бонусы */}
          <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem', background: 'linear-gradient(135deg, #f0f9ff, #e0f2fe)' }}>
            <h3 style={{ marginBottom: '1rem' }}>🎁 {t('howItWorks')}</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>🛒</div>
                <p style={{ fontWeight: '600' }}>{t('bonusRuleAmount')}</p>
                <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>{t('bonusPerOrder')}</p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>💰</div>
                <p style={{ fontWeight: '600' }}>{t('bonusRuleValue')}</p>
                <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>{t('bonusValue')}</p>
              </div>
              <div style={{ textAlign: 'center' }}>
                <div style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>⏰</div>
                <p style={{ fontWeight: '600' }}>{t('bonusRuleMonths')}</p>
                <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>{t('bonusValidity')}</p>
              </div>
            </div>
          </div>

          {/* История транзакций */}
          <h3 style={{ marginBottom: '1rem' }}>{t('bonusHistory')}</h3>

          {loading ? (
            <div className="loading"><div className="loading__spinner"></div></div>
          ) : transactions.length === 0 ? (
            <div className="empty">
              <Award size={64} />
              <h3 className="empty__title">{t('noTransactions')}</h3>
              <p className="empty__text">{t('noTransactionsText')}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {transactions.map(tx => (
                <div key={tx.transaction_id} className="card" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                    <div style={{ 
                      padding: '0.5rem', 
                      borderRadius: '8px',
                      background: tx.amount > 0 ? '#d1fae5' : '#fee2e2'
                    }}>
                      {tx.amount > 0 ? <TrendingUp size={20} color="#10b981" /> : <TrendingDown size={20} color="#ef4444" />}
                    </div>
                    <div>
                      <p style={{ fontWeight: '600', fontSize: '0.95rem' }}>{tx.description}</p>
                      <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                        {tx.Order ? `#${tx.Order.order_id}` : t('bonusHistory')} • {new Date(tx.created_at).toLocaleDateString(language === 'en' ? 'en-US' : 'ru-RU')}
                      </p>
                    </div>
                  </div>
                  <span style={{ 
                    fontWeight: '700', 
                    fontSize: '1.1rem',
                    color: tx.amount > 0 ? '#10b981' : '#ef4444'
                  }}>
                    {tx.amount > 0 ? '+' : ''}{tx.amount} ₽
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
