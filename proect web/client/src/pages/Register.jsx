import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLanguage } from '../context/LanguageContext'

export default function Register() {
  const { register } = useAuth()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    last_name: '',
    first_name: '',
    middle_name: '',
    email: '',
    password: '',
    confirmPassword: '',
    city: 'Москва'
  })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const cities = ['Москва', 'Санкт-Петербург', 'Новосибирск', 'Екатеринбург', 'Казань', 'Подольск']

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const validate = () => {
    const newErrors = {}
    
    if (!formData.first_name || formData.first_name.length < 2) {
      newErrors.first_name = t('firstNameValidation')
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(formData.email)) {
      newErrors.email = t('emailValidation')
    }
    
    if (formData.password.length < 8) {
      newErrors.password = t('passwordValidation')
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t('passwordMismatch')
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validate()) return
    
    setLoading(true)
    try {
      const { confirmPassword, ...registerData } = formData
      await register(registerData)
      navigate('/')
    } catch (error) {
      setErrors({ form: error.response?.data?.error || t('registerError') })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card" style={{ maxWidth: '500px' }}>
        <h1 className="auth-card__title">{t('registerTitle')}</h1>
        <p className="auth-card__subtitle">{t('registerSubtitle')}</p>

        {errors.form && (
          <div className="form__error" style={{ textAlign: 'center', marginBottom: '1rem' }}>
            {errors.form}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form">
          <div className="form__group">
            <label className="form__label">{t('lastName')}</label>
            <input
              type="text"
              name="last_name"
              className={`form__input ${errors.last_name ? 'form__input--error' : ''}`}
              value={formData.last_name}
              onChange={handleChange}
            />
          </div>

          <div className="form__group">
            <label className="form__label">{t('firstName')} *</label>
            <input
              type="text"
              name="first_name"
              className={`form__input ${errors.first_name ? 'form__input--error' : ''}`}
              value={formData.first_name}
              onChange={handleChange}
              required
            />
            {errors.first_name && <div className="form__error">{errors.first_name}</div>}
          </div>

          <div className="form__group">
            <label className="form__label">{t('middleName')}</label>
            <input
              type="text"
              name="middle_name"
              className="form__input"
              value={formData.middle_name}
              onChange={handleChange}
            />
          </div>

          <div className="form__group">
            <label className="form__label">Email *</label>
            <input
              type="email"
              name="email"
              className={`form__input ${errors.email ? 'form__input--error' : ''}`}
              value={formData.email}
              onChange={handleChange}
              required
            />
            {errors.email && <div className="form__error">{errors.email}</div>}
          </div>

          <div className="form__group">
            <label className="form__label">{t('city')}</label>
            <select
              name="city"
              className="form__input"
              value={formData.city}
              onChange={handleChange}
            >
              {cities.map(city => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </div>

          <div className="form__group">
            <label className="form__label">{t('password')} *</label>
            <input
              type="password"
              name="password"
              className={`form__input ${errors.password ? 'form__input--error' : ''}`}
              value={formData.password}
              onChange={handleChange}
              required
            />
            {errors.password && <div className="form__error">{errors.password}</div>}
          </div>

          <div className="form__group">
            <label className="form__label">{t('confirmPasswordLabel')} *</label>
            <input
              type="password"
              name="confirmPassword"
              className={`form__input ${errors.confirmPassword ? 'form__input--error' : ''}`}
              value={formData.confirmPassword}
              onChange={handleChange}
              required
            />
            {errors.confirmPassword && <div className="form__error">{errors.confirmPassword}</div>}
          </div>

          <button type="submit" className="btn btn--primary btn--lg" disabled={loading}>
            {loading ? t('registering') : t('registerBtn')}
          </button>
        </form>

        <div className="auth-card__footer">
          <p>{t('hasAccount')} <Link to="/login">{t('loginHere')}</Link></p>
        </div>
      </div>
    </div>
  )
}
