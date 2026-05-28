import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Calendar, Clock, MapPin, Phone, User, CheckCircle, AlertCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'
import api from '../api'

const timeSlots = [
  { value: '09:00-12:00', label: '09:00 — 12:00' },
  { value: '13:00-16:00', label: '13:00 — 16:00' },
  { value: '17:00-19:00', label: '17:00 — 19:00' }
]

export default function ServiceBooking() {
  const { id } = useParams()
  const { user } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [service, setService] = useState(null)
  const [stores, setStores] = useState([])
  const [loading, setLoading] = useState(true)
  const [booking, setBooking] = useState({
    store_id: '',
    booking_date: '',
    time_slot: '',
    phone: '',
    notes: ''
  })
  const [bookedSlots, setBookedSlots] = useState([])
  const [checkingSlots, setCheckingSlots] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [success, setSuccess] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    loadData()
  }, [id, user])

  useEffect(() => {
    if (booking.store_id && booking.booking_date) {
      checkBookedSlots()
    }
  }, [booking.store_id, booking.booking_date])

  const loadData = async () => {
    try {
      const [serviceRes, storesRes] = await Promise.all([
        api.get(`/services/${id}`),
        api.get('/stores')
      ])
      setService(serviceRes.data.service)
      setStores(storesRes.data.stores || [])
      setBooking(prev => ({ ...prev, phone: user.phone || '' }))
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    } finally {
      setLoading(false)
    }
  }

  const checkBookedSlots = async () => {
    setCheckingSlots(true)
    try {
      const res = await api.get('/service-bookings/booked-slots', {
        params: {
          service_id: id,
          store_id: booking.store_id,
          date: booking.booking_date
        }
      })
      setBookedSlots(res.data.bookedSlots || [])
    } catch (error) {
      console.error('Ошибка проверки слотов:', error)
      setBookedSlots([])
    } finally {
      setCheckingSlots(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (!booking.store_id || !booking.booking_date || !booking.time_slot || !booking.phone) {
      setError(t('fillRequiredFields'))
      return
    }

    if (bookedSlots.includes(booking.time_slot)) {
      setError(t('slotAlreadyBooked'))
      return
    }

    setSubmitting(true)
    try {
      await api.post('/service-bookings/book', {
        service_id: parseInt(id),
        ...booking
      })
      setSuccess(true)
    } catch (error) {
      setError(error.response?.data?.error || t('bookingErrorRetry'))
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <div className="loading"><div className="loading__spinner"></div></div>
  if (!service) return <div className="section"><div className="empty"><h2>{t('serviceNotFound')}</h2></div></div>

  if (success) {
    return (
      <div className="section">
        <div style={{ maxWidth: '500px', margin: '0 auto', textAlign: 'center' }}>
          <div className="card" style={{ padding: '3rem' }}>
            <CheckCircle size={80} color="#10b981" style={{ marginBottom: '1.5rem' }} />
            <h1 style={{ fontSize: '1.5rem', fontWeight: '800', marginBottom: '1rem' }}>{t('serviceBookedSuccess')} ✅</h1>
            <p style={{ color: 'var(--text-light)', marginBottom: '2rem' }}>
              {t('weWillContact')}
            </p>
            <div className="card" style={{ padding: '1.5rem', background: 'var(--bg)', textAlign: 'left', marginBottom: '2rem' }}>
              <p><strong>{t('services')}:</strong> {service.name}</p>
              <p><strong>{t('store')}:</strong> {stores.find(s => s.store_id === parseInt(booking.store_id, 10))?.name}</p>
              <p><strong>{t('deliveryDate')}:</strong> {booking.booking_date}</p>
              <p><strong>{t('timeSlot')}:</strong> {booking.time_slot}</p>
              <p><strong>{t('price')}:</strong> {t('from')} {Number(service.price).toFixed(0)} ₽</p>
            </div>
            <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
              <button className="btn btn--primary" onClick={() => navigate('/')}>{t('home')}</button>
              <button className="btn btn--outline" onClick={() => { setSuccess(false); setBooking({ store_id: '', booking_date: '', time_slot: '', phone: '', notes: '' }); setBookedSlots([]) }}>{t('bookAgain')}</button>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)
  const minDate = tomorrow.toISOString().split('T')[0]

  return (
<div className="section">
        <div style={{ maxWidth: '700px', margin: '0 auto' }}>
          <h1 className="section__title" style={{ marginBottom: '0.5rem', color: 'var(--text)' }}>{service.name}</h1>
          <p style={{ color: 'var(--text-light)', marginBottom: '2rem' }}>{service.description}</p>

          <div className="card" style={{ padding: '2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem', padding: '1rem', background: 'var(--bg)', borderRadius: '12px' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-light)' }}>{t('price')}:</span>
              <span style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary)' }}>{t('from')} {Number(service.price).toFixed(0)} ₽</span>
            </div>

            {error && (
              <div style={{ padding: '1rem', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: '12px', marginBottom: '1.5rem', color: '#dc2626', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <AlertCircle size={20} />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div className="form__group" style={{ marginBottom: '1.5rem' }}>
              <label className="form__label" style={{ color: 'var(--text)' }}><MapPin size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />{t('store')} *</label>
              <select className="form__input" value={booking.store_id} onChange={e => setBooking(p => ({ ...p, store_id: e.target.value }))} required>
                <option value="">{t('selectStore')}</option>
                {stores.map(s => <option key={s.store_id} value={s.store_id}>{s.name} — {s.address}</option>)}
              </select>
            </div>

            <div className="form__group" style={{ marginBottom: '1.5rem' }}>
              <label className="form__label" style={{ color: 'var(--text)' }}><Calendar size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />{t('deliveryDate')} *</label>
              <input type="date" className="form__input" value={booking.booking_date} min={minDate} onChange={e => setBooking(p => ({ ...p, booking_date: e.target.value }))} required />
            </div>

            <div className="form__group" style={{ marginBottom: '1.5rem' }}>
              <label className="form__label" style={{ color: 'var(--text)' }}><Clock size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />{t('timeSlot')} *</label>
              {checkingSlots ? (
                <p style={{ color: 'var(--text-light)', fontSize: '0.9rem' }}>{t('loading')}</p>
              ) : (
                <div className="grid grid--3" style={{ gap: '0.75rem' }}>
                  {timeSlots.map(slot => {
                    const isBooked = bookedSlots.includes(slot.value)
                    return (
                      <label
                        key={slot.value}
                        style={{
                          padding: '1rem',
                          border: `2px solid ${booking.time_slot === slot.value ? '#6366f1' : isBooked ? '#ef4444' : 'var(--border)'}`,
                          borderRadius: '12px',
                          cursor: isBooked ? 'not-allowed' : 'pointer',
                  background: isBooked ? '#fef2f2' : booking.time_slot === slot.value ? 'var(--primary)' : 'var(--card-bg)',
                          opacity: isBooked ? 0.6 : 1,
                          textAlign: 'center',
                          transition: 'all 0.2s',
                          color: 'var(--text)'
                        }}
                      >
                        <input
                          type="radio"
                          name="time_slot"
                          value={slot.value}
                          checked={booking.time_slot === slot.value}
                          onChange={e => setBooking(p => ({ ...p, time_slot: e.target.value }))}
                          disabled={isBooked}
                          style={{ display: 'none' }}
                        />
                        <div style={{ fontWeight: '600', fontSize: '0.95rem', color: isBooked ? '#ef4444' : booking.time_slot === slot.value ? '#ffffff' : 'var(--text)' }}>{slot.label}</div>
                        {isBooked && <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: '0.25rem' }}>{t('reserved')}</div>}
                      </label>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="form__group" style={{ marginBottom: '1.5rem' }}>
              <label className="form__label" style={{ color: 'var(--text)' }}><Phone size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />{t('phone')} *</label>
              <input type="tel" className="form__input" value={booking.phone} onChange={e => setBooking(p => ({ ...p, phone: e.target.value }))} placeholder="+7 (___) ___-__-__" required />
            </div>

            <div className="form__group" style={{ marginBottom: '2rem' }}>
              <label className="form__label" style={{ color: 'var(--text)' }}><User size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />{t('comment')}</label>
              <textarea className="form__input" rows={3} value={booking.notes} onChange={e => setBooking(p => ({ ...p, notes: e.target.value }))} placeholder={t('additionalInfo')} />
            </div>

<button type="submit" className="btn btn--primary btn--lg" style={{ width: '100%' }} disabled={submitting}>
              {submitting ? t('processing') : t('bookService')}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
