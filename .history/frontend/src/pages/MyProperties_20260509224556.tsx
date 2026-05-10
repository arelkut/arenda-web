import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Edit, Trash2, Eye, MapPin, Home, Building2, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api, Property } from '../services/api';
import styles from './MyProperties.module.css';

export default function MyProperties() {
  const { token, roles, user } = useAuth();
  const navigate = useNavigate();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Форма добавления/редактирования
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    address: '',
    city: '',
    district: '',
    property_type: 'Квартира',
    area: '',
    rooms: '',
    floor: '',
    total_floors: '',
    price: '',
  });

  useEffect(() => {
    if (!roles.includes('landlord') && !roles.includes('admin')) {
      navigate('/');
      return;
    }
    loadMyProperties();
  }, []);

  const loadMyProperties = async () => {
    try {
      setLoading(true);
      const data = await api.getProperties({ size: '50' });
      let allProperties: Property[] = [];
      if (data && Array.isArray(data.items)) {
        allProperties = data.items;
      } else if (Array.isArray(data)) {
        allProperties = data;
      }
      // Фильтруем только свои объявления (по landlord_id)
      const myProps = allProperties.filter(p => p.landlord_id === user?.user_id);
      setProperties(myProps);
    } catch (error) {
      console.error('Error loading properties:', error);
      setMessage({ type: 'error', text: 'Ошибка загрузки объявлений' });
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const newProperty = {
        title: formData.title,
        description: formData.description,
        address: formData.address,
        city: formData.city,
        district: formData.district || null,
        property_type: formData.property_type,
        area: parseFloat(formData.area),
        rooms: formData.rooms ? parseInt(formData.rooms) : null,
        floor: formData.floor ? parseInt(formData.floor) : null,
        total_floors: formData.total_floors ? parseInt(formData.total_floors) : null,
        price: parseFloat(formData.price),
      };
      // TODO: добавить API для создания объявления
      await api.createProperty(newProperty);
      setMessage({ type: 'success', text: 'Объявление создано и отправлено на модерацию' });
      setShowAddForm(false);
      resetForm();
      loadMyProperties();
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      console.error('Error creating property:', error);
      setMessage({ type: 'error', text: 'Ошибка создания объявления' });
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Вы уверены, что хотите удалить это объявление?')) {
      try {
        // TODO: добавить API для удаления объявления
        setProperties(properties.filter(p => p.property_id !== id));
        setMessage({ type: 'success', text: 'Объявление удалено' });
        setTimeout(() => setMessage(null), 3000);
      } catch (error) {
        setMessage({ type: 'error', text: 'Ошибка удаления' });
      }
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      address: '',
      city: '',
      district: '',
      property_type: 'Квартира',
      area: '',
      rooms: '',
      floor: '',
      total_floors: '',
      price: '',
    });
    setEditingProperty(null);
  };

  const getStatusInfo = (statusId: number) => {
    switch (statusId) {
      case 1:
        return { text: 'На модерации', icon: <Clock size={16} />, className: styles.statusPending };
      case 2:
        return { text: 'Активно', icon: <CheckCircle size={16} />, className: styles.statusActive };
      case 3:
        return { text: 'Отклонено', icon: <XCircle size={16} />, className: styles.statusRejected };
      default:
        return { text: 'Неизвестно', icon: null, className: '' };
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Загрузка...</div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Мои объявления</h1>
        <button className={styles.addBtn} onClick={() => setShowAddForm(true)}>
          <Plus size={18} /> Добавить объявление
        </button>
      </div>

      {message && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}

      {/* Форма добавления */}
      {showAddForm && (
        <div className={styles.modal}>
          <div className={styles.modalContent}>
            <div className={styles.modalHeader}>
              <h2>Новое объявление</h2>
              <button className={styles.closeBtn} onClick={() => { setShowAddForm(false); resetForm(); }}>×</button>
            </div>
            <form onSubmit={handleCreate} className={styles.form}>
              <div className={styles.formGrid}>
                <div className={styles.formGroup}>
                  <label>Название *</label>
                  <input type="text" required value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
                </div>
                <div className={styles.formGroup}>
                  <label>Тип *</label>
                  <select value={formData.property_type} onChange={(e) => setFormData({ ...formData, property_type: e.target.value })}>
                    <option value="Квартира">Квартира</option>
                    <option value="Студия">Студия</option>
                    <option value="Дом">Дом</option>
                    <option value="Коммерческая">Коммерческая</option>
                    <option value="Таунхаус">Таунхаус</option>
                    <option value="Пентхаус">Пентхаус</option>
                  </select>
                </div>
                <div className={styles.formGroup}>
                  <label>Город *</label>
                  <input type="text" required value={formData.city} onChange={(e) => setFormData({ ...formData, city: e.target.value })} />
                </div>
                <div className={styles.formGroup}>
                  <label>Район</label>
                  <input type="text" value={formData.district} onChange={(e) => setFormData({ ...formData, district: e.target.value })} />
                </div>
                <div className={styles.formGroup}>
                  <label>Адрес *</label>
                  <input type="text" required value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
                </div>
                <div className={styles.formGroup}>
                  <label>Площадь (м²) *</label>
                  <input type="number" step="0.1" required value={formData.area} onChange={(e) => setFormData({ ...formData, area: e.target.value })} />
                </div>
                <div className={styles.formGroup}>
                  <label>Комнат</label>
                  <input type="number" value={formData.rooms} onChange={(e) => setFormData({ ...formData, rooms: e.target.value })} />
                </div>
                <div className={styles.formGroup}>
                  <label>Этаж</label>
                  <input type="number" value={formData.floor} onChange={(e) => setFormData({ ...formData, floor: e.target.value })} />
                </div>
                <div className={styles.formGroup}>
                  <label>Всего этажей</label>
                  <input type="number" value={formData.total_floors} onChange={(e) => setFormData({ ...formData, total_floors: e.target.value })} />
                </div>
                <div className={styles.formGroup}>
                  <label>Цена (₽/мес) *</label>
                  <input type="number" required value={formData.price} onChange={(e) => setFormData({ ...formData, price: e.target.value })} />
                </div>
                <div className={styles.formGroupFull}>
                  <label>Описание</label>
                  <textarea rows={4} value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} />
                </div>
              </div>
              <div className={styles.formActions}>
                <button type="button" className={styles.cancelBtn} onClick={() => { setShowAddForm(false); resetForm(); }}>Отмена</button>
                <button type="submit" className={styles.submitBtn}>Создать объявление</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {properties.length === 0 ? (
        <div className={styles.empty}>
          <Building2 size={48} />
          <p>У вас пока нет объявлений</p>
          <button className={styles.emptyBtn} onClick={() => setShowAddForm(true)}>Добавить первое объявление</button>
        </div>
      ) : (
        <div className={styles.grid}>
          {properties.map(property => {
            const status = getStatusInfo(property.status_id);
            return (
              <div key={property.property_id} className={styles.card}>
                <div className={styles.imageWrapper}>
                  {property.media && property.media.length > 0 ? (
                    <img src={property.media[0].file_path} alt={property.title} className={styles.image} />
                  ) : (
                    <div className={styles.noImage}>Нет фото</div>
                  )}
                  <div className={`${styles.statusBadge} ${status.className}`}>
                    {status.icon} {status.text}
                  </div>
                </div>
                <div className={styles.cardContent}>
                  <h3 className={styles.cardTitle}>{property.title}</h3>
                  <div className={styles.cardAddress}><MapPin size={14} /> {property.city}, {property.address}</div>
                  <div className={styles.cardDetails}>
                    <span>{property.property_type}</span>
                    <span>{property.area} м²</span>
                    {property.rooms && <span>{property.rooms} комн.</span>}
                    {property.floor && <span>{property.floor}/{property.total_floors} эт.</span>}
                  </div>
                  <div className={styles.cardPrice}>{Number(property.price).toLocaleString('ru-RU')} ₽/мес</div>
                  <div className={styles.cardActions}>
                    <button className={styles.viewBtn} onClick={() => navigate(`/catalog/${property.property_id}`)}>
                      <Eye size={16} /> Просмотр
                    </button>
                    <button className={styles.deleteBtn} onClick={() => handleDelete(property.property_id)}>
                      <Trash2 size={16} /> Удалить
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}