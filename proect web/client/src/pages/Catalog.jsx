import React, { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import ProductCard from '../components/ProductCard'
import api from '../api'
import { useLanguage } from '../context/LanguageContext'

export default function Catalog() {
  const { t, language } = useLanguage()
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  
  const [filters, setFilters] = useState({
    category_id: searchParams.get('category') || '',
    min_price: searchParams.get('min_price') || '',
    max_price: searchParams.get('max_price') || '',
    search: searchParams.get('search') || '',
    skip_expired: true,
    bonus_only: false
  })

  useEffect(() => {
    loadData()
  }, [filters])

  const loadData = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filters.category_id) params.append('category_id', filters.category_id)
      if (filters.min_price) params.append('min_price', filters.min_price)
      if (filters.max_price) params.append('max_price', filters.max_price)
      if (filters.search) params.append('search', filters.search)
      if (filters.skip_expired) params.append('skip_expired', 'true')
      if (filters.bonus_only) params.append('bonus_only', 'true')

      const [productsRes, categoriesRes] = await Promise.all([
        api.get(`/products?${params}`),
        api.get('/categories')
      ])

      setProducts(productsRes.data.products || [])
      setCategories(categoriesRes.data.categories || [])
    } catch (error) {
      console.error('Ошибка загрузки:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleFilterChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }))
  }

  const categoryNameMapEn = {
    'Корм': 'Food',
    'Игрушки': 'Toys',
    'Аксессуары': 'Accessories',
    'Дрессировка': 'Training',
    'Уход и гигиена': 'Care and hygiene'
  }

  const getCategoryLabel = (name) => {
    if (language !== 'en') return name
    return categoryNameMapEn[name] || name
  }

  return (
    <div className="section">
      <h1 className="section__title" style={{ marginBottom: '2rem' }}>{t('catalog')}</h1>
      
      <div className="catalog">
        {/* Фильтры */}
        <aside className="catalog__filters">
          <h3 className="catalog__filters-title">{t('filters')}</h3>
          
          <div className="catalog__filter-group">
            <h4 className="catalog__filter-title">{t('category')}</h4>
            <div className="catalog__filter">
              <label>
                <input
                  type="radio"
                  name="category"
                  checked={!filters.category_id}
                  onChange={() => handleFilterChange('category_id', '')}
                />
                {t('allCategories')}
              </label>
              {categories.map(cat => (
                <label key={cat.category_id}>
                  <input
                    type="radio"
                    name="category"
                    checked={filters.category_id === cat.category_id}
                    onChange={() => handleFilterChange('category_id', cat.category_id)}
                  />
                  {getCategoryLabel(cat.name)}
                </label>
              ))}
            </div>
          </div>

          <div className="catalog__filter-group">
            <h4 className="catalog__filter-title">{t('price')}</h4>
            <div className="price-inputs">
              <input
                type="number"
                placeholder={t('from')}
                className="form__input"
                value={filters.min_price}
                onChange={(e) => handleFilterChange('min_price', e.target.value)}
              />
              <input
                type="number"
                placeholder={t('to')}
                className="form__input"
                value={filters.max_price}
                onChange={(e) => handleFilterChange('max_price', e.target.value)}
              />
            </div>
          </div>

          <div className="catalog__filter-group">
            <div className="catalog__filter">
              <label>
                <input
                  type="checkbox"
                  checked={filters.bonus_only}
                  onChange={(e) => handleFilterChange('bonus_only', e.target.checked)}
                />
                {t('bonusEligible')}
              </label>
            </div>
          </div>
        </aside>

        {/* Контент */}
        <div className="catalog__content">
          {loading ? (
            <div className="loading"><div className="loading__spinner"></div></div>
          ) : products.length === 0 ? (
            <div className="empty">
              <div className="empty__title">{t('noProductsFound')}</div>
              <div className="empty__text">{t('noProductsText')}</div>
            </div>
          ) : (
            <>
              <p style={{ marginBottom: '1rem', color: '#6b7280' }}>
                {t('productsFound')}: {products.length}
              </p>
              <div className="grid grid--4">
                {products.map(product => (
                  <ProductCard key={product.product_id} product={product} />
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
