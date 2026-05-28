import React, { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PawPrint, Star, ArrowRight, Percent } from 'lucide-react'
import ProductCard from '../components/ProductCard'
import api from '../api'
import { useLanguage } from '../context/LanguageContext'

const bannerData = (t) => [
  {
    title: t('banner1Title'),
    text: t('banner1Text'),
    image: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=600&q=80',
    color: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
  },
  {
    title: t('banner2Title'),
    text: t('banner2Text'),
    image: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=600&q=80',
    color: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)'
  },
  {
    title: t('banner3Title'),
    text: t('banner3Text'),
    image: 'https://images.unsplash.com/photo-1601758228041-f3b2cbaef83b?w=600&q=80',
    color: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)'
  }
]

const getArticles = (t) => [
  {
    id: 1,
    title: t('article1Title'),
    excerpt: t('article1Excerpt'),
    cover: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80',
  },
  {
    id: 2,
    title: t('article2Title'),
    excerpt: t('article2Excerpt'),
    cover: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400&q=80',
  },
  {
    id: 3,
    title: t('article3Title'),
    excerpt: t('article3Excerpt'),
    cover: 'https://images.unsplash.com/photo-1583511655857-d19b40a7a54e?w=400&q=80',
  },
  {
    id: 4,
    title: t('article4Title'),
    excerpt: t('article4Excerpt'),
    cover: 'https://images.unsplash.com/photo-1560807707-8e25a5f3a269?w=400&q=80',
  },
  {
    id: 5,
    title: t('article5Title'),
    excerpt: t('article5Excerpt'),
    cover: 'https://images.unsplash.com/photo-1574158622682-e40e69881006?w=400&q=80',
  },
  {
    id: 6,
    title: t('article6Title'),
    excerpt: t('article6Excerpt'),
    cover: 'https://images.unsplash.com/photo-1587300003388-59208cc962cb?w=400&q=80',
  },
  {
    id: 7,
    title: t('article7Title'),
    excerpt: t('article7Excerpt'),
    cover: 'https://images.unsplash.com/photo-1548199973-03cce0fe610f?w=400&q=80',
  },
  {
    id: 8,
    title: t('article8Title'),
    excerpt: t('article8Excerpt'),
    cover: 'https://images.unsplash.com/photo-1583337130417-3346a1be7dee?w=400&q=80',
  },
  {
    id: 9,
    title: t('article9Title'),
    excerpt: t('article9Excerpt'),
    cover: 'https://images.unsplash.com/photo-1592194996308-7b43878e84a6?w=400&q=80',
  },
  {
    id: 10,
    title: t('article10Title'),
    excerpt: t('article10Excerpt'),
    cover: 'https://images.unsplash.com/photo-1573865526739-10659fec78a5?w=400&q=80',
  },
  {
    id: 11,
    title: t('article11Title'),
    excerpt: t('article11Excerpt'),
    cover: 'https://images.unsplash.com/photo-1601758228041-f3b2cbaef83b?w=400&q=80',
  },
  {
    id: 12,
    title: t('article12Title'),
    excerpt: t('article12Excerpt'),
    cover: 'https://images.unsplash.com/photo-1518791841217-8f162f1e00bb?w=400&q=80',
  },
  {
    id: 13,
    title: t('article13Title'),
    excerpt: t('article13Excerpt'),
    cover: 'https://images.unsplash.com/photo-1601758124510-52d02ddb7cbd?w=400&q=80',
  },
  {
    id: 14,
    title: t('article14Title'),
    excerpt: t('article14Excerpt'),
    cover: 'https://images.unsplash.com/photo-1588943211346-0908a1fb0b01?w=400&q=80',
  },
  {
    id: 15,
    title: t('article15Title'),
    excerpt: t('article15Excerpt'),
    cover: 'https://images.unsplash.com/photo-1558929996-da64ba858215?w=400&q=80',
  },
  {
    id: 16,
    title: t('article16Title'),
    excerpt: t('article16Excerpt'),
    cover: 'https://images.unsplash.com/photo-1544568100-847a948585b9?w=400&q=80',
  },
  {
    id: 17,
    title: t('article17Title'),
    excerpt: t('article17Excerpt'),
    cover: 'https://images.unsplash.com/photo-1605231963802-fb0a2e5ccd55?w=400&q=80',
  },
  {
    id: 18,
    title: t('article18Title'),
    excerpt: t('article18Excerpt'),
    cover: 'https://images.unsplash.com/photo-1526336024174-e58f5cdd8e13?w=400&q=80',
  }
]

