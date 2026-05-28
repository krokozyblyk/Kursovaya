import React from 'react'
import { Link } from 'react-router-dom'
import { User, ShoppingBag, Award, Heart, Calendar, LogOut } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

export default function ProfileSidebar({ user, logout, extraTabs = [], trailingContent = null }) {
  const { t } = useLanguage()

  if (!user) return null

  const initial = user.first_name?.charAt(0).toUpperCase() || 'U'
  const baseTabs = [
    { path: '/profile', icon: User, label: t('profile') },
    { path: '/orders', icon: ShoppingBag, label: t('ordersTitle') },
    { path: '/bonus', icon: Award, label: t('bonusProgram') },
    { path: '/favorites', icon: Heart, label: t('favorites') },
    { path: '/reservations', icon: Calendar, label: t('reservations') }
  ]

  const tabs = [...baseTabs, ...extraTabs]

  return (
    <aside className="profile__sidebar">
      <div className="profile__info">
        {user.avatar_url ? (
          <img
            src={`http://localhost:5000${user.avatar_url}`}
            alt={user.first_name}
            style={{ width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)', marginBottom: '1rem' }}
          />
        ) : (
          <div className="profile__avatar">{initial}</div>
        )}
        <h3 className="profile__name">{user.last_name} {user.first_name}</h3>
        <p className="profile__email">{user.email}</p>
      </div>

      <div className="profile__bonus">
        <div className="profile__bonus-label">{t('bonusBalance')}</div>
        <div className="profile__bonus-value">{user.bonus_balance || 0} ₽</div>
      </div>

      <nav className="profile__nav">
        {tabs.map(tab => (
          <Link key={tab.path} to={tab.path} className="profile__nav-link">
            <tab.icon size={20} />
            {tab.label}
            {tab.badge ? tab.badge : null}
          </Link>
        ))}
        <button onClick={() => { logout(); window.location.href = '/' }} className="profile__nav-link" style={{ background: 'none', border: 'none', width: '100%', textAlign: 'left', cursor: 'pointer' }}>
          <LogOut size={20} />
          {t('logout')}
        </button>
      </nav>

      {trailingContent}
    </aside>
  )
}
