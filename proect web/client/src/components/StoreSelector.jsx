import React, { useState } from 'react'
import { X, MapPin, Star } from 'lucide-react'

export default function StoreSelector({ onClose, onSelect }) {
  const stores = [
    { id: 1, name: 'Prizma - Центр', address: 'Москва, ул. Тверская, 15', rating: 4.8, hours: '09:00-21:00' },
    { id: 2, name: 'Prizma - Юг', address: 'Москва, Варшавское ш., 26', rating: 4.5, hours: '10:00-20:00' },
    { id: 3, name: 'Prizma - Север', address: 'Москва, Дмитровское ш., 89', rating: 4.6, hours: '09:00-21:00' },
    { id: 4, name: 'Prizma - Восток', address: 'Москва, Щёлковское ш., 12', rating: 4.3, hours: '10:00-20:00' },
    { id: 5, name: 'Prizma - Запад', address: 'Москва, Кутузовский пр., 45', rating: 4.7, hours: '09:00-21:00' },
    { id: 6, name: 'Prizma - Подольск', address: 'Подольск, ул. Ленина, 32', rating: 4.4, hours: '10:00-20:00' }
  ]

  const [selected, setSelected] = useState(null)

  const handleSelect = (store) => {
    setSelected(store.id)
    onSelect(store)
  }

  const handleSkip = () => {
    onSelect(null)
  }

  return (
    <div className="store-modal" onClick={(e) => e.target === e.currentTarget && handleSkip()}>
      <div className="store-modal__content">
        <button className="store-modal__close" onClick={handleSkip}>
          <X size={24} />
        </button>
        
        <h2 className="store-modal__title">🏪 Выберите магазин</h2>
        <p className="store-modal__subtitle">Выберите ближайший магазин для получения заказа</p>

        {stores.map(store => (
          <div 
            key={store.id}
            className={`store-option ${selected === store.id ? 'selected' : ''}`}
            onClick={() => handleSelect(store)}
          >
            <div className="store-option__name">
              <MapPin size={18} />
              {store.name}
            </div>
            <div className="store-option__address">{store.address}</div>
            <div className="store-option__rating">
              ⭐ {store.rating} • {store.hours}
            </div>
          </div>
        ))}

        <button 
          className="btn btn--outline" 
          style={{ width: '100%', marginTop: '1rem' }}
          onClick={handleSkip}
        >
          Выбрать позже
        </button>
      </div>
    </div>
  )
}
