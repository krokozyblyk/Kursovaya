import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { PawPrint, MapPin, Clock, Shield } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import api from '../api'

export default function AnimalDetail() {
  const { id } = useParams()
  const { user } = useAuth()
  const { t } = useLanguage()
  const { success, error: showError } = useToast()
  const [animal, setAnimal] = useState(null)
  const [loading, setLoading] = useState(true)
  const [reserving, setReserving] = useState(false)

  useEffect(() => {
    loadAnimal()
  }, [id])

  const loadAnimal = async () => {
    try {
      const res = await api.get(`/animals/${id}`)
      setAnimal(res.data.animal)
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleReserve = async () => {
    if (!user) {
      window.location.href = '/login'
      return
    }
    setReserving(true)
    try {
      const res = await api.post(`/animals/${id}/reserve`)
      if (res.data.message) {
        success(res.data.message)
      } else {
        success(t('reserveAnimal'))
      }
      loadAnimal()
    } catch (error) {
      showError(error.response?.data?.error || t('error'))
    } finally {
      setReserving(false)
    }
  }

  const handleCancelReserve = async () => {
    if (!user) {
      window.location.href = '/login'
      return
    }
    if (!confirm('Отменить бронь животного?')) return
    setReserving(true)
    try {
      console.log('Cancelling reserve for animal:', id, 'user:', user.user_id)
      const res = await api.delete(`/animals/${id}/reserve`)
      console.log('Cancel response:', res.data)
      if (res.data.message) {
        success(res.data.message)
      }
      loadAnimal()
    } catch (error) {
      console.error('Cancel error:', error)
      showError(error.response?.data?.error || 'Ошибка отмены')
    } finally {
      setReserving(false)
    }
  }

  if (loading) {
    return <div className="loading"><div className="loading__spinner"></div></div>
  }

  if (!animal) {
    return <div className="section"><div className="empty"><h2>{t('animals')} {t('error')}</h2></div></div>
  }

  const imageUrl = animal.AnimalPhotos?.[0]?.photo_url
    || `https://source.unsplash.com/800x600/?${encodeURIComponent(`${animal.breed},pet`)}`
  const normalizedImageUrl = imageUrl?.startsWith('/uploads') ? `http://localhost:5000${imageUrl}` : imageUrl

  let vaccines = []
  let parasites = []
  try {
    vaccines = animal.ZooPassport?.vaccines ? JSON.parse(animal.ZooPassport.vaccines) : []
    parasites = animal.ZooPassport?.parasites_treatments ? JSON.parse(animal.ZooPassport.parasites_treatments) : []
  } catch (e) {}

  const ageText = animal.age === 0 ? '< 1 мес.' : animal.age === 1 ? '1 год' : animal.age < 5 ? `${animal.age} года` : `${animal.age} лет`
  const animalStatusLabel = animal.status === 'available'
    ? t('statusForSale')
    : animal.status === 'reserved'
      ? t('statusReserved')
      : t('statusSold')

  return (
    <div className="section">
      <div className="card" style={{ padding: '2rem', maxWidth: '900px', margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2rem' }}>
          {/* Фото */}
          <div>
            <img 
              src={normalizedImageUrl} 
              alt={animal.name}
              style={{ width: '100%', height: '400px', objectFit: 'cover', borderRadius: '12px' }}
              onError={(e) => { e.target.src = 'https://placehold.co/600x400/10b981/ffffff?text=' + encodeURIComponent(animal.name) }}
            />
          </div>

          {/* Информация */}
          <div>
            <span style={{ 
              display: 'inline-block',
              padding: '0.25rem 0.75rem', 
              borderRadius: '20px', 
              fontSize: '0.8rem', 
              fontWeight: '700',
              background: animal.status === 'available' ? '#d1fae5' : animal.status === 'reserved' ? '#fef3c7' : '#e5e7eb',
              color: animal.status === 'available' ? '#059669' : animal.status === 'reserved' ? '#d97706' : '#6b7280',
              marginBottom: '1rem'
            }}>
              {animalStatusLabel}
            </span>

            <h1 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.5rem' }}>
              {animal.name}
            </h1>

            <p style={{ fontSize: '1.1rem', color: 'var(--text-light)', marginBottom: '1rem' }}>
              {animal.breed}
            </p>

            <div style={{ marginBottom: '1.5rem' }}>
              <span style={{ fontSize: '2.5rem', fontWeight: '800', color: 'var(--text)' }}>
                {animal.price?.toLocaleString()} ₽
              </span>
            </div>

            <p style={{ color: 'var(--text-light)', marginBottom: '1.5rem', lineHeight: '1.6' }}>
              {animal.description}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{ background: 'var(--bg)', padding: '1rem', borderRadius: '12px' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginBottom: '0.25rem' }}>{t('age')}</p>
                <p style={{ fontWeight: '700', color: 'var(--text)' }}>{ageText}</p>
              </div>
              <div style={{ background: 'var(--bg)', padding: '1rem', borderRadius: '12px' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-light)', marginBottom: '0.25rem' }}>{t('store')}</p>
                <p style={{ fontWeight: '700', color: 'var(--text)' }}>{animal.Store?.name || '-'}</p>
              </div>
            </div>

            {/* Зоопаспорт */}
            {animal.ZooPassport && (
              <div style={{ background: 'linear-gradient(135deg, #dbeafe, #bfdbfe)', padding: '1.5rem', borderRadius: '12px', marginBottom: '1.5rem' }}>
                <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '1rem', color: '#1e40af' }}>
                  <Shield size={20} />
                  {t('zooPassport')}
                </h3>
                <p style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#1e40af' }}>
                  <strong>{t('passportNumberLabel')}:</strong> {animal.ZooPassport.passport_number}
                </p>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginBottom: '1rem' }}>
                  {animal.ZooPassport.species && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('speciesLabel')}:</strong> {animal.ZooPassport.species}</p>
                  )}
                  {animal.ZooPassport.breed && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('breedLabel')}:</strong> {animal.ZooPassport.breed}</p>
                  )}
                  {animal.ZooPassport.color && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('colorLabel')}:</strong> {animal.ZooPassport.color}</p>
                  )}
                  {animal.ZooPassport.gender && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('genderLabel')}:</strong> {animal.ZooPassport.gender === 'male' ? t('maleLabel') : animal.ZooPassport.gender === 'female' ? t('femaleLabel') : animal.ZooPassport.gender}</p>
                  )}
                  {animal.ZooPassport.birth_date && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('birthDateLabel')}:</strong> {animal.ZooPassport.birth_date}</p>
                  )}
                  {animal.ZooPassport.weight != null && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('weightLabel')}:</strong> {animal.ZooPassport.weight} кг</p>
                  )}
                  {animal.ZooPassport.sterilized != null && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('sterilizedLabel')}:</strong> {animal.ZooPassport.sterilized ? t('yesLabel') : t('noLabel')}</p>
                  )}
                  {animal.ZooPassport.blood_type && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('bloodTypeLabel')}:</strong> {animal.ZooPassport.blood_type}</p>
                  )}
                  {animal.ZooPassport.microchip_number && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('microchipNumberLabel')}:</strong> {animal.ZooPassport.microchip_number}</p>
                  )}
                  {animal.ZooPassport.microchip_date && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('microchipDateLabel')}:</strong> {animal.ZooPassport.microchip_date}</p>
                  )}
                  {animal.ZooPassport.allergies && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('allergiesLabel')}:</strong> {animal.ZooPassport.allergies}</p>
                  )}
                  {animal.ZooPassport.chronic_conditions && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('chronicConditionsLabel')}:</strong> {animal.ZooPassport.chronic_conditions}</p>
                  )}
                  {animal.ZooPassport.registration_date && (
                    <p style={{ fontSize: '0.85rem', color: '#1e40af' }}><strong>{t('registrationDateLabel')}:</strong> {animal.ZooPassport.registration_date}</p>
                  )}
                </div>

                {(animal.ZooPassport.owner_full_name || animal.ZooPassport.owner_phone || animal.ZooPassport.owner_address) && (
                  <div style={{ marginBottom: '1rem', padding: '0.75rem', background: 'rgba(30,64,175,0.08)', borderRadius: '8px' }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#1e40af' }}>{t('ownerInfoLabel')}:</h4>
                    {animal.ZooPassport.owner_full_name && (
                      <p style={{ fontSize: '0.85rem', color: '#1e40af', margin: '0.15rem 0' }}><strong>{t('ownerNameLabel')}:</strong> {animal.ZooPassport.owner_full_name}</p>
                    )}
                    {animal.ZooPassport.owner_phone && (
                      <p style={{ fontSize: '0.85rem', color: '#1e40af', margin: '0.15rem 0' }}><strong>{t('ownerPhoneLabel')}:</strong> {animal.ZooPassport.owner_phone}</p>
                    )}
                    {animal.ZooPassport.owner_address && (
                      <p style={{ fontSize: '0.85rem', color: '#1e40af', margin: '0.15rem 0' }}><strong>{t('ownerAddressLabel')}:</strong> {animal.ZooPassport.owner_address}</p>
                    )}
                  </div>
                )}

                {(animal.ZooPassport.vet_clinic || animal.ZooPassport.vet_doctor) && (
                  <div style={{ marginBottom: '1rem', padding: '0.75rem', background: 'rgba(30,64,175,0.08)', borderRadius: '8px' }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#1e40af' }}>{t('vetInfoLabel')}:</h4>
                    {animal.ZooPassport.vet_clinic && (
                      <p style={{ fontSize: '0.85rem', color: '#1e40af', margin: '0.15rem 0' }}><strong>{t('vetClinicLabel')}:</strong> {animal.ZooPassport.vet_clinic}</p>
                    )}
                    {animal.ZooPassport.vet_doctor && (
                      <p style={{ fontSize: '0.85rem', color: '#1e40af', margin: '0.15rem 0' }}><strong>{t('vetDoctorLabel')}:</strong> {animal.ZooPassport.vet_doctor}</p>
                    )}
                    {animal.ZooPassport.vet_phone && (
                      <p style={{ fontSize: '0.85rem', color: '#1e40af', margin: '0.15rem 0' }}><strong>{t('vetPhoneLabel')}:</strong> {animal.ZooPassport.vet_phone}</p>
                    )}
                    {animal.ZooPassport.last_vet_visit && (
                      <p style={{ fontSize: '0.85rem', color: '#1e40af', margin: '0.15rem 0' }}><strong>{t('lastVetVisitLabel')}:</strong> {animal.ZooPassport.last_vet_visit}</p>
                    )}
                    {animal.ZooPassport.next_vet_visit && (
                      <p style={{ fontSize: '0.85rem', color: '#1e40af', margin: '0.15rem 0' }}><strong>{t('nextVetVisitLabel')}:</strong> {animal.ZooPassport.next_vet_visit}</p>
                    )}
                  </div>
                )}

                {vaccines.length > 0 && (
                  <div>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#1e40af' }}>{t('vaccinesLabel')}:</h4>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      {vaccines.map((vaccine, idx) => (
                        <li key={idx} style={{ fontSize: '0.85rem', padding: '0.25rem 0', borderBottom: '1px solid rgba(30,64,175,0.1)', color: '#1e40af' }}>
                          ✓ {vaccine}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {parasites.length > 0 && (
                  <div style={{ marginTop: '1rem' }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#1e40af' }}>{t('parasitesLabel')}:</h4>
                    <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                      {parasites.map((treatment, idx) => (
                        <li key={idx} style={{ fontSize: '0.85rem', padding: '0.25rem 0', borderBottom: '1px solid rgba(30,64,175,0.1)', color: '#1e40af' }}>
                          ✦ {treatment}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {animal.ZooPassport.notes && (
                  <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(30,64,175,0.08)', borderRadius: '8px' }}>
                    <h4 style={{ fontSize: '0.9rem', marginBottom: '0.5rem', color: '#1e40af' }}>{t('notesLabel')}:</h4>
                    <p style={{ fontSize: '0.85rem', color: '#1e40af', margin: 0 }}>{animal.ZooPassport.notes}</p>
                  </div>
                )}
              </div>
            )}

            {animal.status === 'available' ? (
              <button className="btn btn--primary btn--lg" style={{ width: '100%' }} onClick={handleReserve} disabled={reserving}>
                {reserving ? t('processing') : t('reserveAnimal')}
              </button>
            ) : animal.status === 'reserved' ? (
              <div style={{ textAlign: 'center', padding: '1rem', background: '#fef3c7', borderRadius: '12px' }}>
                <p style={{ fontWeight: '600', color: '#d97706' }}>🔒 {t('reserved')}</p>
                <p style={{ fontSize: '0.85rem', color: '#92400e', marginBottom: '0.75rem' }}>Вы можете приходить завтра для осмотра и забора питомца</p>
                {user && (
                  <button className="btn btn--outline" style={{ borderColor: '#ef4444', color: '#ef4444' }} onClick={handleCancelReserve} disabled={reserving}>
                    {reserving ? 'Отмена...' : 'Отменить бронь'}
                  </button>
                )}
              </div>
            ) : (
              <div style={{ textAlign: 'center', padding: '1rem', background: '#e5e7eb', borderRadius: '12px' }}>
                <p style={{ fontWeight: '600', color: '#6b7280' }}>{t('soldOut')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
