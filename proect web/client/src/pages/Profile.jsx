import React, { useState, useEffect } from 'react'
import { Camera, Key } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { useLanguage } from '../context/LanguageContext'
import ProfileSidebar from '../components/ProfileSidebar'
import api from '../api'

export default function Profile() {
  const { user, setUser, logout } = useAuth()
  const { success, error: showError } = useToast()
  const { t } = useLanguage()
  const [avatarFile, setAvatarFile] = useState(null)
  const [avatarPreview, setAvatarPreview] = useState(null)
  const [uploading, setUploading] = useState(false)
  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [passwordData, setPasswordData] = useState({ current_password: '', new_password: '', confirm_password: '' })
  const [profileData, setProfileData] = useState({ last_name: '', first_name: '', middle_name: '', city: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    if (user) {
      setProfileData({
        last_name: user.last_name || '',
        first_name: user.first_name || '',
        middle_name: user.middle_name || '',
        city: user.city || ''
      })
    }
  }, [user])

  const handleAvatarChange = (e) => {
    const file = e.target.files[0]
    if (!file) return
    
    // Проверка типа файла
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      showError('Разрешены только JPG и PNG файлы')
      return
    }
    
    // Проверка размера (2 МБ)
    if (file.size > 2 * 1024 * 1024) {
      showError('Файл не должен превышать 2 МБ')
      return
    }
    
    setAvatarFile(file)
    setAvatarPreview(URL.createObjectURL(file))
  }

  const handleUploadAvatar = async () => {
    if (!avatarFile) return
    
    setUploading(true)
    const formData = new FormData()
    formData.append('avatar', avatarFile)
    
    try {
      const res = await api.post('/users/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      
      setUser(prev => ({ ...prev, avatar_url: res.data.avatar_url }))
      setAvatarFile(null)
      setAvatarPreview(null)
      success('Аватар обновлён!')
    } catch (error) {
      showError(error.response?.data?.error || 'Ошибка загрузки')
    } finally {
      setUploading(false)
    }
  }

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      const res = await api.put('/users/profile', profileData)
      setUser(prev => ({ ...prev, ...res.data.user }))
      success('Профиль обновлён!')
    } catch (error) {
      showError('Ошибка сохранения профиля')
    } finally {
      setSaving(false)
    }
  }

  const handleChangePassword = async (e) => {
    e.preventDefault()
    if (passwordData.new_password !== passwordData.confirm_password) {
      showError('Пароли не совпадают')
      return
    }
    try {
      await api.put('/users/change-password', {
        current_password: passwordData.current_password,
        new_password: passwordData.new_password
      })
      setPasswordData({ current_password: '', new_password: '', confirm_password: '' })
      setShowPasswordForm(false)
      success('Пароль изменён!')
    } catch (error) {
      showError(error.response?.data?.error || 'Ошибка изменения пароля')
    }
  }

  if (!user) return <div className="loading"><div className="loading__spinner"></div></div>
  const initial = user.first_name?.charAt(0).toUpperCase() || 'U'

  return (
    <div className="section">
      <div className="profile">
        <ProfileSidebar user={user} logout={logout} />

        <div className="profile__content">
          <h2 className="profile__content-title">{t('profileTitle')}</h2>
          
          {/* Аватар */}
          <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>{t('photoProfile')}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem', flexWrap: 'wrap' }}>
              <div style={{ position: 'relative' }}>
                {avatarPreview || user.avatar_url ? (
                  <img
                    src={avatarPreview || `http://localhost:5000${user.avatar_url}`}
                    alt="Аватар"
                    style={{ width: '100px', height: '100px', borderRadius: '50%', objectFit: 'cover', border: '3px solid var(--primary)' }}
                  />
                ) : (
                  <div style={{ width: '100px', height: '100px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--primary), var(--secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: '2.5rem', fontWeight: '800' }}>
                    {initial}
                  </div>
                )}
              </div>
              <div>
                <label className="btn btn--outline btn--sm" style={{ cursor: 'pointer' }}>
                  <Camera size={16} style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} />
                  {t('choosePhoto')}
                  <input type="file" accept="image/jpeg,image/png" onChange={handleAvatarChange} style={{ display: 'none' }} />
                </label>
                <p style={{ fontSize: '0.8rem', color: '#6b7280', marginTop: '0.5rem' }}>{t('jpgOrPng')}</p>
                {avatarFile && (
                  <button className="btn btn--primary btn--sm" style={{ marginTop: '0.5rem' }} onClick={handleUploadAvatar} disabled={uploading}>
                    {uploading ? t('uploading') : t('saveAvatar')}
                  </button>
                )}
              </div>
            </div>
          </div>
          
          {/* Основные данные */}
          <div className="card" style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
            <h3 style={{ marginBottom: '1rem' }}>{t('personalData')}</h3>
            <div className="form" style={{ maxWidth: '500px' }}>
              <div className="form__group">
                <label className="form__label">{t('lastName')}</label>
                <input type="text" className="form__input" value={profileData.last_name} onChange={e => setProfileData(p => ({ ...p, last_name: e.target.value }))} />
              </div>

              <div className="form__group">
                <label className="form__label">{t('firstName')} *</label>
                <input type="text" className="form__input" value={profileData.first_name} onChange={e => setProfileData(p => ({ ...p, first_name: e.target.value }))} required />
              </div>

              <div className="form__group">
                <label className="form__label">{t('middleName')}</label>
                <input type="text" className="form__input" value={profileData.middle_name} onChange={e => setProfileData(p => ({ ...p, middle_name: e.target.value }))} />
              </div>

              <div className="form__group">
                <label className="form__label">Email</label>
                <input type="email" className="form__input" defaultValue={user.email} disabled />
              </div>

              <div className="form__group">
                <label className="form__label">{t('city')}</label>
                <input type="text" className="form__input" value={profileData.city} onChange={e => setProfileData(p => ({ ...p, city: e.target.value }))} />
              </div>

              <button className="btn btn--primary" onClick={handleSaveProfile} disabled={saving}>
                {saving ? t('saving') : t('saveChanges')}
              </button>
            </div>
          </div>

          {/* Смена пароля */}
          <div className="card" style={{ padding: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <h3>{t('security')}</h3>
              <button className="btn btn--outline btn--sm" onClick={() => setShowPasswordForm(!showPasswordForm)}>
                <Key size={16} style={{ marginRight: '0.5rem' }} />
                {showPasswordForm ? t('cancel') : t('changePassword')}
              </button>
            </div>
            
            {showPasswordForm && (
              <form onSubmit={handleChangePassword} className="form" style={{ maxWidth: '500px' }}>
                <div className="form__group">
                  <label className="form__label">{t('currentPassword')}</label>
                  <input type="password" className="form__input" value={passwordData.current_password} onChange={e => setPasswordData(p => ({ ...p, current_password: e.target.value }))} required />
                </div>
                <div className="form__group">
                  <label className="form__label">{t('newPassword')}</label>
                  <input type="password" className="form__input" value={passwordData.new_password} onChange={e => setPasswordData(p => ({ ...p, new_password: e.target.value }))} required minLength={8} />
                </div>
                <div className="form__group">
                  <label className="form__label">{t('confirmPassword')}</label>
                  <input type="password" className="form__input" value={passwordData.confirm_password} onChange={e => setPasswordData(p => ({ ...p, confirm_password: e.target.value }))} required minLength={8} />
                </div>
                <button type="submit" className="btn btn--primary">{t('changePasswordBtn')}</button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
