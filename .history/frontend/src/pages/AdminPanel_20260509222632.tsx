import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  Building2, 
  FileText, 
  CheckCircle, 
  XCircle, 
  Clock,
  Search,
  Eye,
  Trash2,
  Shield,
  Star
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import styles from './AdminPanel.module.css';

interface User {
  user_id: number;
  email: string;
  phone: string | null;
  is_active: boolean;
  roles: string[];
  registration_date: string;
}

interface Property {
  property_id: number;
  title: string;
  city: string;
  price: number;
  is_active: boolean;
  status_id: number;
  landlord: {
    email: string;
  };
}

export default function AdminPanel() {
  const { token, roles } = useAuth();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'users' | 'properties' | 'moderation'>('users');
  const [users, setUsers] = useState<User[]>([]);
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    // Проверка прав доступа
    if (!roles.includes('admin')) {
      navigate('/');
      return;
    }
    loadData();
  }, [activeTab]);

  const loadData = async () => {
    setLoading(true);
    try {
      if (activeTab === 'users') {
        await loadUsers();
      } else {
        await loadProperties();
      }
    } catch (error) {
      console.error('Error loading data:', error);
      setMessage({ type: 'error', text: 'Ошибка загрузки данных' });
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    // TODO: добавить эндпоинт для получения всех пользователей
    // Пока используем моковые данные
    setUsers([
      {
        user_id: 1,
        email: 'admin@example.com',
        phone: '+79001234567',
        is_active: true,
        roles: ['admin', 'landlord'],
        registration_date: '2025-01-01'
      },
      {
        user_id: 2,
        email: 'realtor@example.com',
        phone: '+79001234568',
        is_active: true,
        roles: ['landlord'],
        registration_date: '2025-01-02'
      },
      {
        user_id: 3,
        email: 'client@example.com',
        phone: '+79001234569',
        is_active: true,
        roles: ['tenant'],
        registration_date: '2025-01-03'
      }
    ]);
  };

  const loadProperties = async () => {
    const data = await api.getProperties({ size: '100' });
    if (data && Array.isArray(data.items)) {
      setProperties(data.items);
    } else if (Array.isArray(data)) {
      setProperties(data);
    }
  };

  const toggleUserStatus = async (userId: number, currentStatus: boolean) => {
    try {
      // TODO: добавить эндпоинт для блокировки/разблокировки пользователя
      setUsers(users.map(u => 
        u.user_id === userId ? { ...u, is_active: !currentStatus } : u
      ));
      setMessage({ type: 'success', text: 'Статус пользователя изменен' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Ошибка изменения статуса' });
    }
  };

  const approveProperty = async (propertyId: number) => {
    try {
      // TODO: добавить эндпоинт для одобрения объявления
      setProperties(properties.map(p => 
        p.property_id === propertyId ? { ...p, status_id: 2, is_active: true } : p
      ));
      setMessage({ type: 'success', text: 'Объявление одобрено' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Ошибка одобрения' });
    }
  };

  const rejectProperty = async (propertyId: number) => {
    try {
      setProperties(properties.map(p => 
        p.property_id === propertyId ? { ...p, status_id: 3, is_active: false } : p
      ));
      setMessage({ type: 'success', text: 'Объявление отклонено' });
      setTimeout(() => setMessage(null), 3000);
    } catch (error) {
      setMessage({ type: 'error', text: 'Ошибка отклонения' });
    }
  };

  const filteredUsers = users.filter(u => 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProperties = properties.filter(p => 
    p.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.city.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const pendingProperties = properties.filter(p => p.status_id === 1);
  const activeProperties = properties.filter(p => p.status_id === 2);

  if (!roles.includes('admin')) {
    return null;
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Админ панель</h1>
        <div className={styles.stats}>
          <div className={styles.stat}>
            <Users size={20} />
            <span>Пользователей: {users.length}</span>
          </div>
          <div className={styles.stat}>
            <Building2 size={20} />
            <span>Объявлений: {properties.length}</span>
          </div>
          <div className={styles.stat}>
            <Clock size={20} />
            <span>На модерации: {pendingProperties.length}</span>
          </div>
        </div>
      </div>

      {message && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}

      <div className={styles.tabs}>
        <button
          className={`${styles.tab} ${activeTab === 'users' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('users')}
        >
          <Users size={18} /> Пользователи
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'properties' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('properties')}
        >
          <Building2 size={18} /> Все объявления
        </button>
        <button
          className={`${styles.tab} ${activeTab === 'moderation' ? styles.activeTab : ''}`}
          onClick={() => setActiveTab('moderation')}
        >
          <FileText size={18} /> Модерация ({pendingProperties.length})
        </button>
      </div>

      <div className={styles.searchBar}>
        <Search size={20} />
        <input
          type="text"
          placeholder="Поиск..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className={styles.searchInput}
        />
      </div>

      {loading ? (
        <div className={styles.loading}>Загрузка...</div>
      ) : (
        <>
          {/* Пользователи */}
          {activeTab === 'users' && (
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Email</th>
                    <th>Телефон</th>
                    <th>Роли</th>
                    <th>Дата регистрации</th>
                    <th>Статус</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredUsers.map(user => (
                    <tr key={user.user_id}>
                      <td>{user.user_id}</td>
                      <td>{user.email}</td>
                      <td>{user.phone || '-'}</td>
                      <td>
                        {user.roles.map(role => (
                          <span key={role} className={styles.roleBadge}>
                            {role === 'admin' && 'Админ'}
                            {role === 'landlord' && 'Арендодатель'}
                            {role === 'tenant' && 'Арендатор'}
                          </span>
                        ))}
                      </td>
                      <td>{new Date(user.registration_date).toLocaleDateString('ru-RU')}</td>
                      <td>
                        <span className={user.is_active ? styles.active : styles.inactive}>
                          {user.is_active ? 'Активен' : 'Заблокирован'}
                        </span>
                      </td>
                      <td>
                        <button
                          className={styles.toggleBtn}
                          onClick={() => toggleUserStatus(user.user_id, user.is_active)}
                        >
                          {user.is_active ? 'Заблокировать' : 'Разблокировать'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Все объявления */}
          {activeTab === 'properties' && (
            <div className={styles.tableContainer}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Название</th>
                    <th>Город</th>
                    <th>Цена</th>
                    <th>Статус</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProperties.map(property => (
                    <tr key={property.property_id}>
                      <td>{property.property_id}</td>
                      <td>{property.title}</td>
                      <td>{property.city}</td>
                      <td>{Number(property.price).toLocaleString('ru-RU')} ₽</td>
                      <td>
                        <span className={
                          property.status_id === 2 ? styles.active :
                          property.status_id === 1 ? styles.pending :
                          styles.rejected
                        }>
                          {property.status_id === 2 && 'Активно'}
                          {property.status_id === 1 && 'На модерации'}
                          {property.status_id === 3 && 'Отклонено'}
                        </span>
                      </td>
                      <td>
                        <div className={styles.actions}>
                          <button
                            className={styles.viewBtn}
                            onClick={() => window.open(`/catalog/${property.property_id}`, '_blank')}
                          >
                            <Eye size={16} />
                          </button>
                          {property.status_id === 1 && (
                            <>
                              <button
                                className={styles.approveBtn}
                                onClick={() => approveProperty(property.property_id)}
                              >
                                <CheckCircle size={16} /> Одобрить
                              </button>
                              <button
                                className={styles.rejectBtn}
                                onClick={() => rejectProperty(property.property_id)}
                              >
                                <XCircle size={16} /> Отклонить
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Модерация */}
          {activeTab === 'moderation' && (
            <div className={styles.moderationList}>
              {pendingProperties.length === 0 ? (
                <div className={styles.empty}>Нет объявлений на модерации</div>
              ) : (
                pendingProperties.map(property => (
                  <div key={property.property_id} className={styles.moderationCard}>
                    <div className={styles.moderationContent}>
                      <h3 className={styles.moderationTitle}>{property.title}</h3>
                      <p className={styles.moderationDetails}>
                        {property.city} • {Number(property.price).toLocaleString('ru-RU')} ₽/мес
                      </p>
                    </div>
                    <div className={styles.moderationActions}>
                      <button
                        className={styles.approveBtn}
                        onClick={() => approveProperty(property.property_id)}
                      >
                        <CheckCircle size={18} /> Одобрить
                      </button>
                      <button
                        className={styles.rejectBtn}
                        onClick={() => rejectProperty(property.property_id)}
                      >
                        <XCircle size={18} /> Отклонить
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}