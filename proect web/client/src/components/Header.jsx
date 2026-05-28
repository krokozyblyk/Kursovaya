import React, { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Search, ShoppingCart, User, Heart, PawPrint, LogOut, Percent, Settings, Shield, MapPin, Bell, Moon, Sun, Package, Tag, Scissors, Languages } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'
import { useLanguage } from '../context/LanguageContext'
import StoreSelector from './StoreSelector'
import api from '../api'

export default function Header() {
  const { user, logout, localCart } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const { language, toggleLanguage, t } = useLanguage()
  const location = useLocation()
  const navigate = useNavigate()
  const [cartCount, setCartCount] = useState(0)
  const [selectedStore, setSelectedStore] = useState(null)
  const [showStoreModal, setShowStoreModal] = useState(false)
  const [unreadNotifications, setUnreadNotifications] = useState(0)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState({ products: [], animals: [], categories: [] })
  const [showSearchResults, setShowSearchResults] = useState(false)
  const [showNotifications, setShowNotifications] = useState(false)
  const [notifications, setNotifications] = useState([])
  const searchRef = useRef(null)
  const notifRef = useRef(null)
  const searchTimeout = useRef(null)

  useEffect(() => {
    const saved = localStorage.getItem('selectedStore')
    if (saved) {
      setSelectedStore(JSON.parse(saved))
    } else {
      setShowStoreModal(true)
    }

    if (user) {
      loadCartCount()
      loadNotifications()
    } else {
      setCartCount(localCart.length || 0)
    }

    // Listen for cart update events
    const handleCartUpdate = () => {
      if (user) loadCartCount()
      else setCartCount(localCart.length || 0)
    }
    window.addEventListener('cartUpdated', handleCartUpdate)

    // Close search results on click outside
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowSearchResults(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setShowNotifications(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
      window.removeEventListener('cartUpdated', handleCartUpdate)
    }
  }, [user, localCart])

  const loadNotifications = async () => {
    try {
      const res = await api.get('/notifications')
      const notifs = res.data.notifications || []
      setNotifications(notifs)
      setUnreadNotifications(notifs.filter(n => !n.is_read).length)
    } catch (error) {
      console.error('Ошибка загрузки уведомлений:', error)
    }
  }

  const markNotificationAsRead = async (id) => {
    try {
      await api.put(`/notifications/${id}/read`)
      loadNotifications()
    } catch (error) {
      console.error('Ошибка:', error)
    }
  }

  const loadCartCount = async () => {
    if (!user) {
      // Для неавторизованных - считаем локальную корзину
      setCartCount(localCart.length || 0)
      return
    }
    
    try {
      const res = await api.get('/cart')
      const items = res.data.cart || []
      const uniqueCount = items.length
      setCartCount(uniqueCount)
    } catch (error) {
      console.error('Ошибка загрузки корзины:', error)
      setCartCount(0)
    }
  }

  const handleSearchInput = (e) => {
    const query = e.target.value
    setSearchQuery(query)
    
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    
    if (query.length < 2) {
      setSearchResults({ products: [], animals: [], categories: [] })
      setShowSearchResults(false)
      return
    }

    searchTimeout.current = setTimeout(async () => {
      try {
        const res = await api.get(`/search/search?q=${encodeURIComponent(query)}`)
        setSearchResults(res.data)
        setShowSearchResults(true)
      } catch (error) {
        console.error('Ошибка поиска:', error)
      }
    }, 300)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    setShowSearchResults(false)
    if (searchQuery.trim()) {
      navigate(`/catalog?search=${encodeURIComponent(searchQuery)}`)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const handleStoreSelect = (store) => {
    if (store) {
      setSelectedStore(store)
      localStorage.setItem('selectedStore', JSON.stringify(store))
    }
    setShowStoreModal(false)
  }

  const isActive = (path) => location.pathname === path

  return (
    <>
      <div className="store-bar" onClick={() => setShowStoreModal(true)}>
        <MapPin size={16} />
        {selectedStore ? (
          <>
            <span>📍 {selectedStore.name}</span>
            <span style={{ opacity: 0.8 }}>• {selectedStore.address}</span>
            <span style={{ marginLeft: 'auto', fontSize: '0.8rem' }}>{t('changeStore')}</span>
          </>
        ) : (
          <>
            <span>📍 {t('selectStore')}</span>
            <span style={{ marginLeft: 'auto', fontSize: '0.8rem' }}>{t('clickHere')}</span>
          </>
        )}
      </div>

      <header className="header">
        <div className="header__container">
          <Link to="/" className="header__logo">
            <PawPrint />
            <span>Prizma</span>
          </Link>

          <div className="header__search" ref={searchRef}>
            <form onSubmit={handleSearchSubmit}>
              <Search style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', width: '20px', height: '20px', color: 'var(--text-light)' }} />
              <input
                type="text"
                placeholder={t('search')}
                value={searchQuery}
                onChange={handleSearchInput}
                onFocus={() => searchQuery.length >= 2 && setShowSearchResults(true)}
              />
            </form>

            {showSearchResults && (searchResults.products.length > 0 || searchResults.animals.length > 0 || searchResults.categories.length > 0) && (
              <div style={{
                position: 'absolute',
                top: '100%',
                left: 0,
                right: 0,
                background: 'var(--white)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                boxShadow: 'var(--shadow-lg)',
                marginTop: '0.5rem',
                maxHeight: '400px',
                overflowY: 'auto',
                zIndex: 1000
              }}>
                {/* Товары */}
                {searchResults.products.length > 0 && (
                  <div>
                    <div style={{ padding: '0.5rem 1rem', fontWeight: '700', fontSize: '0.8rem', color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid var(--border)' }}>
                      <Package size={14} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
                      {t('products')}
                    </div>
                    {searchResults.products.map(product => (
                      <Link
                        key={product.product_id}
                        to={`/products/${product.product_id}`}
                        onClick={() => { setShowSearchResults(false); setSearchQuery('') }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          padding: '0.75rem 1rem',
                          textDecoration: 'none',
                          color: 'var(--text)',
                          borderBottom: '1px solid var(--border)',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <img src={product.ProductPhotos?.[0]?.photo_url || 'https://placehold.co/40x40/6366f1/ffffff?text=P'} alt="" style={{ width: '40px', height: '40px', borderRadius: '8px', objectFit: 'cover' }} />
                        <div>
                          <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{product.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{Number(product.sale_price).toFixed(0)} ₽</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Животные */}
                {searchResults.animals.length > 0 && (
                  <div>
                    <div style={{ padding: '0.5rem 1rem', fontWeight: '700', fontSize: '0.8rem', color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid var(--border)' }}>
                      <PawPrint size={14} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
                      {t('animals')}
                    </div>
                    {searchResults.animals.map(animal => (
                      <Link
                        key={animal.animal_id}
                        to={`/animals/${animal.animal_id}`}
                        onClick={() => { setShowSearchResults(false); setSearchQuery('') }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          padding: '0.75rem 1rem',
                          textDecoration: 'none',
                          color: 'var(--text)',
                          borderBottom: '1px solid var(--border)',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <div style={{ width: '40px', height: '40px', borderRadius: '8px', background: 'linear-gradient(135deg, #10b981, #059669)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                          <PawPrint size={20} color="white" />
                        </div>
                        <div>
                          <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{animal.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>{animal.breed} • {animal.price?.toLocaleString()} ₽</div>
                        </div>
                      </Link>
                    ))}
                  </div>
                )}

                {/* Категории */}
                {searchResults.categories.length > 0 && (
                  <div>
                    <div style={{ padding: '0.5rem 1rem', fontWeight: '700', fontSize: '0.8rem', color: '#6b7280', textTransform: 'uppercase', borderBottom: '1px solid var(--border)' }}>
                      <Tag size={14} style={{ verticalAlign: 'middle', marginRight: '0.25rem' }} />
                      {t('allCategories')}
                    </div>
                    {searchResults.categories.map(cat => (
                      <Link
                        key={cat.category_id}
                        to={`/catalog?category=${cat.category_id}`}
                        onClick={() => { setShowSearchResults(false); setSearchQuery('') }}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '0.75rem',
                          padding: '0.75rem 1rem',
                          textDecoration: 'none',
                          color: 'var(--text)',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg)'}
                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                      >
                        <Tag size={20} color="var(--primary)" />
                        <div style={{ fontWeight: '600', fontSize: '0.9rem' }}>{cat.name}</div>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <nav className="header__nav">
            {/* Theme toggle */}
            <button 
              onClick={toggleTheme}
              className="header__nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer', minWidth: '68px' }}
              title={theme === 'dark' ? t('lightTheme') : t('darkTheme')}
            >
              {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
              <span>{theme === 'dark' ? t('lightTheme') : t('darkTheme')}</span>
            </button>

<button 
              onClick={toggleLanguage}
              className="header__nav-link"
              style={{ background: 'none', border: 'none', cursor: 'pointer', minWidth: '78px' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.9rem' }}>
               <Languages size={18} />
               <span>{language === 'ru' ? 'RU' : 'EN'}</span>
              </div>
            </button>

            {/* Панели для товароведа и админа */}
            {user?.role === 'merchandiser' && (
              <Link to="/merchandiser" className={`header__nav-link ${isActive('/merchandiser') ? 'header__nav-link--active' : ''}`}>
                <Settings />
                <span>{t('panel')}</span>
              </Link>
            )}
            {user?.role === 'admin' && (
              <Link to="/admin" className={`header__nav-link ${isActive('/admin') ? 'header__nav-link--active' : ''}`}>
                <Shield />
                <span>{t('admin')}</span>
              </Link>
            )}

            <Link to="/promotions" className={`header__nav-link ${isActive('/promotions') ? 'header__nav-link--active' : ''}`}>
              <Percent />
              <span>{t('promotions')}</span>
            </Link>

            <Link to="/animals" className={`header__nav-link ${isActive('/animals') ? 'header__nav-link--active' : ''}`}>
              <PawPrint />
              <span>{t('animals')}</span>
            </Link>

            <Link to="/services" className={`header__nav-link ${isActive('/services') ? 'header__nav-link--active' : ''}`}>
              <Scissors />
              <span>{t('services')}</span>
            </Link>

            <Link to="/catalog" className={`header__nav-link ${isActive('/catalog') ? 'header__nav-link--active' : ''}`}>
              <Search />
              <span>{t('catalog')}</span>
            </Link>

            {user && (
              <>
                <div style={{ position: 'relative' }} ref={notifRef}>
                  <button 
                    onClick={() => { setShowNotifications(!showNotifications); if (!showNotifications) loadNotifications() }}
                    className="header__nav-link"
                    style={{ background: 'none', border: 'none', cursor: 'pointer' }}
                  >
                    <Bell />
                    <span>{t('notifications')}</span>
                    {unreadNotifications > 0 && <span className="header__badge">{unreadNotifications}</span>}
                  </button>

                  {showNotifications && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      right: 0,
                      width: '350px',
                      background: 'var(--white)',
                      border: '1px solid var(--border)',
                      borderRadius: '12px',
                      boxShadow: 'var(--shadow-lg)',
                      marginTop: '0.5rem',
                      maxHeight: '400px',
                      overflowY: 'auto',
                      zIndex: 1000
                    }}>
                      <div style={{ padding: '1rem', borderBottom: '1px solid var(--border)', fontWeight: '700' }}>
                        {t('notificationsDropdown')}
                      </div>
                      {notifications.length === 0 ? (
                        <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-light)' }}>
                          {t('noNotifications')}
                        </div>
                      ) : (
                        notifications.slice(0, 10).map(notif => (
                          <div 
                            key={notif.notification_id}
                            style={{
                              padding: '0.75rem 1rem',
                              borderBottom: '1px solid var(--border)',
                              background: notif.is_read ? 'transparent' : 'var(--bg)',
                              cursor: 'pointer',
                              transition: 'background 0.2s'
                            }}
                            onClick={() => markNotificationAsRead(notif.notification_id)}
                          >
                            <div style={{ fontWeight: '600', fontSize: '0.9rem', marginBottom: '0.25rem' }}>{notif.title}</div>
                            <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>{notif.body}</div>
                            <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginTop: '0.25rem' }}>
                              {new Date(notif.created_at).toLocaleDateString('ru-RU')}
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>

                <Link to="/favorites" className={`header__nav-link ${isActive('/favorites') ? 'header__nav-link--active' : ''}`}>
                  <Heart />
                  <span>{t('favorites')}</span>
                </Link>

                <Link to="/cart" className={`header__nav-link ${isActive('/cart') ? 'header__nav-link--active' : ''}`}>
                  <ShoppingCart />
                  <span>{t('cart')}</span>
                  {cartCount > 0 && <span className="header__badge">{cartCount}</span>}
                </Link>

                <Link to="/profile" className={`header__nav-link ${isActive('/profile') ? 'header__nav-link--active' : ''}`} style={{ padding: '0.25rem' }}>
                  {user.avatar_url ? (
                    <img 
                      src={`http://localhost:5000${user.avatar_url}`} 
                      alt={user.first_name}
                      className="header__avatar"
                      onError={(e) => {
                        e.target.style.display = 'none'
                        const placeholder = e.target.nextElementSibling
                        if (placeholder) placeholder.style.display = 'flex'
                      }}
                    />
                  ) : null}
                  <div className={`header__avatar-placeholder ${user.avatar_url ? 'hidden' : ''}`}>
                    <User size={20} />
                  </div>
                  <span>{t('profile')}</span>
                </Link>

                <button onClick={handleLogout} className="header__nav-link" style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                  <LogOut />
                  <span>{t('logout')}</span>
                </button>
              </>
            )}

            {!user && (
              <Link to="/login" className={`header__nav-link ${isActive('/login') ? 'header__nav-link--active' : ''}`}>
                <User />
                <span>{t('login')}</span>
              </Link>
            )}
          </nav>
        </div>
      </header>

      {showStoreModal && <StoreSelector onClose={() => setShowStoreModal(false)} onSelect={handleStoreSelect} />}
    </>
  )
}
