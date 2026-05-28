import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { Scissors, Calendar, MapPin, Check } from 'lucide-react'
import api from '../api'
import { useLanguage } from '../context/LanguageContext'

export default function Services() {
  const getMediaUrl = (url) => (url && url.startsWith('/uploads') ? `http://localhost:5000${url}` : url)
  const getServiceFallback = (name = '') => {
    const normalized = name.toLowerCase()
    if (normalized.includes('грум')) return 'https://images.pexels.com/photos/6816856/pexels-photo-6816856.jpeg?w=900'
    if (normalized.includes('дресс')) return 'https://images.pexels.com/photos/8434728/pexels-photo-8434728.jpeg?w=900'
    if (normalized.includes('вет')) return 'https://images.pexels.com/photos/6235233/pexels-photo-6235233.jpeg?w=900'
    if (normalized.includes('передерж')) return 'https://images.pexels.com/photos/6568956/pexels-photo-6568956.jpeg?w=900'
    return 'https://images.pexels.com/photos/5731866/pexels-photo-5731866.jpeg?w=900'
  }

  const { t } = useLanguage()
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadServices()
  }, [])

  const loadServices = async () => {
    try {
      const res = await api.get('/services')
      setServices(res.data.services || [])
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return <div className="loading"><div className="loading__spinner"></div></div>
  }

  return (
    <div className="section">
      <h1 className="section__title" style={{ marginBottom: '2rem' }}>{t('services')}</h1>
      <p style={{ color: 'var(--text-light)', marginBottom: '2rem' }}>
        {t('servicesIntro')}
      </p>

      {services.length === 0 ? (
        <div className="empty">
          <Scissors size={64} />
          <h3 className="empty__title">{t('servicesComingSoon')}</h3>
          <p className="empty__text">{t('servicesPreparing')}</p>
        </div>
      ) : (
        <div className="grid grid--3">
          {services.map(service => (
            <div key={service.service_id} className="card">
              <div className="card__image" style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}>
                {service.photo_url ? (
                  <img
                    src={getMediaUrl(service.photo_url)}
                    alt={service.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      e.currentTarget.src = getServiceFallback(service.name)
                    }}
                  />
                ) : (
                  <img src={getServiceFallback(service.name)} alt={service.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                )}
                <Scissors size={48} color="white" style={{ display: service.photo_url ? 'none' : 'block' }} />
              </div>
              <div className="card__content">
                <h3 className="card__title">{service.name}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-light)', marginBottom: '1rem' }}>
                  {service.description}
                </p>
                <div className="card__price">
                  <span className="card__price--current">{t('from')} {Number(service.price).toFixed(0)} ₽</span>
                </div>
                <Link 
                  to={`/services/book/${service.service_id}`}
                  className="btn btn--primary"
                  style={{ width: '100%', marginTop: '1rem' }}
                >
                  <Calendar size={16} style={{ marginRight: '0.5rem' }} />
                  {t('bookService')}
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: '3rem', padding: '2rem', background: 'var(--bg)', borderRadius: '16px' }}>
        <h2 style={{ marginBottom: '1rem', color: 'var(--text)' }}>{t('howItWorks')}</h2>
        <div className="grid grid--3" style={{ gap: '2rem' }}>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'white' }}>1</span>
            </div>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text)' }}>{t('chooseService')}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
              {t('findServiceInCatalog')}
            </p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'white' }}>2</span>
            </div>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text)' }}>{t('chooseStore')}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
              {t('chooseStoreAndTime')}
            </p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1rem' }}>
              <span style={{ fontSize: '1.5rem', fontWeight: '800', color: 'white' }}>3</span>
            </div>
            <h3 style={{ fontSize: '1rem', fontWeight: '600', marginBottom: '0.5rem', color: 'var(--text)' }}>{t('confirmBookingStep')}</h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-light)' }}>
              {t('weWillContact')}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}