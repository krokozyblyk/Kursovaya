import React, { useState, useEffect } from 'react'
import { Bell, Tag, Package, TrendingUp } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import ProfileSidebar from '../components/ProfileSidebar'
import api from '../api'

export default function Notifications() {
  const { user, logout } = useAuth()
  const { t, language } = useLanguage()
  const [notifications, setNotifications] = useState([])

  useEffect(() => {
    loadNotifications()
  }, [])

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications')
      setNotifications(res.data.notifications || [])
    } catch (error) {
      console.error('Ошибка загрузки уведомлений:', error)
    }
  }

  const markAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`)
      loadNotifications()
    } catch (error) {
      console.error('Ошибка:', error)
    }
  }

  const getIcon = (type) => {
    switch (type) {
      case 'promotion': return <Tag size={20} color="#ef4444" />
      case 'new_product': return <Package size={20} color="#10b981" />
      case 'order_status': return <TrendingUp size={20} color="#f59e0b" />
      default: return <Bell size={20} color="#6366f1" />
    }
  }

  if (!user) return <div className="loading"><div className="loading__spinner"></div></div>
  const unreadCount = notifications.filter(n => !n.is_read).length

  return (
    <div className="section">
      <div className="profile">
        <ProfileSidebar
          user={user}
          logout={logout}
          extraTabs={[
            { path: '/notifications', icon: Bell, label: t('notifications'), badge: unreadCount > 0 ? <span className="header__badge">{unreadCount}</span> : null }
          ]}
        />

        <div className="profile__content">
          <h2 className="profile__content-title">{t('notifications')} {unreadCount > 0 && <span style={{ fontSize: '0.9rem', color: '#6b7280' }}>({unreadCount})</span>}</h2>

          {notifications.length === 0 ? (
            <div className="empty">
              <Bell size={64} />
              <h3 className="empty__title">{t('noNotifications')}</h3>
              <p className="empty__text">{t('notifications')}</p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {notifications.map(notif => (
                <div 
                  key={notif.notification_id} 
                  className="card" 
                  style={{ 
                    padding: '1rem', 
                    borderLeft: `4px solid ${notif.is_read ? '#e5e7eb' : '#6366f1'}`,
                    opacity: notif.is_read ? 0.7 : 1
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'start', gap: '0.75rem' }}>
                    <div style={{ padding: '0.5rem', background: '#f3f4f6', borderRadius: '8px' }}>
                      {getIcon(notif.type)}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.25rem' }}>{notif.title}</h4>
                      <p style={{ fontSize: '0.9rem', color: '#6b7280' }}>{notif.body}</p>
                      <p style={{ fontSize: '0.8rem', color: '#9ca3af', marginTop: '0.5rem' }}>
                        {new Date(notif.created_at).toLocaleDateString(language === 'en' ? 'en-US' : 'ru-RU')} {new Date(notif.created_at).toLocaleTimeString(language === 'en' ? 'en-US' : 'ru-RU', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    {!notif.is_read && (
                      <button className="btn btn--outline btn--sm" onClick={() => markAsRead(notif.notification_id)}>
                        {t('save')}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
