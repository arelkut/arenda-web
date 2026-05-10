import { useEffect, useState } from 'react';
import { Clock, User, Tag } from 'lucide-react';
import { api, type BlogPost } from '../services/api';
import styles from './Blog.module.css';

export default function Blog() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPosts();
  }, []);

  const loadPosts = async () => {
    try {
      const data = await api.getBlogPosts();
      setPosts(data);
    } catch (error) {
      console.error('Error loading blog posts:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className={styles.page}>
        <div className="container">
          <div className={styles.loading}>Загрузка...</div>
        </div>
      </div>
    );
  }

  const featuredPost = posts.find(p => p.is_featured);
  const otherPosts = posts.filter(p => !p.is_featured);

  return (
    <div className={styles.page}>
      <div className="container">
        <h1 className={styles.title}>Блог о недвижимости</h1>
        <p className={styles.subtitle}>Полезные статьи, аналитика и советы экспертов</p>

        {/* Главная статья */}
        {featuredPost && (
          <div className={`${styles.featuredCard} card`}>
            <div className={styles.featuredImage}>
              <img src={featuredPost.image_url} alt={featuredPost.title} />
              <span className={styles.category}><Tag size={12} /> {featuredPost.category}</span>
            </div>
            <div className={styles.featuredContent}>
              <h2 className={styles.featuredTitle}>{featuredPost.title}</h2>
              <p className={styles.featuredExcerpt}>{featuredPost.excerpt}</p>
              <div className={styles.articleMeta}>
                <span><User size={14} /> {featuredPost.author}</span>
                <span><Clock size={14} /> {featuredPost.read_time} мин</span>
                <span>{new Date(featuredPost.date).toLocaleDateString('ru-RU')}</span>
              </div>
            </div>
          </div>
        )}

        {/* Сетка статей */}
        <div className={styles.grid}>
          {otherPosts.map((post) => (
            <div key={post.id} className={`card ${styles.article}`}>
              <div className={styles.articleImage}>
                <img src={post.image_url} alt={post.title} />
                <span className={styles.category}><Tag size={12} /> {post.category}</span>
              </div>
              <div className={styles.articleBody}>
                <h3 className={styles.articleTitle}>{post.title}</h3>
                <p className={styles.articleExcerpt}>{post.excerpt}</p>
                <div className={styles.articleMeta}>
                  <span><User size={14} /> {post.author}</span>
                  <span><Clock size={14} /> {post.read_time} мин</span>
                  <span>{new Date(post.date).toLocaleDateString('ru-RU')}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}