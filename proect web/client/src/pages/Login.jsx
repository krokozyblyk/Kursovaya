import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'

export default function Login() {
  const { login } = useAuth()
  const { error: showError } = useToast()
  const { t } = useLanguage()
  const navigate = useNavigate()
  const [formData, setFormData] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setErrors(prev => ({ ...prev, [e.target.name]: '' }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})
    setLoading(true)

    try {
      await login(formData.email, formData.password)
      navigate('/')
    } catch (error) {
      const message = error.response?.data?.error || t('invalidCredentials')
      showError(message)
      setErrors({ form: message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 className="auth-card__title">{t('loginTitle')}</h1>
        <p className="auth-card__subtitle">{t('loginSubtitle')}</p>

        {errors.form && (
          <div className="form__error" style={{ textAlign: 'center', marginBottom: '1rem' }}>
            {errors.form}
          </div>
        )}

        <form onSubmit={handleSubmit} className="form">
          <div className="form__group">
            <label className="form__label">Email</label>
            <input
              type="email"
              name="email"
              className={`form__input ${errors.email ? 'form__input--error' : ''}`}
              placeholder="user@example.com"
              value={formData.email}
              onChange={handleChange}
              required
            />
            {errors.email && <div className="form__error">{errors.email}</div>}
          </div>

          <div className="form__group">
            <label className="form__label">{t('password')}</label>
            <input
              type="password"
              name="password"
              className={`form__input ${errors.password ? 'form__input--error' : ''}`}
              placeholder={t('newPassword')}
              value={formData.password}
              onChange={handleChange}
              required
            />
            {errors.password && <div className="form__error">{errors.password}</div>}
          </div>

          <button type="submit" className="btn btn--primary btn--lg" disabled={loading}>
            {loading ? t('loggingIn') : t('loginBtn')}
          </button>
        </form>

        <div className="auth-card__footer">
          <p>{t('noAccount')} <Link to="/register">{t('registerHere')}</Link></p>
          <p style={{ marginTop: '1rem' }}>
            <strong>{t('demoAccess')}:</strong><br />
            {t('clientRole')}: client@mail.ru / Password1<br />
            {t('merchRole')}: merch@prizma.ru / Password1<br />
            Админ: admin@prizma.ru / Password1
          </p>
        </div>
      </div>
    </div>
  )
}
