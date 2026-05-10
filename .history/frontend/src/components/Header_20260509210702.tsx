import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Menu, X, User, LogOut, Settings, Home, Building2, Calculator, BookOpen, BarChart3, Star, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styles from './Header.module.css';

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const { isAuthenticated, email, roles, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsUserMenuOpen(false);
  };

  const getRoleName = () => {
    if (roles.includes('admin')) return 'Администратор';
    if (roles.includes('landlord')) return 'Арендодатель';
    if (roles.includes('tenant')) return 'Арендатор';
    return 'Гость';
  };

  const getUserInitial = () => {
    if (email) return email[0].toUpperCase();
    return '?';
  };

  return (
    <header className={styles.header}>
      <div className={`container ${styles.container}`}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          <Building2 size={28} />
          <span>Недвижимость.РФ</span>
        </Link>

        {/* Desktop Navigation */}
        <nav className={styles.nav}>
          <Link to="/" className={styles.navLink}>Главная</Link>
          <Link to="/catalog" className={styles.navLink}>Каталог</Link>
          <Link to="/mortgage" className={styles.navLink}>Ипотека</Link>
          <Link to="/blog" className={styles.navLink}>Блог</Link>
          <Link to="/analytics" className={styles.navLink}>Аналитика</Link>
          <Link to="/reviews" className={styles.navLink}>Отзывы</Link>
        </nav>

        {/* User Area */}
        <div className={styles.userArea}>
          {isAuthenticated ? (
            <div className={styles.userMenu}>
              <button 
                className={styles.userBtn}
                onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
              >
                <div className={styles.userAvatar}>
                  {getUserInitial()}
                </div>
                <div className={styles.userInfo}>
                  <span className={styles.userEmail}>{email}</span>
                  <span className={styles.userRole}>{getRoleName()}</span>
                </div>
                <ChevronDown size={16} className={isUserMenuOpen ? styles.chevronUp : ''} />
              </button>

              {isUserMenuOpen && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <div className={styles.dropdownAvatar}>{getUserInitial()}</div>
                    <div>
                      <div className={styles.dropdownEmail}>{email}</div>
                      <div className={styles.dropdownRole}>{getRoleName()}</div>
                    </div>
                  </div>
                  <div className={styles.dropdownDivider} />
                  <button className={styles.dropdownItem} onClick={() => navigate('/profile')}>
                    <User size={18} />
                    <span>Профиль</span>
                  </button>
                  {roles.includes('landlord') && (
                    <button className={styles.dropdownItem} onClick={() => navigate('/my-properties')}>
                      <Home size={18} />
                      <span>Мои объявления</span>
                    </button>
                  )}
                  {roles.includes('admin') && (
                    <button className={styles.dropdownItem} onClick={() => navigate('/admin')}>
                      <Settings size={18} />
                      <span>Админ панель</span>
                    </button>
                  )}
                  <div className={styles.dropdownDivider} />
                  <button className={`${styles.dropdownItem} ${styles.logoutItem}`} onClick={handleLogout}>
                    <LogOut size={18} />
                    <span>Выйти</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.authButtons}>
              <Link to="/login" className="btn btn-outline">Войти</Link>
              <Link to="/register" className="btn btn-primary">Регистрация</Link>
            </div>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button className={styles.mobileBtn} onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className={styles.mobileMenu}>
          <nav className={styles.mobileNav}>
            <Link to="/" onClick={() => setIsMenuOpen(false)}>Главная</Link>
            <Link to="/catalog" onClick={() => setIsMenuOpen(false)}>Каталог</Link>
            <Link to="/mortgage" onClick={() => setIsMenuOpen(false)}>Ипотека</Link>
            <Link to="/blog" onClick={() => setIsMenuOpen(false)}>Блог</Link>
            <Link to="/analytics" onClick={() => setIsMenuOpen(false)}>Аналитика</Link>
            <Link to="/reviews" onClick={() => setIsMenuOpen(false)}>Отзывы</Link>
          </nav>
          {!isAuthenticated && (
            <div className={styles.mobileAuth}>
              <Link to="/login" className="btn btn-outline" onClick={() => setIsMenuOpen(false)}>Войти</Link>
              <Link to="/register" className="btn btn-primary" onClick={() => setIsMenuOpen(false)}>Регистрация</Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}