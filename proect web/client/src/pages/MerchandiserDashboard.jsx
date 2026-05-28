import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Package, PawPrint, Percent, Plus, Edit, Trash2, Save, X, Tag, Star, Scissors, Image, Upload, FileText, TrendingUp, ShoppingCart, Boxes, Gift, BarChart3, Download } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import api from '../api'

export default function MerchandiserDashboard() {
  const { user } = useAuth()
  const { t, language } = useLanguage()
  const toast = useToast()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState('products')
  const [products, setProducts] = useState([])
  const [productsWithSales, setProductsWithSales] = useState([])
  const [animals, setAnimals] = useState([])
  const [categories, setCategories] = useState([])
  const [promotions, setPromotions] = useState([])
  const [weeklyProducts, setWeeklyProducts] = useState([])
  const [weeklyServices, setWeeklyServices] = useState([])
  const [services, setServices] = useState([])
  const [productSearch, setProductSearch] = useState('')
  const [productSort, setProductSort] = useState('')
  const [editingItem, setEditingItem] = useState(null)
  const [showModal, setShowModal] = useState(false)
  const [modalType, setModalType] = useState('')
  const [formData, setFormData] = useState({})
  const [notificationForm, setNotificationForm] = useState({ title: '', body: '', type: 'promotion' })
  const [recipientUsers, setRecipientUsers] = useState([])
  const [selectedRecipients, setSelectedRecipients] = useState([])
  const [selectedWeeklyProducts, setSelectedWeeklyProducts] = useState([])
  const [selectedWeeklyServices, setSelectedWeeklyServices] = useState([])
  const [uploadingPhoto, setUploadingPhoto] = useState(false)
  const [selectedPhoto, setSelectedPhoto] = useState(null)
  const [photoPreview, setPhotoPreview] = useState(null)
  const [stats, setStats] = useState({})
  const [orders, setOrders] = useState([])

  useEffect(() => {
    if (!user || (user.role !== 'merchandiser' && user.role !== 'admin')) {
      navigate('/')
      return
    }
    loadData()
  }, [user])

  useEffect(() => {
    if (activeTab === 'statistics') {
      console.log('Loading statistics...')
      const loadStats = async () => {
        try {
          const [statsRes, ordersRes] = await Promise.all([
            api.get('/reports/dashboard').catch(e => {
              console.error('Dashboard error:', e)
              return { data: {} }
            }),
            api.get('/orders').catch(e => {
              console.error('Orders error:', e)
              return { data: { orders: [] } }
            })
          ])
          console.log('Stats loaded:', statsRes.data)
          setStats(statsRes.data || {})
          setOrders(ordersRes.data?.orders || [])
        } catch (e) {
          console.error('Ошибка загрузки статистики:', e)
        }
      }
      loadStats()
      const interval = setInterval(loadStats, 10000)
      return () => clearInterval(interval)
    }
  }, [activeTab])

  const loadData = async () => {
    try {
      console.log('Loading data...')
      const productsRes = await api.get('/products')
      console.log('Products:', productsRes.data.products?.length)
      
      const animalsRes = await api.get('/animals?all=true')
      console.log('Animals:', animalsRes.data.animals?.length)
      
      const categoriesRes = await api.get('/categories')
      const promotionsRes = await api.get('/promotions')
      const weeklyProdRes = await api.get('/products/weekly')
      const weeklyServRes = await api.get('/services/weekly')
      const servicesRes = await api.get('/services')
      const productsWithSalesRes = await api.get('/products/with-sales')
      
      setProducts(productsRes.data.products || [])
      setProductsWithSales(productsWithSalesRes.data.products || [])
      setAnimals(animalsRes.data.animals || [])
      setCategories(categoriesRes.data.categories || [])
      setPromotions(promotionsRes.data.promotions || [])
      setWeeklyProducts(weeklyProdRes.data.products || [])
      setWeeklyServices(weeklyServRes.data.services || [])
      setServices(servicesRes.data.services || [])
      setSelectedWeeklyProducts((weeklyProdRes.data.products || []).map(p => p.product_id))
      setSelectedWeeklyServices((weeklyServRes.data.services || []).map(s => s.service_id))
      
      try {
        const recipientsRes = await api.get('/notifications/recipients')
        console.log('Recipients:', recipientsRes.data.users?.length)
        setRecipientUsers(recipientsRes.data.users || [])
      } catch (e) {
        console.error('Ошибка загрузки получателей:', e)
        setRecipientUsers([])
      }
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    }
  }

  const openEditModal = (type, item) => {
    setModalType(type)
    setEditingItem(item)
    if (type === 'animal' && item) {
      setFormData({
        ...item,
        ...(item.ZooPassport || {})
      })
    } else {
      setFormData(item || {})
    }
    setShowModal(true)
  }

  const openAddModal = (type) => {
    setModalType(type)
    setEditingItem(null)
    setFormData(type === 'product' ? { category_id: categories[0]?.category_id || '', name: '', purchase_price: '', sale_price: '', stock_quantity: '', description: '', composition: '' } : 
                type === 'animal' ? { store_id: '1', name: '', breed: '', age: '', price: '', status: 'available', description: '', passport_number: '', color: '', gender: '', birth_date: '', microchip_number: '', vet_clinic: '', vaccines: '', parasites_treatments: '' } :
                type === 'promotion' ? { category_id: categories[0]?.category_id || '', name: '', discount_percent: '20', start_date: '', end_date: '' } :
                type === 'service' ? { name: '', description: '', price: '' } : {})
    setShowModal(true)
  }

  const handleSave = async () => {
    try {
      if (modalType === 'product') {
        if (editingItem) {
          await api.put(`/products/${editingItem.product_id}`, formData)
        } else {
          await api.post('/products', formData)
        }
      } else if (modalType === 'animal') {
        if (editingItem) {
          await api.put(`/animals/${editingItem.animal_id}`, formData)
        } else {
          await api.post('/animals', formData)
        }
      } else if (modalType === 'promotion') {
        if (editingItem) {
          await api.put(`/promotions/${editingItem.promotion_id}`, formData)
        } else {
          await api.post('/promotions', formData)
        }
      } else if (modalType === 'service') {
        if (editingItem) {
          await api.put(`/services/${editingItem.service_id}`, formData)
        } else {
          await api.post('/services', formData)
        }
      }
      setShowModal(false)
      setEditingItem(null)
      setFormData({})
      loadData()
    } catch (error) {
      toast.error('Ошибка сохранения: ' + (error.response?.data?.error || 'Попробуйте снова'))
    }
  }

  const handleDeleteProduct = async (id) => {
    if (confirm('Удалить товар? Он будет скрыт с сайта.')) {
      try {
        await api.delete(`/products/${id}`)
        loadData()
      } catch (error) {
        toast.error('Ошибка удаления')
      }
    }
  }

  const handleDeleteAnimal = async (id) => {
    if (confirm('Удалить животное?')) {
      try {
        await api.delete(`/animals/${id}`)
        loadData()
      } catch (error) {
        toast.error('Ошибка удаления')
      }
    }
  }

  const handleDeletePromotion = async (id) => {
    if (confirm('Удалить акцию?')) {
      try {
        await api.delete(`/promotions/${id}`)
        loadData()
      } catch (error) {
        toast.error('Ошибка удаления')
      }
    }
  }

  const handleDeleteService = async (id) => {
    if (confirm('Удалить услугу?')) {
      try {
        await api.delete(`/services/${id}`)
        loadData()
      } catch (error) {
        toast.error('Ошибка удаления')
      }
    }
  }

  const handleSendNotification = async () => {
    try {
      const endpoint = selectedRecipients.length > 0 ? '/notifications/send-targeted' : '/notifications/send-all'
      await api.post(endpoint, { ...notificationForm, user_ids: selectedRecipients })
      setNotificationForm({ title: '', body: '', type: 'promotion' })
      setSelectedRecipients([])
      toast.success('✅ Уведомление отправлено всем пользователям!')
    } catch (error) {
      toast.error('Ошибка отправки уведомления')
    }
  }

  const toggleRecipient = (userId) => {
    setSelectedRecipients(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId]
    )
  }

  const saveWeeklySelections = async () => {
    try {
      await Promise.all([
        api.post('/products/weekly', { product_ids: selectedWeeklyProducts }),
        api.post('/services/weekly', { service_ids: selectedWeeklyServices })
      ])
      toast.success('✅ Товары и услуги недели обновлены')
      loadData()
    } catch (error) {
      toast.error('Ошибка обновления товаров/услуг недели')
    }
  }

  const handlePhotoSelect = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedPhoto(file)
      setPhotoPreview(URL.createObjectURL(file))
    }
  }

  const handlePhotoUpload = async (itemId, type) => {
    if (!selectedPhoto) return
    setUploadingPhoto(true)
    try {
      const formDataPhoto = new FormData()
      formDataPhoto.append('photo', selectedPhoto)
      await api.post(`/${type}/${itemId}/photos`, formDataPhoto, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast.success('✅ Фото загружено')
      setSelectedPhoto(null)
      setPhotoPreview(null)
      loadData()
    } catch (error) {
      toast.error('Ошибка загрузки фото')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleDeletePhoto = async (itemId, photoId, type) => {
    try {
      await api.delete(`/${type}/${itemId}/photos/${photoId}`)
      toast.success('✅ Фото удалено')
      loadData()
    } catch (error) {
      toast.error('Ошибка удаления фото')
    }
  }

  const handleServicePhotoUpload = async (serviceId) => {
    if (!selectedPhoto || !serviceId) return
    setUploadingPhoto(true)
    try {
      const formDataPhoto = new FormData()
      formDataPhoto.append('photo', selectedPhoto)
      await api.post(`/services/${serviceId}/photo`, formDataPhoto, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      toast.success('✅ Фото загружено')
      setSelectedPhoto(null)
      setPhotoPreview(null)
      loadData()
    } catch (error) {
      toast.error('Ошибка загрузки фото')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const handleSaveWithPhoto = async (type) => {
    if (!selectedPhoto) return
    setUploadingPhoto(true)
    try {
      let newItem
      if (type === 'product') {
        newItem = await api.post('/products', formData)
        newItem = newItem.data.product
      } else if (type === 'animal') {
        newItem = await api.post('/animals', formData)
        newItem = newItem.data.animal
      }
      
      if (newItem) {
        const formDataPhoto = new FormData()
        formDataPhoto.append('photo', selectedPhoto)
        await api.post(`/${type === 'product' ? 'products' : 'animals'}/${newItem[type === 'product' ? 'product_id' : 'animal_id']}/photos`, formDataPhoto, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
      }
      
      toast.success('✅ Сохранено с фото')
      setShowModal(false)
      setEditingItem(null)
      setFormData({})
      setSelectedPhoto(null)
      setPhotoPreview(null)
      loadData()
    } catch (error) {
      toast.error('Ошибка сохранения')
    } finally {
      setUploadingPhoto(false)
    }
  }

  const tabs = [
    { id: 'products', icon: Package, label: 'Товары' },
    { id: 'animals', icon: PawPrint, label: 'Животные' },
    { id: 'promotions', icon: Percent, label: 'Акции' },
    { id: 'services', icon: Scissors, label: 'Услуги' },
    { id: 'weekly', icon: Star, label: 'Товары/услуги недели' },
    { id: 'notifications', icon: Tag, label: 'Уведомления' },
    { id: 'statistics', icon: BarChart3, label: 'Статистика' }
  ]

  const downloadReceipt = async (orderId) => {
    try {
      const response = await api.get(`/receipt/${orderId}`, { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `receipt_${orderId}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      toast.error('Ошибка скачивания чека')
    }
  }

  const downloadSalesReport = async () => {
    try {
      const response = await api.get('/reports/sales', { responseType: 'blob' })
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', 'sales_report.xlsx')
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      toast.error('Ошибка скачивания отчёта')
    }
  }

  const renderModal = () => {
    if (!showModal) return null

    const title = editingItem
      ? `Редактировать ${modalType === 'product' ? 'товар' : modalType === 'animal' ? 'животное' : modalType === 'promotion' ? 'акцию' : 'услугу'}`
      : `Новый ${modalType === 'product' ? 'товар' : modalType === 'animal' ? 'животное' : modalType === 'promotion' ? 'акция' : 'услуга'}`

    return (
      <div className="store-modal" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
        <div className="store-modal__content" style={{ maxWidth: '600px', maxHeight: '80vh', overflowY: 'auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
            <h2>{title}</h2>
            <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem' }}>×</button>
          </div>

          {modalType === 'product' && (
            <div className="grid grid--2" style={{ gap: '1rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form__label">{language === 'en' ? 'Name *' : 'Название *'}</label>
                <input className="form__input" value={formData.name || ''} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div>
                <label className="form__label">Категория *</label>
                <select className="form__input" value={formData.category_id || ''} onChange={e => setFormData(p => ({ ...p, category_id: e.target.value }))}>
                  {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form__label">Цена продажи *</label>
                <input type="number" className="form__input" value={formData.sale_price || ''} onChange={e => setFormData(p => ({ ...p, sale_price: e.target.value }))} required />
              </div>
              <div>
                <label className="form__label">Цена закупки</label>
                <input type="number" className="form__input" value={formData.purchase_price || ''} onChange={e => setFormData(p => ({ ...p, purchase_price: e.target.value }))} />
              </div>
              <div>
                <label className="form__label">Остаток</label>
                <input type="number" className="form__input" value={formData.stock_quantity || ''} onChange={e => setFormData(p => ({ ...p, stock_quantity: e.target.value }))} />
              </div>
              <div>
                <label className="form__label">Дата производства</label>
                <input type="date" className="form__input" value={formData.production_date || ''} onChange={e => setFormData(p => ({ ...p, production_date: e.target.value }))} />
              </div>
              <div>
                <label className="form__label">Срок годности</label>
                <input type="date" className="form__input" value={formData.expiration_date || ''} onChange={e => setFormData(p => ({ ...p, expiration_date: e.target.value }))} />
              </div>
              <div>
                <label className="form__label">Доступен за бонусы</label>
                <select className="form__input" value={formData.bonus_eligible !== false ? 'true' : 'false'} onChange={e => setFormData(p => ({ ...p, bonus_eligible: e.target.value === 'true' }))}>
                  <option value="true">Да</option>
                  <option value="false">Нет</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form__label">{language === 'en' ? 'Description' : 'Описание'}</label>
                <textarea className="form__input" rows={3} value={formData.description || ''} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form__label">Состав</label>
                <textarea className="form__input" rows={2} value={formData.composition || ''} onChange={e => setFormData(p => ({ ...p, composition: e.target.value }))} />
              </div>
              <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <label className="form__label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Image size={16} /> Фотографии товара
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  {editingItem?.ProductPhotos?.map(photo => (
                    <div key={photo.photo_id} style={{ position: 'relative', width: '80px', height: '80px' }}>
                      <img src={photo.photo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                      <button 
                        onClick={() => handleDeletePhoto(editingItem.product_id, photo.photo_id, 'products')}
                        style={{ position: 'absolute', top: '-5px', right: '-5px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', fontSize: '12px' }}
                      >×</button>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input type="file" accept="image/*" onChange={handlePhotoSelect} id="product-photo" style={{ display: 'none' }} />
                  <label htmlFor="product-photo" className="btn btn--outline btn--sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> Выбрать файл
                  </label>
                  {selectedPhoto && (
                    <>
                      <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>{selectedPhoto.name}</span>
                      <button className="btn btn--primary btn--sm" onClick={() => editingItem ? handlePhotoUpload(editingItem.product_id, 'products') : handleSaveWithPhoto('product')} disabled={uploadingPhoto}>
                        {uploadingPhoto ? 'Загрузка...' : 'Загрузить'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {modalType === 'animal' && (
            <div className="grid grid--2" style={{ gap: '1rem' }}>
              <div>
                <label className="form__label">Кличка *</label>
                <input className="form__input" value={formData.name || ''} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div>
                <label className="form__label">Порода *</label>
                <input className="form__input" value={formData.breed || ''} onChange={e => setFormData(p => ({ ...p, breed: e.target.value }))} required />
              </div>
              <div>
                <label className="form__label">Возраст (лет)</label>
                <input type="number" className="form__input" value={formData.age || ''} onChange={e => setFormData(p => ({ ...p, age: e.target.value }))} />
              </div>
              <div>
                <label className="form__label">{language === 'en' ? 'Price *' : 'Цена *'}</label>
                <input type="number" className="form__input" value={formData.price || ''} onChange={e => setFormData(p => ({ ...p, price: e.target.value }))} required />
              </div>
              <div>
                <label className="form__label">Статус</label>
                <select className="form__input" value={formData.status || 'available'} onChange={e => setFormData(p => ({ ...p, status: e.target.value }))}>
                  <option value="available">Продается</option>
                  <option value="reserved">Зарезервирован</option>
                  <option value="sold">Продан</option>
                </select>
              </div>
              <div>
                <label className="form__label">Магазин</label>
                <select className="form__input" value={formData.store_id || '1'} onChange={e => setFormData(p => ({ ...p, store_id: e.target.value }))}>
                  <option value="1">Prizma - Центр</option>
                  <option value="2">Prizma - Юг</option>
                  <option value="3">Prizma - Север</option>
                  <option value="4">Prizma - Восток</option>
                  <option value="5">Prizma - Запад</option>
                  <option value="6">Prizma - Подольск</option>
                </select>
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form__label">Описание</label>
                <textarea className="form__input" rows={3} value={formData.description || ''} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} />
              </div>

              {/* Зоопаспорт */}
              <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <h4 style={{ marginBottom: '1rem', color: '#1e40af' }}>Зоопаспорт</h4>
              </div>
              <div>
                <label className="form__label">Номер паспорта</label>
                <input className="form__input" value={formData.passport_number || ''} onChange={e => setFormData(p => ({ ...p, passport_number: e.target.value }))} placeholder="PRZ-2026-00-0001" />
              </div>
              <div>
                <label className="form__label">Окрас</label>
                <input className="form__input" value={formData.color || ''} onChange={e => setFormData(p => ({ ...p, color: e.target.value }))} placeholder="Рыжий, чёрный, триколор..." />
              </div>
              <div>
                <label className="form__label">Пол</label>
                <select className="form__input" value={formData.gender || ''} onChange={e => setFormData(p => ({ ...p, gender: e.target.value }))}>
                  <option value="">Не указан</option>
                  <option value="male">Мальчик</option>
                  <option value="female">Девочка</option>
                </select>
              </div>
              <div>
                <label className="form__label">Дата рождения</label>
                <input type="date" className="form__input" value={formData.birth_date || ''} onChange={e => setFormData(p => ({ ...p, birth_date: e.target.value }))} />
              </div>
              <div>
                <label className="form__label">Номер чипа</label>
                <input className="form__input" value={formData.microchip_number || ''} onChange={e => setFormData(p => ({ ...p, microchip_number: e.target.value }))} placeholder="123456789012345" />
              </div>
              <div>
                <label className="form__label">Ветеринарная клиника</label>
                <input className="form__input" value={formData.vet_clinic || ''} onChange={e => setFormData(p => ({ ...p, vet_clinic: e.target.value }))} placeholder="Название клиники" />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form__label">Вакцинации (JSON массив)</label>
                <textarea className="form__input" rows={2} value={formData.vaccines || ''} onChange={e => setFormData(p => ({ ...p, vaccines: e.target.value }))} placeholder='["Бешенство (01.01.2026)", "Комплексная (15.02.2026)"]' />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form__label">Обработки от паразитов (JSON массив)</label>
                <textarea className="form__input" rows={2} value={formData.parasites_treatments || ''} onChange={e => setFormData(p => ({ ...p, parasites_treatments: e.target.value }))} placeholder='["Дегельминтизация (10.01.2026)", "От блох (01.03.2026)"]' />
              </div>

              <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <label className="form__label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Image size={16} /> Фотографии животного
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  {editingItem?.AnimalPhotos?.map(photo => (
                    <div key={photo.animal_photo_id} style={{ position: 'relative', width: '80px', height: '80px' }}>
                      <img src={photo.photo_url} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '8px' }} />
                      <button 
                        onClick={() => handleDeletePhoto(editingItem.animal_id, photo.animal_photo_id, 'animals')}
                        style={{ position: 'absolute', top: '-5px', right: '-5px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', cursor: 'pointer', fontSize: '12px' }}
                      >×</button>
                    </div>
                  ))}
                </div>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input type="file" accept="image/*" onChange={handlePhotoSelect} id="animal-photo" style={{ display: 'none' }} />
                  <label htmlFor="animal-photo" className="btn btn--outline btn--sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> Выбрать файл
                  </label>
                  {selectedPhoto && (
                    <>
                      <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>{selectedPhoto.name}</span>
                      <button className="btn btn--primary btn--sm" onClick={() => editingItem ? handlePhotoUpload(editingItem.animal_id, 'animals') : handleSaveWithPhoto('animal')} disabled={uploadingPhoto}>
                        {uploadingPhoto ? 'Загрузка...' : 'Загрузить'}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          {modalType === 'promotion' && (
            <div className="grid grid--2" style={{ gap: '1rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form__label">Название *</label>
                <input className="form__input" value={formData.name || ''} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div>
                <label className="form__label">Категория *</label>
                <select className="form__input" value={formData.category_id || ''} onChange={e => setFormData(p => ({ ...p, category_id: e.target.value }))}>
                  {categories.map(c => <option key={c.category_id} value={c.category_id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="form__label">Скидка (%) *</label>
                <input type="number" className="form__input" value={formData.discount_percent || ''} onChange={e => setFormData(p => ({ ...p, discount_percent: e.target.value }))} min="5" max="70" required />
              </div>
              <div>
                <label className="form__label">Дата начала *</label>
                <input type="date" className="form__input" value={formData.start_date || ''} onChange={e => setFormData(p => ({ ...p, start_date: e.target.value }))} required />
              </div>
              <div>
                <label className="form__label">Дата окончания *</label>
                <input type="date" className="form__input" value={formData.end_date || ''} onChange={e => setFormData(p => ({ ...p, end_date: e.target.value }))} required />
              </div>
            </div>
          )}

          {modalType === 'service' && (
            <div className="grid grid--2" style={{ gap: '1rem' }}>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form__label">Название *</label>
                <input className="form__input" value={formData.name || ''} onChange={e => setFormData(p => ({ ...p, name: e.target.value }))} required />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label className="form__label">Описание</label>
                <textarea className="form__input" rows={3} value={formData.description || ''} onChange={e => setFormData(p => ({ ...p, description: e.target.value }))} />
              </div>
              <div>
                <label className="form__label">Цена *</label>
                <input type="number" className="form__input" value={formData.price || ''} onChange={e => setFormData(p => ({ ...p, price: e.target.value }))} required />
              </div>
              <div style={{ gridColumn: '1 / -1', borderTop: '1px solid var(--border)', paddingTop: '1rem', marginTop: '0.5rem' }}>
                <label className="form__label" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Image size={16} /> {language === 'en' ? 'Service photo' : 'Фотография услуги'}
                </label>
                {editingItem?.photo_url && (
                  <div style={{ marginBottom: '0.5rem' }}>
                    <img src={editingItem.photo_url} alt="" style={{ width: '100px', height: '100px', objectFit: 'cover', borderRadius: '8px' }} />
                  </div>
                )}
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input type="file" accept="image/*" onChange={handlePhotoSelect} id="service-photo" style={{ display: 'none' }} />
                  <label htmlFor="service-photo" className="btn btn--outline btn--sm" style={{ cursor: 'pointer' }}>
                    <Upload size={14} /> {language === 'en' ? 'Choose file' : 'Выбрать файл'}
                  </label>
                  {selectedPhoto && (
                    <>
                      <span style={{ fontSize: '0.8rem', color: '#6b7280' }}>{selectedPhoto.name}</span>
                      <button className="btn btn--primary btn--sm" onClick={() => handleServicePhotoUpload(editingItem.service_id)} disabled={uploadingPhoto}>
                        {uploadingPhoto ? (language === 'en' ? 'Uploading...' : 'Загрузка...') : (language === 'en' ? 'Upload' : 'Загрузить')}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          )}

          <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1.5rem' }}>
            <button className="btn btn--primary" onClick={handleSave}><Save size={16} /> {language === 'en' ? 'Save' : 'Сохранить'}</button>
            <button className="btn btn--outline" onClick={() => setShowModal(false)}><X size={16} /> {t('cancel')}</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="section">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <h1 className="section__title">Панель товароведа</h1>
        <Link to="/" className="btn btn--outline btn--sm">← На сайт</Link>
      </div>

      {/* Tabs */}
      <div className="tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`tab ${activeTab === tab.id ? 'tab--active' : ''}`}
            onClick={() => { setActiveTab(tab.id); setShowModal(false); setEditingItem(null) }}
          >
            <tab.icon size={18} style={{ marginRight: '0.5rem' }} />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Products Tab */}
      {activeTab === 'products' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2>Товары ({products.length})</h2>
            <button className="btn btn--primary btn--sm" onClick={() => openAddModal('product')}>
              <Plus size={16} /> Добавить товар
            </button>
          </div>

          <div className="grid grid--3" style={{ gap: '1rem' }}>
            {products.map(product => (
              <div key={product.product_id} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>{product.name}</h4>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button className="btn btn--outline btn--sm" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openEditModal('product', product)}>
                      <Edit size={14} />
                    </button>
                    <button className="btn btn--outline btn--sm" style={{ padding: '0.25rem 0.5rem', color: '#ef4444', borderColor: '#ef4444' }} onClick={() => handleDeleteProduct(product.product_id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>
                  {Number(product.sale_price).toFixed(0)} ₽ • Остаток: {product.stock_quantity}
                </p>
                <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{product.Category?.name}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Animals Tab */}
      {activeTab === 'animals' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2>Животные ({animals.length})</h2>
            <button className="btn btn--primary btn--sm" onClick={() => openAddModal('animal')}>
              <Plus size={16} /> Добавить животное
            </button>
          </div>

          <div className="grid grid--3" style={{ gap: '1rem' }}>
            {animals.map(animal => (
              <div key={animal.animal_id} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <h4 style={{ fontSize: '0.95rem', marginBottom: '0.5rem' }}>{animal.name}</h4>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button className="btn btn--outline btn--sm" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openEditModal('animal', animal)}>
                      <Edit size={14} />
                    </button>
                    <button className="btn btn--outline btn--sm" style={{ padding: '0.25rem 0.5rem', color: '#ef4444', borderColor: '#ef4444' }} onClick={() => handleDeleteAnimal(animal.animal_id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{animal.breed}</p>
                <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{animal.price?.toLocaleString()} ₽ • {animal.status}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Promotions Tab */}
      {activeTab === 'promotions' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2>Акции ({promotions.length})</h2>
            <button className="btn btn--primary btn--sm" onClick={() => openAddModal('promotion')}>
              <Plus size={16} /> Создать акцию
            </button>
          </div>

          <div className="grid grid--3" style={{ gap: '1rem' }}>
            {promotions.map(promo => (
              <div key={promo.promotion_id} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', marginBottom: '0.25rem' }}>{promo.name}</h4>
                    <p style={{ fontSize: '1.25rem', fontWeight: '800', color: '#ef4444' }}>-{promo.discount_percent}%</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button className="btn btn--outline btn--sm" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openEditModal('promotion', promo)}>
                      <Edit size={14} />
                    </button>
                    <button className="btn btn--outline btn--sm" style={{ padding: '0.25rem 0.5rem', color: '#ef4444', borderColor: '#ef4444' }} onClick={() => handleDeletePromotion(promo.promotion_id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{promo.Category?.name}</p>
                <p style={{ fontSize: '0.75rem', color: '#9ca3af' }}>{promo.start_date} — {promo.end_date}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Services Tab */}
      {activeTab === 'services' && (
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <h2>Услуги ({services.length})</h2>
            <button className="btn btn--primary btn--sm" onClick={() => openAddModal('service')}>
              <Plus size={16} /> Добавить услугу
            </button>
          </div>
          <div className="grid grid--3" style={{ gap: '1rem' }}>
            {services.map(service => (
              <div key={service.service_id} className="card" style={{ padding: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', marginBottom: '0.35rem' }}>{service.name}</h4>
                    <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{service.description}</p>
                  </div>
                  <div style={{ display: 'flex', gap: '0.25rem' }}>
                    <button className="btn btn--outline btn--sm" style={{ padding: '0.25rem 0.5rem' }} onClick={() => openEditModal('service', service)}>
                      <Edit size={14} />
                    </button>
                    <button className="btn btn--outline btn--sm" style={{ padding: '0.25rem 0.5rem', color: '#ef4444', borderColor: '#ef4444' }} onClick={() => handleDeleteService(service.service_id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
                <p style={{ fontSize: '0.85rem', marginTop: '0.5rem', fontWeight: '700' }}>от {Number(service.price).toFixed(0)} ₽</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Weekly Tab */}
      {activeTab === 'weekly' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>Товары недели (6)</h2>
          <div className="grid grid--3" style={{ gap: '1rem', marginBottom: '2rem' }}>
            {weeklyProducts.map(product => (
              <div key={product.product_id} className="card" style={{ padding: '1rem', border: '2px solid #f59e0b' }}>
                <h4 style={{ fontSize: '0.9rem' }}>{product.name}</h4>
                <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>{Number(product.sale_price).toFixed(0)} ₽</p>
              </div>
            ))}
          </div>

          <h2 style={{ marginBottom: '1rem' }}>Услуги недели (4)</h2>
          <div className="grid grid--3" style={{ gap: '1rem' }}>
            {weeklyServices.map(service => (
              <div key={service.service_id} className="card" style={{ padding: '1rem', border: '2px solid #f59e0b' }}>
                <h4 style={{ fontSize: '0.9rem' }}>{service.name}</h4>
                <p style={{ fontSize: '0.8rem', color: '#6b7280' }}>от {Number(service.price).toFixed(0)} ₽</p>
                <Link to={`/services/book/${service.service_id}`} className="btn btn--primary btn--sm" style={{ marginTop: '0.5rem', display: 'block', textAlign: 'center' }}>
                  Забронировать
                </Link>
              </div>
            ))}
          </div>

          <div className="card" style={{ marginTop: '1.5rem', padding: '1rem' }}>
            <h3 style={{ marginBottom: '0.75rem' }}>Выбор товаров недели (до 6)</h3>
            
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
              <input 
                type="text" 
                className="form__input" 
                placeholder="Поиск по названию..." 
                value={productSearch}
                onChange={(e) => setProductSearch(e.target.value)}
                style={{ flex: 1 }}
              />
              <select className="form__input" value={productSort} onChange={(e) => setProductSort(e.target.value)} style={{ width: '200px' }}>
                <option value="">По умолчанию</option>
                <option value="sales">По популярности (покупки)</option>
              </select>
            </div>

            <div className="grid grid--3" style={{ gap: '0.5rem', maxHeight: '300px', overflowY: 'auto' }}>
              {(() => {
                let filtered = productsWithSales
                if (productSearch) {
                  filtered = filtered.filter(p => p.name?.toLowerCase().includes(productSearch.toLowerCase()))
                }
                if (productSort === 'sales') {
                  filtered = [...filtered].sort((a, b) => (b.sales_count || 0) - (a.sales_count || 0))
                }
                return filtered.slice(0, 60).map(product => (
                  <label key={product.product_id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                    <input
                      type="checkbox"
                      checked={selectedWeeklyProducts.includes(product.product_id)}
                      onChange={() => setSelectedWeeklyProducts(prev => {
                        if (prev.includes(product.product_id)) return prev.filter(id => id !== product.product_id)
                        if (prev.length >= 6) return prev
                        return [...prev, product.product_id]
                      })}
                    />
                    {product.name}
                    {product.sales_count > 0 && (
                      <span style={{ fontSize: '0.75rem', color: '#10b981', marginLeft: 'auto' }}>
                        ({product.sales_count} покупок)
                      </span>
                    )}
                  </label>
                ))
              })()}
            </div>
            <h3 style={{ margin: '1rem 0 0.75rem' }}>Выбор услуг недели (до 4)</h3>
            <div className="grid grid--2" style={{ gap: '0.5rem' }}>
              {services.map(service => (
                <label key={service.service_id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem' }}>
                  <input
                    type="checkbox"
                    checked={selectedWeeklyServices.includes(service.service_id)}
                    onChange={() => setSelectedWeeklyServices(prev => {
                      if (prev.includes(service.service_id)) return prev.filter(id => id !== service.service_id)
                      if (prev.length >= 4) return prev
                      return [...prev, service.service_id]
                    })}
                  />
                  {service.name}
                </label>
              ))}
            </div>
            <button className="btn btn--primary" style={{ marginTop: '1rem' }} onClick={saveWeeklySelections}>
              <Save size={16} /> Сохранить товары/услуги недели
            </button>
          </div>
        </div>
      )}

      {/* Notifications Tab */}
      {activeTab === 'notifications' && (
        <div>
          <h2 style={{ marginBottom: '1rem' }}>Отправить уведомление</h2>
          <div className="card" style={{ padding: '1.5rem', maxWidth: '600px' }}>
            <div className="form__group">
              <label className="form__label">Тип уведомления</label>
              <select className="form__input" value={notificationForm.type} onChange={e => setNotificationForm(p => ({ ...p, type: e.target.value }))}>
                <option value="promotion">Акция/Скидка</option>
                <option value="new_product">Новый товар</option>
                <option value="order_status">Статус заказа</option>
              </select>
            </div>
            <div className="form__group" style={{ marginTop: '1rem' }}>
              <label className="form__label">Заголовок *</label>
              <input className="form__input" value={notificationForm.title} onChange={e => setNotificationForm(p => ({ ...p, title: e.target.value }))} placeholder="Например: Скидка 20% на корма!" />
            </div>
            <div className="form__group" style={{ marginTop: '1rem' }}>
              <label className="form__label">Текст уведомления *</label>
              <textarea className="form__input" rows={4} value={notificationForm.body} onChange={e => setNotificationForm(p => ({ ...p, body: e.target.value }))} placeholder="Описание акции или нового товара..." />
            </div>
            <button className="btn btn--primary" style={{ marginTop: '1rem' }} onClick={handleSendNotification}>
              <Tag size={16} /> {selectedRecipients.length > 0 ? `Отправить выбранным (${selectedRecipients.length})` : 'Отправить всем пользователям'}
            </button>
            <div style={{ marginTop: '1rem' }}>
              <label className="form__label">Выборочные получатели (необязательно)</label>
              <div style={{ maxHeight: '180px', overflowY: 'auto', border: '1px solid var(--border)', borderRadius: '8px', padding: '0.5rem' }}>
                {recipientUsers.map(u => (
                  <label key={u.user_id} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem', fontSize: '0.9rem' }}>
                    <input type="checkbox" checked={selectedRecipients.includes(u.user_id)} onChange={() => toggleRecipient(u.user_id)} />
                    {u.last_name} {u.first_name} ({u.email})
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Statistics Tab */}
      {activeTab === 'statistics' && (
        <div>
          <h2 style={{ marginBottom: '1.5rem' }}>Статистика продаж</h2>
          
          <div className="grid grid--4" style={{ gap: '1rem', marginBottom: '2rem' }}>
            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <TrendingUp size={28} style={{ color: '#10b981', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#10b981' }}>{Number(stats.totalRevenue).toFixed(0)} ₽</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>Общая выручка</div>
            </div>
            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <ShoppingCart size={28} style={{ color: '#6366f1', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#6366f1' }}>{stats.totalOrders || 0}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>Всего заказов</div>
            </div>
            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <Boxes size={28} style={{ color: '#0ea5e9', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#0ea5e9' }}>{stats.totalProductsCount || 0}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>{t('totalProductsInStock')}</div>
            </div>
            <div className="card" style={{ padding: '1.25rem', textAlign: 'center' }}>
              <Gift size={28} style={{ color: '#f59e0b', marginBottom: '0.5rem' }} />
              <div style={{ fontSize: '1.75rem', fontWeight: '800', color: '#f59e0b' }}>{stats.lowStockCount || 0}</div>
              <div style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>Мало на складе</div>
            </div>
          </div>

          <div className="card" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <Download size={20} /> Отчёты (PDF)
            </h3>
            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <button className="btn btn--primary" onClick={async () => {
                try {
                  const response = await api.get('/reports/sales-pdf', { responseType: 'blob' })
                  const url = window.URL.createObjectURL(new Blob([response.data]))
                  const link = document.createElement('a')
                  link.href = url
                  link.setAttribute('download', 'sales_report.pdf')
                  document.body.appendChild(link)
                  link.click()
                  link.remove()
                  window.URL.revokeObjectURL(url)
                } catch (error) {
                  toast.error('Ошибка скачивания отчёта')
                }
              }}>
                <FileText size={16} /> Продажи (PDF)
              </button>
              <button className="btn btn--primary" onClick={async () => {
                try {
                  const response = await api.get('/reports/expired', { responseType: 'blob' })
                  const url = window.URL.createObjectURL(new Blob([response.data]))
                  const link = document.createElement('a')
                  link.href = url
                  link.setAttribute('download', 'stock_report.pdf')
                  document.body.appendChild(link)
                  link.click()
                  link.remove()
                  window.URL.revokeObjectURL(url)
                } catch (error) {
                  toast.error('Ошибка скачивания отчёта')
                }
              }}>
                <Boxes size={16} /> {t('stockReportPdf')}
              </button>
            </div>
          </div>

          <div className="card" style={{ padding: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <ShoppingCart size={20} /> Чеки заказов (PDF)
            </h3>
            {orders.length > 0 ? (
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ borderBottom: '2px solid var(--border)' }}>
                      <th style={{ padding: '0.75rem', textAlign: 'left' }}>Заказ</th>
                      <th style={{ padding: '0.75rem', textAlign: 'left' }}>Дата</th>
                      <th style={{ padding: '0.75rem', textAlign: 'left' }}>Сумма</th>
                      <th style={{ padding: '0.75rem', textAlign: 'left' }}>Статус</th>
                      <th style={{ padding: '0.75rem', textAlign: 'right' }}>Чек PDF</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 30).map(order => (
                      <tr key={order.order_id} style={{ borderBottom: '1px solid var(--border)' }}>
                        <td style={{ padding: '0.75rem' }}>#{order.order_id}</td>
                        <td style={{ padding: '0.75rem' }}>{new Date(order.order_date).toLocaleDateString('ru-RU')}</td>
                        <td style={{ padding: '0.75rem', fontWeight: '600' }}>{Number(order.total_amount).toFixed(0)} ₽</td>
                        <td style={{ padding: '0.75rem' }}>
                          <span style={{ 
                            padding: '0.25rem 0.5rem', 
                            borderRadius: '4px', 
                            fontSize: '0.8rem',
                            background: order.status === 'completed' ? '#d1fae5' : order.status === 'processing' ? '#dbeafe' : '#fef3c7',
                            color: order.status === 'completed' ? '#065f46' : order.status === 'processing' ? '#1e40af' : '#92400e'
                          }}>
                            {order.status}
                          </span>
                        </td>
                        <td style={{ padding: '0.75rem', textAlign: 'right' }}>
                          {order.status === 'completed' && (
                            <button 
                              className="btn btn--outline btn--sm" 
                              onClick={() => downloadReceipt(order.order_id)}
                              style={{ padding: '0.25rem 0.5rem' }}
                            >
                              <FileText size={14} /> Скачать
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p style={{ color: 'var(--text-light)' }}>Заказов пока нет</p>
            )}
          </div>
        </div>
      )}

      {renderModal()}
    </div>
  )
}
