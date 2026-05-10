import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { MapPin, Bed, Maximize, Building, ArrowLeft, Home, Phone, Mail, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { api,type Property } from '../services/api';
import styles from './PropertyDetails.module.css';

export default function PropertyDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showContact, setShowContact] = useState(false);

  useEffect(() => {
    if (id) {
      loadProperty();
    }
  }, [id]);

  const loadProperty = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.getProperty(Number(id));
      setProperty(data);
    } catch (err) {
      console.error('Error loading property:', err);
      setError('Не удалось загрузить объявление');
    } finally {
      setLoading(false);
    }
  };

  // Функция для получения главного фото
  const getMainPhoto = () => {
    if (property?.media && property.media.length > 0) {
      const mainPhoto = property.media.find(m => m.is_main === true);
      return mainPhoto ? mainPhoto.file_path : property.media[0].file_path;
    }
    return null;
  };

  // Функция для форматирования цены
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
  };

  // Функция для получения всех фото (кроме главного)
  const getAdditionalPhotos = () => {
    if (!property?.media) return [];
    const mainPhoto = property.media.find(m => m.is_main === true);
    if (mainPhoto) {
      return property.media.filter(m => m.media_id !== mainPhoto.media_id);
    }
    return property.media.slice(1);
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Загрузка...</div>
      </div>
    );
  }

  if (error || !property) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>{error || 'Объявление не найдено'}</p>
          <button onClick={() => navigate('/catalog')} className="btn btn-primary">
            Вернуться в каталог
          </button>
        </div>
      </div>
    );
  }

  const mainPhoto = getMainPhoto();
  const additionalPhotos = getAdditionalPhotos();

  return (
    <div className={styles.container}>
      {/* Хлебные крошки */}
      <div className={styles.breadcrumbs}>
        <Link to="/">Главная</Link>
        <span>/</span>
        <Link to="/catalog">Каталог</Link>
        <span>/</span>
        <span className={styles.current}>{property.title}</span>
      </div>

      {/* Кнопка назад */}
      <button onClick={() => navigate(-1)} className={styles.backBtn}>
        <ArrowLeft size={20} /> Назад
      </button>

      <div className={styles.content}>
        {/* Левая колонка - фото */}
        <div className={styles.gallery}>
          <div className={styles.mainPhoto}>
            {mainPhoto ? (
              <img 
                src={mainPhoto} 
                alt={property.title}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://placehold.co/800x500?text=No+Image';
                }}
              />
            ) : (
              <div className={styles.noPhoto}>Нет фото</div>
            )}
          </div>
          
          {additionalPhotos.length > 0 && (
            <div className={styles.thumbnails}>
              {additionalPhotos.map((photo, index) => (
                <div key={photo.media_id || index} className={styles.thumbnail}>
                  <img 
                    src={photo.file_path} 
                    alt={`Фото ${index + 2}`}
                    onError={(e) => {
                      (e.target as HTMLImageElement).style.display = 'none';
                    }}
                  />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Правая колонка - информация */}
        <div className={styles.info}>
          <h1 className={styles.title}>{property.title}</h1>
          
          <div className={styles.address}>
            <MapPin size={18} />
            <span>{property.city}, {property.address}</span>
            {property.district && <span className={styles.district}>(р-н {property.district})</span>}
          </div>

          <div className={styles.price}>
            {formatPrice(Number(property.price))}
            <span>/мес</span>
          </div>

          <div className={styles.features}>
            <div className={styles.feature}>
              <Maximize size={20} />
              <span>{property.area} м²</span>
            </div>
            {property.rooms && (
              <div className={styles.feature}>
                <Bed size={20} />
                <span>{property.rooms} {property.rooms === 1 ? 'комната' : property.rooms < 5 ? 'комнаты' : 'комнат'}</span>
              </div>
            )}
            {property.floor && property.total_floors && (
              <div className={styles.feature}>
                <Building size={20} />
                <span>{property.floor}/{property.total_floors} этаж</span>
              </div>
            )}
            <div className={styles.feature}>
              <Home size={20} />
              <span>{property.property_type}</span>
            </div>
          </div>

          <div className={styles.section}>
            <h2>Описание</h2>
            <p>{property.description || 'Описание отсутствует'}</p>
          </div>

          <div className={styles.section}>
            <h2>Характеристики</h2>
            <div className={styles.specs}>
              <div className={styles.spec}>
                <span className={styles.specLabel}>Тип недвижимости:</span>
                <span>{property.property_type}</span>
              </div>
              <div className={styles.spec}>
                <span className={styles.specLabel}>Площадь:</span>
                <span>{property.area} м²</span>
              </div>
              {property.rooms && (
                <div className={styles.spec}>
                  <span className={styles.specLabel}>Количество комнат:</span>
                  <span>{property.rooms}</span>
                </div>
              )}
              {property.floor && property.total_floors && (
                <div className={styles.spec}>
                  <span className={styles.specLabel}>Этаж:</span>
                  <span>{property.floor} из {property.total_floors}</span>
                </div>
              )}
              <div className={styles.spec}>
                <span className={styles.specLabel}>Статус:</span>
                <span className={property.is_active ? styles.active : styles.inactive}>
                  {property.is_active ? 'Активно' : 'Не активно'}
                </span>
              </div>
              {property.created_date && (
                <div className={styles.spec}>
                  <span className={styles.specLabel}>Дата размещения:</span>
                  <span>{new Date(property.created_date).toLocaleDateString('ru-RU')}</span>
                </div>
              )}
            </div>
          </div>

          {/* Кнопка показа контактов */}
          {!showContact ? (
            <button 
              className={styles.contactBtn}
              onClick={() => setShowContact(true)}
            >
              Показать контакты арендодателя
            </button>
          ) : (
            <div className={styles.contacts}>
              <h3>Контакты арендодателя</h3>
              <div className={styles.contactItem}>
                <Phone size={18} />
                <span>+7 (999) 123-45-67</span>
              </div>
              <div className={styles.contactItem}>
                <Mail size={18} />
                <span>realtor@example.com</span>
              </div>
              <p className={styles.contactNote}>
                * Для получения точной информации позвоните по указанному телефону
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}