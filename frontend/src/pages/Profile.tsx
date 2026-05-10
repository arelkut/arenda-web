import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, Calendar, Shield, Edit2, Save, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import styles from './Profile.module.css';

interface UserProfile {
  user_id: number;
  email: string;
  phone: string | null;
  registration_date: string | null;
  is_active: boolean;
  roles: string[];
}

export default function Profile() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    phone: ''
  });
  const [saveLoading, setSaveLoading] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
      return;
    }
    loadProfile();
  }, [token, navigate]);

  const loadProfile = async () => {
    try {
      setLoading(true);
      const data = await api.getMe(token!);
      setProfile(data);
      setEditData({ phone: data.phone || '' });
    } catch (err) {
      console.error('Error loading profile:', err);
      setError('Не удалось загрузить профиль');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaveLoading(true);
      // Здесь будет API для обновления профиля
      // Пока просто имитируем сохранение
      setProfile(prev => prev ? { ...prev, phone: editData.phone } : null);
      setIsEditing(false);
    } catch (err) {
      console.error('Error saving profile:', err);
      setError('Не удалось сохранить изменения');
    } finally {
      setSaveLoading(false);
    }
  };

  const getRoleName = (role: string) => {
    switch (role) {
      case 'admin': return 'Администратор';
      case 'landlord': return 'Арендодатель';
      case 'tenant': return 'Арендатор';
      default: return role;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return styles.roleAdmin;
      case 'landlord': return styles.roleLandlord;
      case 'tenant': return styles.roleTenant;
      default: return '';
    }
  };

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Загрузка...</div>
      </div>
    );
  }

  if (error || !profile) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <p>{error || 'Профиль не найден'}</p>
          <button onClick={() => navigate('/')} className="btn btn-primary">
            Вернуться на главную
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Мой профиль</h1>
        {!isEditing ? (
          <button className={styles.editBtn} onClick={() => setIsEditing(true)}>
            <Edit2 size={18} /> Редактировать
          </button>
        ) : (
          <div className={styles.editActions}>
            <button className={styles.saveBtn} onClick={handleSave} disabled={saveLoading}>
              <Save size={18} /> {saveLoading ? 'Сохранение...' : 'Сохранить'}
            </button>
            <button className={styles.cancelBtn} onClick={() => {
              setIsEditing(false);
              setEditData({ phone: profile.phone || '' });
            }}>
              <X size={18} /> Отмена
            </button>
          </div>
        )}
      </div>

      <div className={styles.content}>
        {/* Аватар */}
        <div className={styles.avatarSection}>
          <div className={styles.avatar}>
            {profile.email ? profile.email[0].toUpperCase() : 'U'}
          </div>
          <div className={styles.roles}>
            {profile.roles.map(role => (
              <span key={role} className={`${styles.roleBadge} ${getRoleColor(role)}`}>
                <Shield size={14} />
                {getRoleName(role)}
              </span>
            ))}
          </div>
        </div>

        {/* Информация */}
        <div className={styles.infoSection}>
          <div className={styles.infoGroup}>
            <label className={styles.infoLabel}>
              <Mail size={18} />
              Email
            </label>
            <div className={styles.infoValue}>{profile.email}</div>
          </div>

          <div className={styles.infoGroup}>
            <label className={styles.infoLabel}>
              <Phone size={18} />
              Телефон
            </label>
            {isEditing ? (
              <input
                type="tel"
                className={styles.editInput}
                value={editData.phone}
                onChange={(e) => setEditData({ ...editData, phone: e.target.value })}
                placeholder="+7 (XXX) XXX-XX-XX"
              />
            ) : (
              <div className={styles.infoValue}>
                {profile.phone || <span className={styles.notSpecified}>Не указан</span>}
              </div>
            )}
          </div>

          <div className={styles.infoGroup}>
            <label className={styles.infoLabel}>
              <Calendar size={18} />
              Дата регистрации
            </label>
            <div className={styles.infoValue}>
              {profile.registration_date
                ? new Date(profile.registration_date).toLocaleDateString('ru-RU')
                : 'Не указана'}
            </div>
          </div>

          <div className={styles.infoGroup}>
            <label className={styles.infoLabel}>
              <User size={18} />
              Статус
            </label>
            <div className={`${styles.infoValue} ${profile.is_active ? styles.active : styles.inactive}`}>
              {profile.is_active ? 'Активен' : 'Неактивен'}
            </div>
          </div>
        </div>

        {/* Дополнительная информация для арендодателя */}
        {profile.roles.includes('landlord') && (
          <div className={styles.extraSection}>
            <h3 className={styles.extraTitle}>Информация арендодателя</h3>
            <div className={styles.extraContent}>
              <p>Здесь будет информация о ваших объявлениях и договорах</p>
              <button 
                className={styles.myPropertiesBtn}
                onClick={() => navigate('/my-properties')}
              >
                Мои объявления
              </button>
            </div>
          </div>
        )}

        {/* Дополнительная информация для арендатора */}
        {profile.roles.includes('tenant') && (
          <div className={styles.extraSection}>
            <h3 className={styles.extraTitle}>Информация арендатора</h3>
            <div className={styles.extraContent}>
              <p>Здесь будет информация о ваших договорах аренды</p>
              <button 
                className={styles.myPropertiesBtn}
                onClick={() => navigate('/my-rentals')}
              >
                Мои аренды
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}