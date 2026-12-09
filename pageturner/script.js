let searchText = '';
let selectedGenre = 'all';
let savedBooks = JSON.parse(localStorage.getItem('pageturner-list') || '{}');

function select(element) {
  return document.querySelector(element);
}

function saveReadingList() {
  localStorage.setItem('pageturner-list', JSON.stringify(savedBooks));
}

function showMessage(message) {
  const toast = select('#toast');
  toast.textContent = message;
  toast.classList.add('show');

  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(function () {
    toast.classList.remove('show');
  }, 2200);
}

function getBooksToShow() {
  const matchingBooks = [];
  const search = searchText.toLowerCase();

  books.forEach(function (book) {
    const bookText = `${book.title} ${book.author} ${book.description}`.toLowerCase();
    const matchesSearch = bookText.includes(search);
    const matchesGenre = selectedGenre === 'all' || book.genre === selectedGenre;

    if (matchesSearch && matchesGenre) {
      matchingBooks.push(book);
    }
  });

  return matchingBooks;
}

function getProgress() {
  const savedList = Object.values(savedBooks);
  const completedBooks = savedList.filter(function (book) {
    return book.status === 'completed';
  });

  if (savedList.length === 0) return 0;
  return Math.round((completedBooks.length / savedList.length) * 100);
}

function createBookCard(book) {
  const saved = savedBooks[book.id];
  const buttonText = saved ? 'Saved ✓' : 'Add to list';
  const savedClass = saved ? 'saved' : '';

  return `<article class="book-card">
    <div class="cover" style="--cover:${book.color}">
      <span class="cover-mark" aria-hidden="true">${book.mark}</span>
      <span class="genre-tag">${book.genre}</span>
    </div>
    <div class="card-body">
      <h3>${book.title}</h3>
      <p class="author">${book.author}</p>
      <p class="description">${book.description}</p>
      <div class="card-actions">
        <button class="save-button ${savedClass}" data-save="${book.id}" type="button">${buttonText}</button>
        <span>${book.genre}</span>
      </div>
    </div>
  </article>`;
}

function displayBooks() {
  const matchingBooks = getBooksToShow();
  const cards = matchingBooks.map(function (book) {
    return createBookCard(book);
  });

  select('#book-grid').innerHTML = cards.join('');
  select('#empty-state').hidden = matchingBooks.length > 0;

  const word = matchingBooks.length === 1 ? 'book' : 'books';
  select('#results-summary').textContent = `${matchingBooks.length} ${word} to explore`;
}

function createSavedCard(book) {
  const status = savedBooks[book.id].status;

  return `<article class="book-card">
    <div class="cover" style="--cover:${book.color}">
      <span class="cover-mark" aria-hidden="true">${book.mark}</span>
    </div>
    <div class="card-body">
      <h3>${book.title}</h3>
      <p class="author">${book.author}</p>
      <label class="sr-only" for="status-${book.id}">Reading status for ${book.title}</label>
      <select class="status-select" id="status-${book.id}" data-status="${book.id}">
        <option value="not-started" ${status === 'not-started' ? 'selected' : ''}>Not started</option>
        <option value="reading" ${status === 'reading' ? 'selected' : ''}>Reading</option>
        <option value="completed" ${status === 'completed' ? 'selected' : ''}>Completed</option>
      </select>
    </div>
  </article>`;
}

function displayReadingList() {
  const saved = books.filter(function (book) {
    return savedBooks[book.id];
  });
  const cards = saved.map(function (book) {
    return createSavedCard(book);
  });
  const progress = getProgress();
  const word = saved.length === 1 ? 'book' : 'books';

  if (cards.length === 0) {
    select('#saved-grid').innerHTML = '<p class="empty-state">Your shelf is waiting for its first story. Add a recommendation to get started.</p>';
  } else {
    select('#saved-grid').innerHTML = cards.join('');
  }

  select('#list-summary').textContent = `${saved.length} ${word} saved`;
  select('#list-progress-bar').style.width = `${progress}%`;
  select('#list-progress-label').textContent = saved.length ? `${progress}% complete across your shelf.` : 'No books saved yet.';
  select('#nav-count').textContent = saved.length;
  select('#progress-percent').textContent = `${progress}%`;
}

function changeView(viewName) {
  document.querySelectorAll('.view').forEach(function (view) {
    view.hidden = view.id !== viewName;
  });

  document.querySelectorAll('.nav-link').forEach(function (link) {
    link.classList.toggle('active', link.dataset.view === viewName);
  });

  if (viewName === 'reading-list') displayReadingList();
}

function toggleDarkMode() {
  const button = select('#theme-toggle');
  const isDark = document.body.classList.toggle('dark');

  localStorage.setItem('pageturner-dark', isDark);
  button.setAttribute('aria-pressed', isDark);
  button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}

select('#search-form').addEventListener('input', function (event) {
  if (event.target.id === 'search-input') searchText = event.target.value;
  if (event.target.id === 'genre-filter') selectedGenre = event.target.value;
  displayBooks();
});

select('#search-form').addEventListener('reset', function () {
  setTimeout(function () {
    searchText = '';
    selectedGenre = 'all';
    displayBooks();
  }, 0);
});

select('#book-grid').addEventListener('click', function (event) {
  const button = event.target.closest('[data-save]');
  if (!button) return;

  const bookId = button.dataset.save;
  if (savedBooks[bookId]) {
    delete savedBooks[bookId];
    showMessage('Removed from your reading list.');
  } else {
    savedBooks[bookId] = { status: 'not-started' };
    showMessage('Added to your reading list.');
  }

  saveReadingList();
  displayBooks();
  displayReadingList();
});