export default function Home() {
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
  const bannerDataLocal = bannerData(t)
  const articlesLocal = getArticles(t)
  const articles = articlesLocal
  const [weeklyProducts, setWeeklyProducts] = useState([])
  const [weeklyServices, setWeeklyServices] = useState([])
  const [promotions, setPromotions] = useState([])
  const [activePromotions, setActivePromotions] = useState([])
  const [animals, setAnimals] = useState([])
  const [currentBanner, setCurrentBanner] = useState(0)

  useEffect(() => {
    loadData()
  }, [])

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentBanner(prev => (prev + 1) % bannerDataLocal.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [])

  const loadData = async () => {
    try {
      const [productsRes, servicesRes, promosRes, activePromosRes, animalsRes] = await Promise.all([
        api.get('/products/weekly'),
        api.get('/services/weekly'),
        api.get('/promotions'),
        api.get('/promotions/active'),
        api.get('/animals')
      ])

      setWeeklyProducts(productsRes.data.products || [])
      setWeeklyServices(servicesRes.data.services || [])
      setPromotions(promosRes.data.promotions || [])
      setActivePromotions(activePromosRes.data.promotions || [])
      setAnimals((animalsRes.data.animals || []).filter(a => a.status === 'продается').slice(0, 4))
    } catch (error) {
      console.error('Ошибка загрузки данных:', error)
    }
  }

  return (
    <div className="home">
      {/* Баннеры акций с картинками */}
      <div className="section">
        <div className="banner-slider">
          {bannerDataLocal.map((banner, idx) => (
            <div 
              key={idx}
              className={`banner-slider__slide ${idx === currentBanner ? 'banner-slider__slide--active' : ''}`}
              style={{ 
                background: banner.color,
                position: 'relative',
                overflow: 'hidden'
              }}
            >
              <div className="banner-slider__content" style={{ position: 'relative', zIndex: 2 }}>
                <h2 className="banner-slider__title">{banner.title}</h2>
                <p className="banner-slider__text">{banner.text}</p>
                <Link to="/catalog" className="btn btn--lg" style={{ background: 'white', color: '#6366f1' }}>
                  {t('allProducts')} <ArrowRight size={20} />
                </Link>
              </div>
              <img 
                src={banner.image} 
                alt={banner.title}
                className="banner-slider__image"
                style={{ 
                  position: 'absolute',
                  right: 0,
                  top: 0,
                  width: '45%',
                  height: '100%',
                  objectFit: 'cover',
                  opacity: 0.9
                }}
              />
              <div style={{ 
                position: 'absolute', 
                inset: 0, 
                background: 'linear-gradient(90deg, rgba(0,0,0,0.3) 0%, transparent 50%)',
                zIndex: 1
              }} />
            </div>
          ))}
          
          <div className="banner-slider__dots">
            {bannerDataLocal.map((_, idx) => (
              <div 
                key={idx}
                className={`banner-slider__dot ${idx === currentBanner ? 'banner-slider__dot--active' : ''}`}
                onClick={() => setCurrentBanner(idx)}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Активные акции */}
      {activePromotions.length > 0 && (
        <div className="section">
          <div className="section__header">
            <div>
              <h2 className="section__title">️ {t('activePromotions')}</h2>
              <p className="section__subtitle">{t('promotionsSubtitle')}</p>
            </div>
            <Link to="/promotions" className="btn btn--outline">{t('allPromotions')} <Percent size={16} /></Link>
          </div>
          
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
            {activePromotions.slice(0, 3).map(promo => {
              const today = new Date()
              const end = new Date(promo.end_date)
              const daysLeft = Math.ceil((end - today) / (1000 * 60 * 60 * 24))
              
              return (
                <Link key={promo.promotion_id} to="/promotions" className="card" style={{ textDecoration: 'none', color: 'inherit', border: '2px solid #ef4444' }}>
                  <div style={{ 
                    background: 'linear-gradient(135deg, #ef4444, #dc2626)', 
                    padding: '1.5rem', 
                    color: 'white',
                    borderRadius: '10px 10px 0 0',
                    textAlign: 'center'
                  }}>
                    <div style={{ fontSize: '3.5rem', fontWeight: '800' }}>-{promo.discount_percent}%</div>
                    <div style={{ fontSize: '1rem', opacity: 0.9 }}>{t('discount')} {promo.Category?.name || t('products')}</div>
                  </div>
                  <div style={{ padding: '1rem' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: '700', marginBottom: '0.5rem' }}>{promo.name}</h3>
                    <p style={{ fontSize: '0.85rem', color: '#6b7280' }}>
                      {t('expirationDate')} {new Date(promo.end_date).toLocaleDateString('ru-RU')} • {daysLeft} {t('daysLeft')}
                    </p>
                  </div>
                </Link>
              )
            })}
          </div>
        </div>
      )}

      {/* Товары недели */}
      {weeklyProducts.length > 0 && (
        <div className="section">
          <div className="section__header">
            <div>
              <h2 className="section__title">🔥 {t('weeklyProducts')}</h2>
              <p className="section__subtitle">{t('weeklyProductsSubtitle')}</p>
            </div>
            <Link to="/catalog" className="btn btn--outline">{t('allProducts')} <ArrowRight size={16} /></Link>
          </div>
          
          <div className="grid grid--6">
            {weeklyProducts.slice(0, 6).map(product => (
              <ProductCard key={product.product_id} product={product} />
            ))}
          </div>
        </div>
      )}

      {/* Животные */}
      {animals.length > 0 && (
        <div className="section">
          <div className="section__header">
            <div>
              <h2 className="section__title">🐾 {t('ourPets')}</h2>
              <p className="section__subtitle">{t('ourPetsSubtitle')}</p>
            </div>
            <Link to="/animals" className="btn btn--outline">{t('allAnimals')} <PawPrint size={16} /></Link>
          </div>
          
          <div className="grid grid--4">
            {animals.map(animal => (
              <Link key={animal.animal_id} to={`/animals/${animal.animal_id}`} className="card animal-card">
                <div 
                  className="card__image"
                  style={{
                    background: animal.AnimalPhotos?.[0]?.photo_url ? 'none' : 'linear-gradient(135deg, #10b981, #059669)',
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
                  <span className={`animal-card__status ${animal.status === 'зарезервирован' ? 'animal-card__status--reserved' : ''}`}>
                    {animal.status === 'продается' ? t('statusForSale') : animal.status === 'зарезервирован' ? t('statusReserved') : t('statusSold')}
                  </span>
                  <h3 className="card__title">{animal.name}</h3>
                  <p style={{ fontSize: '0.85rem', color: '#6b7280', marginBottom: '0.5rem' }}>
                    {animal.breed}
                  </p>
                  <div className="card__price">
                    <span className="card__price--current">{animal.price?.toLocaleString()} ₽</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Услуги недели */}
      {weeklyServices.length > 0 && (
        <div className="section">
          <div className="section__header">
            <div>
              <h2 className="section__title">⭐ {t('weeklyServices')}</h2>
              <p className="section__subtitle">{t('weeklyServicesSubtitle')}</p>
            </div>
          </div>
          
          <div className="grid grid--4">
            {weeklyServices.slice(0, 4).map(service => (
              <div key={service.service_id} className="card">
                <div className="card__image" style={{ height: '160px', background: 'linear-gradient(135deg, #6366f1, #8b5cf6)' }}>
                  <img
                    src={service.photo_url ? getMediaUrl(service.photo_url) : getServiceFallback(service.name)}
                    alt={service.name}
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    onError={(e) => {
                      e.currentTarget.src = getServiceFallback(service.name)
                    }}
                  />
                </div>
                <div className="card__content" style={{ padding: '1.5rem' }}>
                  <h3 className="card__title">{service.name}</h3>
                  <p style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '1rem' }}>
                    {service.description}
                  </p>
                  <div className="card__price">
                    <span className="card__price--current">от {service.price?.toLocaleString()} ₽</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Полезные статьи с обложками и источниками */}
      <div className="section">
        <div className="section__header">
          <div>
            <h2 className="section__title">📚 {t('articles')}</h2>
            <p className="section__subtitle">{t('articlesSubtitle')}</p>
          </div>
        </div>
        
        <div className="grid grid--3" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
          {articles.map(article => (
            <Link key={article.id} to={`/article/${article.id}`} className="card" style={{ textDecoration: 'none', color: 'inherit' }}>
              <img 
                src={article.cover} 
                alt={article.title}
                style={{ width: '100%', height: '180px', objectFit: 'cover' }}
              />
              <div className="card__content">
                <h3 className="card__title" style={{ fontSize: '1.05rem', marginBottom: '0.75rem' }}>
                  {article.title}
                </h3>
                <p style={{ fontSize: '0.9rem', color: '#6b7280', marginBottom: '1rem' }}>
                  {article.excerpt}
                </p>
                <button className="btn btn--outline btn--sm">
                  {t('readMore')}
                </button>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
