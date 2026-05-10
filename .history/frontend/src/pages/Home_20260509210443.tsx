import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Calculator, Star, MapPin, ArrowRight, Building2, Home as HomeIcon, Landmark, Users, StarHalf, DollarSign } from 'lucide-react';
import { api } from '../services/api';
import type { Property } from '../services/api';
import styles from './Home.module.css';

export default function Home() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProperties();
  }, []);

  const loadProperties = async () => {
    try {
      setLoading(true);
      const data = await api.getProperties({ size: '6' });
      if (data && Array.isArray(data.items)) {
        setProperties(data.items);
      } else if (Array.isArray(data)) {
        setProperties(data);
      }
    } catch (error) {
      console.error('Ошибка загрузки:', error);
      setProperties([]);
    } finally {
      setLoading(false);
    }
  };

  // Функция для получения главного фото
  const getMainPhoto = (property: Property) => {
    if (property.media && property.media.length > 0) {
      const mainPhoto = property.media.find(m => m.is_main === true);
      return mainPhoto ? mainPhoto.file_path : property.media[0].file_path;
    }
    return null;
  };

  return (
    <div>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={`container ${styles.heroInner}`}>
          <h1 className={styles.heroTitle}>Найдите свой идеальный дом</h1>
          <p className={styles.heroSubtitle}>
            Тысячи объектов недвижимости по всей России. Аренда квартир, домов, коммерческой недвижимости
          </p>
          <Link to="/catalog" className={`btn btn-accent btn-lg ${styles.heroBtn}`}>
            Начать поиск <ArrowRight size={20} />
          </Link>
        </div>
      </section>

      {/* Feature Cards */}
      <section className={`section ${styles.features}`}>
        <div className="container">
          <div className={styles.featGrid}>
            <div className={styles.featCard}>
              <div className={styles.featIcon}><BookOpen size={32} /></div>
              <h3>Полезные статьи</h3>
              <p>Экспертные материалы об ипотеке, ремонте и инвестициях в недвижимость</p>
              <Link to="/blog" className={styles.featLink}>Читать блог <ArrowRight size={16} /></Link>
            </div>
            <div className={styles.featCard}>
              <div className={styles.featIcon}><Calculator size={32} /></div>
              <h3>Калькулятор ипотеки</h3>
              <p>Рассчитайте ежемесячный платёж и подберите лучшую ипотечную программу</p>
              <Link to="/mortgage" className={styles.featLink}>Рассчитать <ArrowRight size={16} /></Link>
            </div>
            <div className={styles.featCard}>
              <div className={styles.featIcon}><Star size={32} /></div>
              <h3>Отзывы клиентов</h3>
              <p>Реальные истории людей, которые нашли свой дом с помощью нашего сервиса</p>
              <Link to="/reviews" className={styles.featLink}>Смотреть отзывы <ArrowRight size={16} /></Link>
            </div>
            <div className={styles.featCard}>
              <div className={styles.featIcon}><DollarSign size={32} /></div>
              <h3>Аналитика Рынка</h3>
              <p>Изучайте рынок, смотрите статистику и тренды аренды недвижимости</p>
              <Link to="/analytics" className={styles.featLink}>Открыть аналитику <ArrowRight size={16} /></Link>
            </div>
          </div>
        </div>
      </section>

      {/* Property Types */}
      <section className={styles.types}>
        <div className="container">
          <h2 className="section-title">Типы недвижимости</h2>
          <p className="section-subtitle">Выберите подходящий тип объекта для аренды</p>
          <div className={styles.typesGrid}>
            <Link to="/catalog?type=Квартира" className={styles.typeCard}>
              <Building2 size={40} />
              <h4>Квартиры</h4>
              <span>от 30 000 ₽/мес</span>
            </Link>
            <Link to="/catalog?type=Студия" className={styles.typeCard}>
              <HomeIcon size={40} />
              <h4>Студии</h4>
              <span>от 25 000 ₽/мес</span>
            </Link>
            <Link to="/catalog?type=Дом" className={styles.typeCard}>
              <Landmark size={40} />
              <h4>Дома</h4>
              <span>от 60 000 ₽/мес</span>
            </Link>
            <Link to="/catalog?type=Коммерческая" className={styles.typeCard}>
              <Users size={40} />
              <h4>Коммерческая</h4>
              <span>от 80 000 ₽/мес</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Latest Properties */}
      <section className="section">
        <div className="container">
          <h2 className="section-title">Новые объявления</h2>
          <p className="section-subtitle">Свежие предложения аренды недвижимости</p>
          
          {loading ? (
            <div className={styles.loading}>Загрузка...</div>
          ) : properties.length === 0 ? (
            <div className={styles.empty}>Нет объявлений</div>
          ) : (
            <>
              <div className={styles.propGrid}>
                {properties.map((p) => {
                  const photoUrl = getMainPhoto(p);
                  return (
                    <Link to={`/catalog/${p.property_id}`} key={p.property_id} className={`card ${styles.propCard}`}>
                      <div className={styles.propImage}>
                        {photoUrl ? (
                          <img 
                            src={photoUrl} 
                            alt={p.title}
                            className={styles.propImg}
                            onError={(e) => {
                              (e.target as HTMLImageElement).style.display = 'none';
                              const parent = (e.target as HTMLImageElement).parentElement;
                              if (parent) {
                                parent.style.backgroundColor = '#f3f4f6';
                                parent.style.display = 'flex';
                                parent.style.alignItems = 'center';
                                parent.style.justifyContent = 'center';
                                const noPhotoDiv = document.createElement('div');
                                noPhotoDiv.innerText = 'Нет фото';
                                noPhotoDiv.style.color = '#9ca3af';
                                parent.appendChild(noPhotoDiv);
                              }
                            }}
                          />
                        ) : (
                          <div className={styles.noPhoto}>Нет фото</div>
                        )}
                        <span className={styles.propType}>{p.property_type}</span>
                      </div>
                      <div className={styles.propBody}>
                        <h4 className={styles.propTitle}>{p.title}</h4>
                        <div className={styles.propAddress}><MapPin size={14} /> {p.city}, {p.address}</div>
                        <div className={styles.propMeta}>
                          {p.rooms && <span>{p.rooms} комн.</span>}
                          <span>{p.area} м²</span>
                          {p.floor && <span>{p.floor}/{p.total_floors} эт.</span>}
                        </div>
                        <div className={styles.propPrice}>{Number(p.price).toLocaleString('ru-RU')} ₽/мес</div>
                      </div>
                    </Link>
                  );
                })}
              </div>
              <div className={styles.propMore}>
                <Link to="/catalog" className="btn btn-outline btn-lg">Смотреть все объявления <ArrowRight size={18} /></Link>
              </div>
            </>
          )}
        </div>
      </section>

      {/* Stats */}
      <section className={styles.stats}>
        <div className="container">
          <div className={styles.statsGrid}>
            <div className={styles.statItem}>
              <div className={styles.statNum}>100K+</div>
              <div className={styles.statLabel}>Объектов в базе</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statNum}>25K+</div>
              <div className={styles.statLabel}>Довольных клиентов</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statNum}>15+</div>
              <div className={styles.statLabel}>Лет на рынке</div>
            </div>
            <div className={styles.statItem}>
              <div className={styles.statNum}>4.9</div>
              <div className={styles.statLabel}>Средний рейтинг</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}