select('#saved-grid').addEventListener('change', function (event) {
  const statusSelect = event.target.closest('[data-status]');
  if (!statusSelect) return;

  savedBooks[statusSelect.dataset.status].status = statusSelect.value;
  saveReadingList();
  displayReadingList();
  displayBooks();
  showMessage('Reading progress updated.');
});

document.querySelectorAll('[data-view]').forEach(function (button) {
  button.addEventListener('click', function () {
    changeView(button.dataset.view);
  });
});

select('#theme-toggle').addEventListener('click', toggleDarkMode);

const darkModeSaved = localStorage.getItem('pageturner-dark') === 'true';
document.body.classList.toggle('dark', darkModeSaved);
select('#theme-toggle').setAttribute('aria-pressed', darkModeSaved);
select('#theme-toggle').setAttribute('aria-label', darkModeSaved ? 'Switch to light mode' : 'Switch to dark mode');

displayBooks();
displayReadingList();

// Open Library catalog. This is a public browser-safe API; no local server or database is needed.
let openLibraryBooks = [];

function escapeHtml(value) {
  return String(value || '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
}

function createOpenLibraryBookCard(book) {
  const saved = savedBooks[book.id];
  const cover = book.coverUrl ? `<img src="${book.coverUrl}" alt="" loading="lazy">` : '<span class="cover-mark" aria-hidden="true">✦</span>';
  return `<article class="book-card"><div class="cover" style="--cover:#568aa5">${cover}<span class="genre-tag">${escapeHtml(book.genre)}</span></div>
    <div class="card-body"><h3>${escapeHtml(book.title)}</h3><p class="author">${escapeHtml(book.author)}</p>
      <p class="description">${book.year ? `First published ${book.year}` : 'Publication year unavailable'}</p>
      <div class="card-actions"><button class="save-button ${saved ? 'saved' : ''}" data-save="${escapeHtml(book.id)}" type="button">${saved ? 'Saved ✓' : 'Add to list'}</button><span>Open Library</span></div>
    </div></article>`;
}

function displayBooks() {
  select('#book-grid').innerHTML = openLibraryBooks.map(createOpenLibraryBookCard).join('');
  select('#empty-state').hidden = openLibraryBooks.length > 0;
  const word = openLibraryBooks.length === 1 ? 'book' : 'books';
  select('#results-summary').textContent = `${openLibraryBooks.length} ${word} from Open Library`;
}

function displayReadingList() {
  const saved = openLibraryBooks.filter(book => savedBooks[book.id]);
  const cards = saved.map(book => `<article class="book-card"><div class="cover" style="--cover:#568aa5"><span class="cover-mark">✦</span></div>
    <div class="card-body"><h3>${escapeHtml(book.title)}</h3><p class="author">${escapeHtml(book.author)}</p>
      <label class="sr-only" for="status-${escapeHtml(book.id)}">Reading status for ${escapeHtml(book.title)}</label>
      <select class="status-select" id="status-${escapeHtml(book.id)}" data-status="${escapeHtml(book.id)}">
        <option value="not-started" ${savedBooks[book.id].status === 'not-started' ? 'selected' : ''}>Not started</option>
        <option value="reading" ${savedBooks[book.id].status === 'reading' ? 'selected' : ''}>Reading</option>
        <option value="completed" ${savedBooks[book.id].status === 'completed' ? 'selected' : ''}>Completed</option>
      </select></div></article>`);
  const progress = getProgress();
  select('#saved-grid').innerHTML = cards.length ? cards.join('') : '<p class="empty-state">Your shelf is waiting for its first story. Add a book to get started.</p>';
  select('#list-summary').textContent = `${saved.length} ${saved.length === 1 ? 'book' : 'books'} saved`;
  select('#list-progress-bar').style.width = `${progress}%`;
  select('#list-progress-label').textContent = saved.length ? `${progress}% complete across your shelf.` : 'No books saved yet.';
  select('#nav-count').textContent = Object.keys(savedBooks).length;
  select('#progress-percent').textContent = `${progress}%`;
}

async function loadOpenLibraryBooks() {
  const query = searchText.trim() || 'subject:fiction';
  const params = new URLSearchParams({ q: query, limit: '30', fields: 'key,title,author_name,first_publish_year,cover_i,subject' });
  try {
    const response = await fetch(`https://openlibrary.org/search.json?${params}`);
    if (!response.ok) throw new Error('Open Library request failed');
    const data = await response.json();
    openLibraryBooks = data.docs.map(doc => ({
      id: doc.key,
      title: doc.title || 'Untitled',
      author: (doc.author_name || ['Unknown author']).join(', '),
      year: doc.first_publish_year,
      genre: selectedGenre === 'all' ? 'Book' : selectedGenre,
      coverUrl: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : ''
    }));
    displayBooks();
    displayReadingList();
  } catch (error) {
    openLibraryBooks = [];
    select('#book-grid').innerHTML = '';
    select('#empty-state').hidden = false;
    select('#results-summary').textContent = 'Could not connect to Open Library.';
  }
}

select('#search-form').addEventListener('input', function () {
  clearTimeout(loadOpenLibraryBooks.timer);
  loadOpenLibraryBooks.timer = setTimeout(loadOpenLibraryBooks, 300);
});

select('#search-form').addEventListener('reset', function () {
  setTimeout(function () {
    searchText = '';
    selectedGenre = 'all';
    loadOpenLibraryBooks();
  }, 0);
});

loadOpenLibraryBooks();
