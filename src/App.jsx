import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [books, setBooks] = useState([]);
  const [newBook, setNewBook] = useState({
    title: '',
    author: '',
    isbn: '',
    pageCount: '',
    coverImageUrl: ''
  });
  const [isFormExpanded, setIsFormExpanded] = useState(true);
  const [activeTab, setActiveTab] = useState('all');

  // Загрузка из localStorage
  useEffect(() => {
    const savedBooks = localStorage.getItem('bookshelf');
    if (savedBooks) {
      setBooks(JSON.parse(savedBooks));
    }
  }, []);

  // Сохранение в localStorage
  useEffect(() => {
    localStorage.setItem('bookshelf', JSON.stringify(books));
  }, [books]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewBook(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddBook = (e) => {
    e.preventDefault();
    if (!newBook.title.trim()) {
      alert('Введите название книги');
      document.getElementById('title')?.focus();
      return;
    }

    if (!newBook.author.trim()) {
      alert('Введите автора');
      document.getElementById('author')?.focus();
      return;
    }

    const bookToAdd = {
      id: Date.now(),
      title: newBook.title.trim(),
      author: newBook.author.trim(),
      isbn: newBook.isbn.trim() || null,
      pageCount: newBook.pageCount ? parseInt(newBook.pageCount) : null,
      coverImageUrl: newBook.coverImageUrl.trim() || null,
      read: false,
      addedDate: new Date().toLocaleDateString('ru-RU'),
      progress: 0
    };

    setBooks(prev => [bookToAdd, ...prev]);

    // Сброс формы
    setNewBook({
      title: '',
      author: '',
      isbn: '',
      pageCount: '',
      coverImageUrl: ''
    });

    // Показать уведомление
    showNotification(`Книга "${bookToAdd.title}" добавлена!`);
  };

  const handleMarkRead = (id) => {
    setBooks(prev => prev.map(book =>
      book.id === id ? { ...book, read: !book.read } : book
    ));
  };

  const handleDeleteBook = (id) => {
    const book = books.find(b => b.id === id);
    if (book && window.confirm(`Удалить "${book.title}"?`)) {
      setBooks(prev => prev.filter(book => book.id !== id));
      showNotification(`"${book.title}" удалена`);
    }
  };

  const handleUpdateProgress = (id, progress) => {
    setBooks(prev => prev.map(book =>
      book.id === id ? { ...book, progress } : book
    ));
  };

  // Статистика
  const stats = {
    total: books.length,
    read: books.filter(book => book.read).length,
    unread: books.filter(book => !book.read).length,
    reading: books.filter(book => book.progress > 0 && book.progress < 100).length,
    totalPages: books.reduce((sum, book) => sum + (book.pageCount || 0), 0),
    avgProgress: books.length > 0
      ? Math.round(books.reduce((sum, book) => sum + book.progress, 0) / books.length)
      : 0
  };

  // Фильтрация книг по вкладкам
  const filteredBooks = books.filter(book => {
    switch (activeTab) {
      case 'reading':
        return book.progress > 0 && book.progress < 100;
      case 'read':
        return book.read || book.progress === 100;
      case 'unread':
        return !book.read && book.progress === 0;
      default:
        return true;
    }
  });

  const showNotification = (message) => {
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    document.body.appendChild(notification);
    setTimeout(() => {
      notification.classList.add('hide');
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, 3000);
  };

  return (
    <div className="App">
      {/* Навигация */}
      <nav className="navbar">
        <div className="nav-brand">
          <i className="fas fa-book-open"></i>
          <h1>Книжная полка</h1>
        </div>
        
        <div className="nav-tabs">
          <button 
            className={`tab ${activeTab === 'all' ? 'active' : ''}`}
            onClick={() => setActiveTab('all')}
          >
            <i className="fas fa-book"></i>
            Все книги
            <span className="tab-count">{books.length}</span>
          </button>
          
          <button 
            className={`tab ${activeTab === 'reading' ? 'active' : ''}`}
            onClick={() => setActiveTab('reading')}
          >
            <i className="fas fa-book-reader"></i>
            Читаю
            <span className="tab-count">{stats.reading}</span>
          </button>
          
          <button 
            className={`tab ${activeTab === 'read' ? 'active' : ''}`}
            onClick={() => setActiveTab('read')}
          >
            <i className="fas fa-check-circle"></i>
            Прочитано
            <span className="tab-count">{stats.read}</span>
          </button>
          
          <button 
            className={`tab ${activeTab === 'unread' ? 'active' : ''}`}
            onClick={() => setActiveTab('unread')}
          >
            <i className="fas fa-clock"></i>
            К прочтению
            <span className="tab-count">{stats.unread}</span>
          </button>
        </div>
        
        <div className="nav-stats">
          <div className="stat-badge">
            <i className="fas fa-book"></i>
            <span>{stats.total}</span>
          </div>
          <div className="stat-badge">
            <i className="fas fa-check"></i>
            <span>{stats.read}</span>
          </div>
        </div>
      </nav>

      {/* Основной контент */}
      <div className="main-container">
        {/* Левая колонка - форма */}
        <div className="left-panel">
          <div className="card">
            <div className="card-header">
              <h2>
                <i className="fas fa-plus-circle"></i>
                Добавить новую книгу
              </h2>
              <button 
                className="toggle-btn"
                onClick={() => setIsFormExpanded(!isFormExpanded)}
              >
                <i className={`fas fa-chevron-${isFormExpanded ? 'up' : 'down'}`}></i>
              </button>
            </div>
            
            {isFormExpanded && (
              <form onSubmit={handleAddBook} className="add-form">
                <div className="form-group">
                  <label>
                    <span className="label-text">Название</span>
                    <span className="required">*</span>
                  </label>
                  <input
                    id="title"
                    type="text"
                    name="title"
                    value={newBook.title}
                    onChange={handleInputChange}
                    placeholder="Введите название книги"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>
                    <span className="label-text">Автор</span>
                    <span className="required">*</span>
                  </label>
                  <input
                    id="author"
                    type="text"
                    name="author"
                    value={newBook.author}
                    onChange={handleInputChange}
                    placeholder="Введите автора"
                    required
                  />
                </div>
                
                
                  <div className="form-group">
                    <label>
                      <span className="label-text">ISBN</span>
                      <span className="optional">необязательно</span>
                    </label>
                    <input
                      type="text"
                      name="isbn"
                      value={newBook.isbn}
                      onChange={handleInputChange}
                      placeholder="978-5-17-090646-3"
                    />
                  </div>
                  
                  <div className="form-group">
                    <label>
                      <span className="label-text">Страниц</span>
                      <span className="optional">необязательно</span>
                    </label>
                    <input
                      type="number"
                      name="pageCount"
                      value={newBook.pageCount}
                      onChange={handleInputChange}
                      placeholder="480"
                    />
                  </div>
                
                
                <div className="form-group">
                  <label>
                    <span className="label-text">URL обложки</span>
                    <span className="optional">необязательно</span>
                  </label>
                  <input
                    type="url"
                    name="coverImageUrl"
                    value={newBook.coverImageUrl}
                    onChange={handleInputChange}
                    placeholder="https://example.com/cover.jpg"
                  />
                </div>
                
                <button type="submit" className="add-btn">
                  <i className="fas fa-book-medical"></i>
                  Добавить книгу
                </button>
              </form>
            )}
          </div>

          {/* Советы */}
          <div className="card tips-card">
            <div className="card-header">
              <h2>
                <i className="fas fa-lightbulb"></i>
                Советы
              </h2>
            </div>
            <div className="tips-list">
              <div className="tip">
                <i className="fas fa-barcode"></i>
                <div>
                  <strong>Используйте ISBN</strong>
                  <p>Для точного поиска книг</p>
                </div>
              </div>
              <div className="tip">
                <i className="fas fa-check-double"></i>
                <div>
                  <strong>Отмечайте прочитанное</strong>
                  <p>Для удобства учета</p>
                </div>
              </div>
              <div className="tip">
                <i className="fas fa-images"></i>
                <div>
                  <strong>Добавляйте обложки</strong>
                  <p>Для визуального оформления</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Центральная колонка - книги */}
        <div className="center-panel">
          <div className="books-header">
            <h2>
              {activeTab === 'all' && 'Все книги'}
              {activeTab === 'reading' && 'Читаю сейчас'}
              {activeTab === 'read' && 'Прочитанные книги'}
              {activeTab === 'unread' && 'К прочтению'}
              <span className="books-count">{filteredBooks.length}</span>
            </h2>
            <div className="stats-badge">
              <span>Прогресс: {stats.avgProgress}%</span>
            </div>
          </div>
          
          {filteredBooks.length === 0 ? (
            <div className="empty-books">
              <div className="empty-icon">
                <i className="fas fa-book-open"></i>
              </div>
              <h3>Книг не найдено</h3>
              <p>{books.length === 0 
                ? 'Добавьте свою первую книгу, используя форму слева' 
                : 'Попробуйте другую категорию'}
              </p>
            </div>
          ) : (
            <div className="books-grid">
              {filteredBooks.map(book => (
                <div key={book.id} className="book-card">
                  <div className="book-cover">
                    {book.coverImageUrl ? (
                      <img 
                        src={book.coverImageUrl} 
                        alt={book.title}
                        onError={(e) => {
                          e.target.style.display = 'none';
                          e.target.nextElementSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div 
                      className="cover-placeholder"
                      style={{ display: book.coverImageUrl ? 'none' : 'flex' }}
                    >
                      <i className="fas fa-book"></i>
                    </div>
                    {book.read && (
                      <div className="read-badge">
                        <i className="fas fa-check"></i>
                      </div>
                    )}
                  </div>
                  
                  <div className="book-info">
                    <div className="book-header">
                      <h3 className="book-title">{book.title}</h3>
                      <button 
                        className="delete-btn"
                        onClick={() => handleDeleteBook(book.id)}
                        title="Удалить"
                      >
                        <i className="fas fa-times"></i>
                      </button>
                    </div>
                    
                    <p className="book-author">
                      <i className="fas fa-user-edit"></i>
                      {book.author}
                    </p>
                    
                    <div className="book-meta">
                      {book.isbn && (
                        <span className="meta">
                          <i className="fas fa-barcode"></i>
                          {book.isbn}
                        </span>
                      )}
                      {book.pageCount && (
                        <span className="meta">
                          <i className="fas fa-file-alt"></i>
                          {book.pageCount} стр.
                        </span>
                      )}
                      <span className="meta date">
                        <i className="fas fa-calendar"></i>
                        {book.addedDate}
                      </span>
                    </div>
                    
                    <div className="progress-section">
                      <div className="progress-labels">
                        <span>Прогресс</span>
                        <span>{book.progress}%</span>
                      </div>
                      <div className="progress-bar">
                        <div 
                          className="progress-fill"
                          style={{ width: `${book.progress}%` }}
                        ></div>
                      </div>
                      <div className="progress-buttons">
                        {[0, 25, 50, 75, 100].map(value => (
                          <button
                            key={value}
                            className={`progress-btn ${book.progress === value ? 'active' : ''}`}
                            onClick={() => handleUpdateProgress(book.id, value)}
                          >
                            {value}%
                          </button>
                        ))}
                      </div>
                    </div>
                    
                    <div className="book-actions">
                      <button 
                        className={`action-btn ${book.read ? 'read' : 'unread'}`}
                        onClick={() => handleMarkRead(book.id)}
                      >
                        <i className={`fas ${book.read ? 'fa-check-circle' : 'fa-circle'}`}></i>
                        {book.read ? 'Прочитано' : 'Не прочитано'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Правая колонка - статистика */}
        <div className="right-panel">
          <div className="card stats-card">
            <div className="card-header">
              <h2>
                <i className="fas fa-chart-bar"></i>
                Статистика
              </h2>
            </div>
            
            <div className="stats-grid">
              <div className="stat-item">
                <div className="stat-icon">
                  <i className="fas fa-book"></i>
                </div>
                <div className="stat-info">
                  <div className="stat-value">{stats.total}</div>
                  <div className="stat-label">Всего книг</div>
                </div>
              </div>
              
              <div className="stat-item">
                <div className="stat-icon">
                  <i className="fas fa-check-circle"></i>
                </div>
                <div className="stat-info">
                  <div className="stat-value">{stats.read}</div>
                  <div className="stat-label">Прочитано</div>
                </div>
              </div>
              
              <div className="stat-item">
                <div className="stat-icon">
                  <i className="fas fa-clock"></i>
                </div>
                <div className="stat-info">
                  <div className="stat-value">{stats.unread}</div>
                  <div className="stat-label">К прочтению</div>
                </div>
              </div>
              
              <div className="stat-item">
                <div className="stat-icon">
                  <i className="fas fa-book-reader"></i>
                </div>
                <div className="stat-info">
                  <div className="stat-value">{stats.reading}</div>
                  <div className="stat-label">В процессе</div>
                </div>
              </div>
            </div>
            
            <div className="stats-details">
              <div className="detail-item">
                <span className="detail-label">Всего страниц:</span>
                <span className="detail-value">{stats.totalPages}</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">Средний прогресс:</span>
                <span className="detail-value">{stats.avgProgress}%</span>
              </div>
            </div>
          </div>
          
          <div className="card recent-card">
            <div className="card-header">
              <h2>
                <i className="fas fa-history"></i>
                Недавние
              </h2>
            </div>
            <div className="recent-list">
              {books.slice(0, 3).map(book => (
                <div key={book.id} className="recent-item">
                  <div className="recent-cover">
                    {book.coverImageUrl ? (
                      <img src={book.coverImageUrl} alt={book.title} />
                    ) : (
                      <div className="cover-small">
                        <i className="fas fa-book"></i>
                      </div>
                    )}
                  </div>
                  <div className="recent-info">
                    <h4>{book.title}</h4>
                    <p>{book.author}</p>
                    <div className="recent-meta">
                      <span className={`status ${book.read ? 'read' : 'unread'}`}>
                        {book.read ? 'Прочитано' : 'В процессе'}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
              {books.length === 0 && (
                <p className="no-recent">Нет недавних книг</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;