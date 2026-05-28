import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Users, Store, Package, PawPrint, TrendingUp, FileText, Settings, User, Edit, Trash2, Ban, Check } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import api from '../api'

export default function AdminDashboard() {
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('users')
  const [users, setUsers] = useState([])
  const [stores, setStores] = useState([])
  const [orders, setOrders] = useState([])
  const [editingUser, setEditingUser] = useState(null)
  const [showStoreForm, setShowStoreForm] = useState(false)
  const [storeForm, setStoreForm] = useState({ name: '', address: '', rating: '4.5', working_hours: '09:00-21:00' })

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/')
      return
    }
    loadData()
  }, [user])

  const loadData = async () => {
    try {
      const [usersRes, storesRes, ordersRes] = await Promise.all([
        api.get('/users'),
        api.get('/stores'),
        api.get('/orders')
      ])
      setUsers(usersRes.data.users || [])
      setStores(storesRes.data.stores || [])
      setOrders(ordersRes.data.orders || [])
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    }
  }

  const updateUserRole = async (userId, role) => {
    try {
      await api.put(`/users/${userId}/role`, { role })
      loadData()
    } catch (error) {
      toast.error('Ошибка обновления роли')
    }
  }

  const addStore = async () => {
    try {
      await api.post('/stores', storeForm)
      setShowStoreForm(false)
      setStoreForm({ name: '', address: '', rating: '4.5', working_hours: '09:00-21:00' })
      loadData()
    } catch (error) {
      toast.error('Ошибка создания магазина')
    }
  }

  const updateOrderStatus = async (orderId, status) => {
    try {
      await api.put(`/orders/${orderId}/status`, { status })
      loadData()
    } catch (error) {
      toast.error('Ошибка обновления статуса')
    }
  }

  const tabs = [
    { id: 'users', icon: Users, label: 'Пользователи' },
    { id: 'stores', icon: Store, label: 'Магазины' },
    { id: 'orders', icon: Package, label: 'Заказы' },
    { id: 'reports', icon: FileText, label: 'Отчёты' }
  ]

  return (
    <div className="section">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 className="section__title">Панель администратора</h1>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <Link to="/merchandiser" className="btn btn--outline btn--sm">Панель товароведа →</Link>
          <Link to="/" className="btn btn--outline btn--sm">← На сайт</Link>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {tabs.map(tab => (
          <button key={tab.id} className={`tab ${activeTab === tab.id ? 'tab--active' : ''}`} onClick={() => setActiveTab(tab.id)}>
            <tab.icon size={18} style={{ marginRight: '0.5rem' }} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Users Tab */}
      {activeTab === 'users' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>Пользователи ({users.length})</h2>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {users.map(u => (
              <div key={u.user_id} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <h4 style={{ fontSize: '0.95rem' }}>{u.last_name} {u.first_name}</h4>
                    <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{u.email}</p>
                    <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{u.city || 'Не указан'}</p>
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                    <select 
                      className="form__input" 
                      style={{ padding: '0.25rem', fontSize: '0.8rem' }}
                      value={u.role}
                      onChange={(e) => updateUserRole(u.user_id, e.target.value)}
                    >
                      <option value="client">Покупатель</option>
                      <option value="merchandiser">Товаровед</option>
                      <option value="admin">Администратор</option>
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <span style={{ fontSize: '0.75rem', padding: '0.15rem 0.5rem', background: u.role === 'admin' ? '#ede9fe' : u.role === 'merchandiser' ? '#dbeafe' : '#f3f4f6', borderRadius: '10px', fontWeight: '600' }}>
                    {u.role === 'admin' ? 'Админ' : u.role === 'merchandiser' ? 'Товаровед' : 'Покупатель'}
                  </span>
                  <span style={{ fontSize: '0.75rem', color: '#6b7280' }}>Бонусы: {u.bonus_balance || 0}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Stores Tab */}
      {activeTab === 'stores' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2>Магазины ({stores.length})</h2>
            <button className="btn btn--primary btn--sm" onClick={() => setShowStoreForm(!showStoreForm)}>
              + Добавить магазин
            </button>
          </div>

          {showStoreForm && (
            <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem', border: '2px solid var(--primary)' }}>
              <h3>Новый магазин</h3>
              <div className="grid grid--2" style={{ gap: '1rem', marginTop: '1rem' }}>
                <div>
                  <label className="form__label">Название</label>
                  <input className="form__input" value={storeForm.name} onChange={e => setStoreForm(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div>
                  <label className="form__label">Адрес</label>
                  <input className="form__input" value={storeForm.address} onChange={e => setStoreForm(p => ({ ...p, address: e.target.value }))} />
                </div>
                <div>
                  <label className="form__label">Рейтинг</label>
                  <input type="number" className="form__input" value={storeForm.rating} onChange={e => setStoreForm(p => ({ ...p, rating: e.target.value }))} step="0.1" max="5" />
                </div>
                <div>
                  <label className="form__label">Часы работы</label>
                  <input className="form__input" value={storeForm.working_hours} onChange={e => setStoreForm(p => ({ ...p, working_hours: e.target.value }))} />
                </div>
              </div>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
                <button className="btn btn--primary" onClick={addStore}>Сохранить</button>
                <button className="btn btn--outline" onClick={() => setShowStoreForm(false)}>Отмена</button>
              </div>
            </div>
          )}

          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1rem' }}>
            {stores.map(store => (
              <div key={store.store_id} className="card" style={{ padding: '1rem' }}>
                <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>{store.name}</h4>
                <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>📍 {store.address}</p>
                <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>⭐ {store.rating} | {store.working_hours}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === 'orders' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>Все заказы ({orders.length})</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            {orders.map(order => (
              <div key={order.order_id} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontSize: '0.95rem' }}>Заказ #{order.order_id}</h4>
                    <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                      {order.customer_name || 'Не указан'} • {new Date(order.order_date).toLocaleDateString('ru-RU')}
                    </p>
                    <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                      {Number(order.total_amount).toFixed(0)} ₽ • {order.Store?.name || 'Не указан'}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <span style={{ 
                      padding: '0.25rem 0.75rem', 
                      borderRadius: '20px', 
                      fontSize: '0.85rem', 
                      fontWeight: '600',
                      background: order.status === 'выдан' ? '#d1fae5' : '#fef3c7',
                      color: order.status === 'выдан' ? '#059669' : '#d97706'
                    }}>
                      {order.status}
                    </span>
                    {order.status === 'оформлен' && (
                      <button className="btn btn--primary btn--sm" onClick={() => updateOrderStatus(order.order_id, 'выдан')}>
                        <Check size={14} /> Выдать
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reports Tab */}
      {activeTab === 'reports' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>Отчёты и статистика</h2>
          
          {/* Статистика */}
          <div className="grid grid--3" style={{ gap: '1rem', marginBottom: '2rem' }}>
            <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <TrendingUp size={40} color="#6366f1" style={{ marginBottom: '1rem' }} />
              <h3>Выручка</h3>
              <p style={{ fontSize: '2rem', fontWeight: '800', color: '#6366f1' }}>
                {orders.reduce((sum, o) => sum + (parseFloat(o.total_amount) || 0), 0).toFixed(0)} ₽
              </p>
              <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Общая сумма заказов</p>
            </div>
            <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <Package size={40} color="#10b981" style={{ marginBottom: '1rem' }} />
              <h3>Заказов</h3>
              <p style={{ fontSize: '2rem', fontWeight: '800', color: '#10b981' }}>{orders.length}</p>
              <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Всего заказов в системе</p>
            </div>
            <div className="card" style={{ padding: '1.5rem', textAlign: 'center' }}>
              <Users size={40} color="#f59e0b" style={{ marginBottom: '1rem' }} />
              <h3>Пользователей</h3>
              <p style={{ fontSize: '2rem', fontWeight: '800', color: '#f59e0b' }}>{users.filter(u => u.role === 'client').length}</p>
              <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Покупателей в системе</p>
            </div>
          </div>

          {/* Кнопки скачивания отчётов */}
          <h3 style={{ marginBottom: '1rem' }}>Скачать отчёты</h3>
          <div className="grid grid--3" style={{ gap: '1rem', marginBottom: '2rem' }}>
            <a href="http://localhost:5000/api/reports/stock" className="card" style={{ padding: '1.5rem', textAlign: 'center', textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}>
              <FileText size={40} color="#10b981" style={{ marginBottom: '1rem' }} />
              <h4>Остатки товаров</h4>
              <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Excel формат (.xlsx)</p>
            </a>
            <a href="http://localhost:5000/api/reports/expired" className="card" style={{ padding: '1.5rem', textAlign: 'center', textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}>
              <FileText size={40} color="#ef4444" style={{ marginBottom: '1rem' }} />
              <h4>Просроченные товары</h4>
              <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>PDF формат</p>
            </a>
            <a href="http://localhost:5000/api/reports/sales" className="card" style={{ padding: '1.5rem', textAlign: 'center', textDecoration: 'none', color: 'inherit', cursor: 'pointer' }}>
              <FileText size={40} color="#6366f1" style={{ marginBottom: '1rem' }} />
              <h4>Продажи</h4>
              <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>Excel формат (.xlsx)</p>
            </a>
          </div>
        </div>
      )}
    </div>
  )
}
