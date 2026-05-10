import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Home, LogIn, LogOut, User, ChevronDown, Settings, Building2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styles from './Header.module.css';
import React from 'react';

export default function Header() {
  const location = useLocation();
  const navigate = useNavigate();
  const { isAuthenticated, email, roles, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = React.useState(false);

  const navItems = [
    { path: '/', label: 'Главная' },
    { path: '/catalog', label: 'Каталог' },
    { path: '/mortgage', label: 'Ипотека' },
    { path: '/blog', label: 'Блог' },
    { path: '/analytics', label: 'Аналитика' },
  ];

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsDropdownOpen(false);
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
      <div className={`container ${styles.inner}`}>
        <Link to="/" className={styles.logo}>
          <Home size={28} />
          <span>Недвижимость.РФ</span>
        </Link>
        
        <nav className={styles.nav}>
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`${styles.navLink} ${location.pathname === item.path ? styles.active : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        
        <div className={styles.auth}>
          {isAuthenticated ? (
            <div className={styles.userMenu}>
              <button 
                className={styles.userBtn}
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <div className={styles.userAvatar}>
                  {getUserInitial()}
                </div>
                <div className={styles.userInfo}>
                  <span className={styles.userEmail}>{email}</span>
                  <span className={styles.userRole}>{getRoleName()}</span>
                </div>
                <ChevronDown size={16} className={isDropdownOpen ? styles.chevronUp : ''} />
              </button>

              {isDropdownOpen && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <div className={styles.dropdownAvatar}>{getUserInitial()}</div>
                    <div>
                      <div className={styles.dropdownEmail}>{email}</div>
                      <div className={styles.dropdownRole}>{getRoleName()}</div>
                    </div>
                  </div>
                  <div className={styles.dropdownDivider} />
                  <button 
                    className={styles.dropdownItem} 
                    onClick={() => {
                      navigate('/profile');
                      setIsDropdownOpen(false);
                    }}
                  >
                    <User size={18} />
                    <span>Профиль</span>
                  </button>
                  {roles.includes('landlord') && (
                    <button 
                      className={styles.dropdownItem} 
                      onClick={() => {
                        navigate('/my-properties');
                        setIsDropdownOpen(false);
                      }}
                    >
                      <Building2 size={18} />
                      <span>Мои объявления</span>
                    </button>
                  )}
                  {roles.includes('admin') && (
                    <button 
                      className={styles.dropdownItem} 
                      onClick={() => {
                        navigate('/admin');
                        setIsDropdownOpen(false);
                      }}
                    >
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
            <Link to="/login" className={`btn btn-primary ${styles.loginBtn}`}>
              <LogIn size={16} /> Войти
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}