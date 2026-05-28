import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Calendar } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import ProfileSidebar from '../components/ProfileSidebar'
import api from '../api'

export default function Reservations() {
  const { user, logout } = useAuth()
  const { t } = useLanguage()
  const { success, error: showError } = useToast()
  const navigate = useNavigate()
  const [animalReservations, setAnimalReservations] = useState([])
  const [serviceBookings, setServiceBookings] = useState([])
  const [loading, setLoading] = useState(true)
  const [cancelling, setCancelling] = useState(null)

  useEffect(() => {
    if (!user) {
      navigate('/login')
      return
    }
    loadData()
  }, [user])

  const loadData = async () => {
    try {
      const [animalsRes, bookingsRes] = await Promise.all([
        api.get('/animals'),
        api.get('/service-bookings')
      ])
      
      const myReservations = (animalsRes.data.animals || []).filter(a => a.status === 'reserved' && a.reservedByUser?.user_id === user.user_id)
      setAnimalReservations(myReservations)
      const activeServiceBookings = (bookingsRes.data.bookings || []).filter(b => b.status !== 'cancelled')
      setServiceBookings(activeServiceBookings)
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCancelAnimalReserve = async (animalId) => {
    if (!confirm(t('cancelAnimalReserveConfirm'))) return
    setCancelling(animalId)
    try {
      await api.delete(`/animals/${animalId}/reserve`)
      success(t('reservationCancelled'))
      loadData()
    } catch (error) {
      showError(error.response?.data?.error || t('error'))
    } finally {
      setCancelling(null)
    }
  }

  const handleCancelServiceBooking = async (bookingId) => {
    if (!confirm(t('cancelServiceBookingConfirm'))) return
    setCancelling(bookingId)
    try {
      await api.delete(`/service-bookings/${bookingId}`)
      success(t('serviceReservationCancelled'))
      loadData()
    } catch (error) {
      showError(error.response?.data?.error || t('error'))
    } finally {
      setCancelling(null)
    }
  }

  if (!user) return <div className="loading"><div className="loading__spinner"></div></div>

  if (loading) {
    return <div className="loading"><div className="loading__spinner"></div></div>
  }

  return (
    <div className="section">
      <div className="profile">
        <ProfileSidebar user={user} logout={logout} />

        <div className="profile__content">
          <h2 className="profile__content-title">{t('reservationsTitle')}</h2>

          {animalReservations.length === 0 && serviceBookings.length === 0 ? (
            <div className="empty">
              <Calendar size={64} />
              <h3 className="empty__title">{t('noActiveBookings')}</h3>
              <p className="empty__text">{t('noActiveBookingsText')}</p>
              <Link to="/animals" className="btn btn--primary" style={{ marginTop: '1rem' }}>{t('choosePet')}</Link>
            </div>
          ) : (
            <div>
              {animalReservations.length > 0 && (
                <div style={{ marginBottom: '2rem' }}>
                  <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>{t('bookedPets')}</h3>
                  <div className="grid" style={{ gap: '1rem' }}>
                    {animalReservations.map(animal => (
                      <div key={animal.animal_id} className="card" style={{ padding: '1rem', border: '2px solid #f59e0b' }}>
                        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                          <div style={{ width: '80px', height: '80px', borderRadius: '8px', overflow: 'hidden', flexShrink: 0 }}>
                            {animal.AnimalPhotos?.[0]?.photo_url ? (
                              <img src={animal.AnimalPhotos[0].photo_url} alt={animal.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                            ) : (
                              <div style={{ width: '100%', height: '100%', background: '#10b981', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <span style={{ fontSize: '2rem' }}>🐾</span>
                              </div>
                            )}
                          </div>
                          <div style={{ flex: 1 }}>
                            <h4 style={{ marginBottom: '0.25rem' }}>{animal.name}</h4>
                            <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.25rem' }}>{animal.breed}</p>
                            <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#f59e0b' }}>{animal.price?.toLocaleString()} ₽</p>
                          </div>
                          <button 
                            className="btn btn--outline" 
                            style={{ borderColor: '#ef4444', color: '#ef4444' }}
                            onClick={() => handleCancelAnimalReserve(animal.animal_id)}
                            disabled={cancelling === animal.animal_id}
                          >
                            {cancelling === animal.animal_id ? t('canceling') : t('cancel')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {serviceBookings.length > 0 && (
                <div>
                  <h3 style={{ marginBottom: '1rem', fontSize: '1.1rem' }}>{t('bookedServices')}</h3>
                  <div className="grid" style={{ gap: '1rem' }}>
                    {serviceBookings.map(booking => (
                      <div key={booking.booking_id} className="card" style={{ padding: '1rem', border: '2px solid #f59e0b' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start' }}>
                          <div>
                            <h4 style={{ marginBottom: '0.25rem' }}>{booking.Service?.name}</h4>
                            <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                              📍 {booking.Store?.name}
                            </p>
                            <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.25rem' }}>
                              📅 {booking.booking_date} {t('atTime')} {booking.time_slot}
                            </p>
                            <p style={{ fontSize: '0.85rem', fontWeight: '600', color: '#f59e0b' }}>
                              {t('from')} {booking.Service?.price?.toLocaleString()} ₽
                            </p>
                          </div>
                          <button 
                            className="btn btn--outline" 
                            style={{ borderColor: '#ef4444', color: '#ef4444' }}
                            onClick={() => handleCancelServiceBooking(booking.booking_id)}
                            disabled={cancelling === booking.booking_id}
                          >
                            {cancelling === booking.booking_id ? t('canceling') : t('cancel')}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
