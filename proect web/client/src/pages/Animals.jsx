import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PawPrint, Shield } from 'lucide-react'
import api from '../api'
import { useLanguage } from '../context/LanguageContext'

export default function Animals() {
  const getMediaUrl = (url) => (url && url.startsWith('/uploads') ? `http://localhost:5000${url}` : url)

  const { t } = useLanguage()
  const [animals, setAnimals] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadAnimals()
  }, [])

  const loadAnimals = async () => {
    try {
      const res = await api.get('/animals')
      setAnimals(res.data.animals || [])
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="loading__spinner"></div>
      </div>
    )
  }

  return (
    <div className="section">
      <h1 className="section__title" style={{ marginBottom: '2rem' }}>{t('ourPets')}</h1>
      
      {animals.length === 0 ? (
        <div className="empty">
          <PawPrint size={64} />
          <h3 className="empty__title">{t('noOrders')}</h3>
          <p className="empty__text">{t('noOrdersText')}</p>
        </div>
      ) : (
        <div className="grid grid--4">
          {animals.map(animal => (
            <Link key={animal.animal_id} to={`/animals/${animal.animal_id}`} className="card animal-card">
              <div 
                className="card__image"
                style={{
                  background: 'linear-gradient(135deg, #10b981, #059669)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}
              >
                {animal.AnimalPhotos?.[0]?.photo_url ? (
                  <img 
                    src={getMediaUrl(animal.AnimalPhotos[0].photo_url)} 
                    alt={animal.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'inherit' }}
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'flex'
                    }}
                  />
                ) : null}
                <PawPrint size={64} color="white" opacity={0.5} style={{ display: animal.AnimalPhotos?.[0]?.photo_url ? 'none' : 'flex' }} />
              </div>
              <div className="card__content">
                <span className={`animal-card__status ${animal.status === 'reserved' ? 'animal-card__status--reserved' : ''}`}>
                  {animal.status === 'available' ? t('statusForSale') : animal.status === 'reserved' ? t('statusReserved') : t('statusSold')}
                </span>
                <h3 className="card__title">{animal.name}</h3>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  {animal.breed}
                </p>
                <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                  {t('age')}: {animal.age === 0 ? '< 1 мес.' : animal.age === 1 ? '1 год' : animal.age < 5 ? `${animal.age} года` : `${animal.age} лет`}
                </p>
                {animal.ZooPassport && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', marginBottom: '0.5rem' }}>
                    <Shield size={14} color="#10b981" />
                    <span style={{ fontSize: '0.75rem', color: '#10b981', fontWeight: '600' }}>{t('zooPassport')}</span>
                  </div>
                )}
                <div className="card__price">
                  <span className="card__price--current">{animal.price?.toLocaleString()} ₽</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
