import React from 'react'
import { Link } from 'react-router-dom'
import { PawPrint, Mail, Phone, MapPin } from 'lucide-react'
import { useLanguage } from '../context/LanguageContext'

export default function Footer() {
  const { language, t } = useLanguage()
  
  return (
    <footer className="footer">
      <div className="footer__container">
        <div>
          <h3 className="footer__title">
            <PawPrint size={20} style={{ marginRight: '0.5rem' }} />
            Prizma
          </h3>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem', lineHeight: '1.6' }}>
            {t('footerAbout')}
          </p>
        </div>

        <div>
          <h4 className="footer__title">{t('footerForBuyers')}</h4>
          <div className="footer__links">
            <Link to="/catalog">{t('catalog')}</Link>
            <Link to="/animals">{t('animals')}</Link>
            <Link to="/cart">{t('cart')}</Link>
            <Link to="/profile">{t('profile')}</Link>
          </div>
        </div>

        <div>
          <h4 className="footer__title">{t('footerInfo')}</h4>
          <div className="footer__links">
            <Link to="/">{t('footerAboutLink')}</Link>
            <Link to="/">{t('footerDelivery')}</Link>
            <Link to="/">{t('footerReturns')}</Link>
            <Link to="/">{t('footerPrivacy')}</Link>
          </div>
        </div>

        <div>
          <h4 className="footer__title">{t('footerContacts')}</h4>
          <div className="footer__links">
            <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>
              <MapPin size={16} />
              {t('footerAddress')}
            </p>
            <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>
              <Mail size={16} />
              {t('footerEmail')}
            </p>
            <p style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>
              <Phone size={16} />
              {t('footerPhone')}
            </p>
          </div>
        </div>
      </div>

      <div className="footer__bottom">
        {t('footerCopyright')}
      </div>
    </footer>
  )
}
