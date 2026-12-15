// Get all books, then put them in alphabetical order.
let books = libraryKayPlus.books
  .concat(libraryKayPlus.databaseBooks)
  .sort(function (firstBook, secondBook) {
    return firstBook.title.localeCompare(secondBook.title);
  });

// These variables remember the current search and saved books.
let searchText = '';
let selectedGenre = 'all';
let savedBooks = JSON.parse(localStorage.getItem('pageturner-list') || '{}');

// These colors are used for the different book genres.
const genreColors = {
  Fantasy: '#62704c',
  Mystery: '#a65d4c',
  'Science Fiction': '#568aa5',
  Biography: '#3f6d73',
  Classic: '#7a536b',
  Romance: '#b56b7a',
  'Historical Fiction': '#8b6f47',
  Horror: '#7a3030',
  Dystopian: '#46546b',
  'Sports Fiction': '#b47b2c'
};

// Find one element on the page by using its selector.
function select(element) {
  return document.querySelector(element);
}

// Save the reading list in the browser.
function saveReadingList() {
  localStorage.setItem('pageturner-list', JSON.stringify(savedBooks));
}

// Remove saved books that are no longer in the catalog.
function removeOldSavedBooks() {
  const validIds = new Set(books.map(function (book) {
    return book.id;
  }));

  const currentSavedBooks = {};
  Object.keys(savedBooks).forEach(function (bookId) {
    if (validIds.has(bookId)) {
      currentSavedBooks[bookId] = savedBooks[bookId];
    }
  });

  savedBooks = currentSavedBooks;
  saveReadingList();
}

// Show a short message to the user.
function showMessage(message) {
  const temporaryMessage = select('#temporary_message');
  temporaryMessage.textContent = message;
  temporaryMessage.classList.add('show');

  clearTimeout(showMessage.timer);
  showMessage.timer = setTimeout(function () {
    temporaryMessage.classList.remove('show');
  }, 2200);
}

// Find books that match the search and genre filter.
function getBooksToShow() {
  const matchingBooks = [];
  const search = searchText.toLowerCase();

  books.forEach(function (book) {
    const bookText = `${book.title} ${book.author} ${book.genre} ${book.description}`.toLowerCase();
    const matchesSearch = bookText.includes(search);
    const matchesGenre = selectedGenre === 'all' || book.genre === selectedGenre;

    if (matchesSearch && matchesGenre) {
      matchingBooks.push(book);
    }
  });

  return matchingBooks;
}

// Calculate how much of the reading list is finished.
function getProgress() {
  const savedList = Object.values(savedBooks);
  const completedBooks = savedList.filter(function (book) {
    return book.status === 'completed';
  });

  if (savedList.length === 0) return 0;
  return Math.round((completedBooks.length / savedList.length) * 100);
}

// Pick a color for a book's genre.
function getGenreColor(genre) {
  return genreColors[genre] || '#2f7d32';
}

// Build the HTML for one book on the Discover page.
function createBookCard(book) {
  const saved = savedBooks[book.id];
  const buttonText = saved ? 'Saved ✓' : 'Add to list';
  const savedClass = saved ? 'saved' : '';

  return `<article class="book-card">
    <div class="card-body">
      <div class="genre-strip" style="--genre-color:${getGenreColor(book.genre)}"></div>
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

// Put the matching book cards on the Discover page.
function displayBooks() {
  const matchingBooks = getBooksToShow();
  const cards = matchingBooks.map(function (book) {
    return createBookCard(book);
  });

  select('#book-grid').innerHTML = cards.join('');
  select('#empty-state').hidden = matchingBooks.length > 0;

  const word = matchingBooks.length === 1 ? 'book' : 'books';
  select('#results-summary').textContent = `${matchingBooks.length} ${word} in your library`;
}

// Build the HTML for one book on the reading list page.
function createSavedCard(book) {
  const status = savedBooks[book.id].status;

  return `<article class="book-card">
    <div class="card-body">
      <div class="genre-strip" style="--genre-color:${getGenreColor(book.genre)}"></div>
      <h3>${book.title}</h3>
      <p class="author">${book.author}</p>
      <label class="sr-only" for="status-${book.id}">Reading status for ${book.title}</label>
      <select class="status-select" id="status-${book.id}" data-status="${book.id}">
        <option value="not-started" ${status === 'not-started' ? 'selected' : ''}>Not started</option>
        <option value="reading" ${status === 'reading' ? 'selected' : ''}>Reading</option>
        <option value="completed" ${status === 'completed' ? 'selected' : ''}>Completed</option>
      </select>
      <button class="remove-button" data-remove="${book.id}" type="button">Remove from list</button>
    </div>
  </article>`;
}

// Put saved books and reading progress on the reading list page.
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
}

// Switch between the Discover page and the reading list page.
function changeView(viewName) {
  document.querySelectorAll('.view').forEach(function (view) {
    view.hidden = view.id !== viewName;
  });

  document.querySelectorAll('.nav-link').forEach(function (link) {
    link.classList.toggle('active', link.dataset.view === viewName);
  });

  if (viewName === 'reading-list') displayReadingList();
  if (viewName === 'recommendations') displayBooks();
}

// Change between the light and dark color themes.
function toggleDarkMode() {
  const button = select('#theme-toggle');
  const isDark = document.body.classList.toggle('dark');
  const logo = select('#logo');
  logo.classList.toggle('dark', isDark);
  logo.src = isDark ? 'images/Logo-inverted.png' : 'images/Logo.png';

  localStorage.setItem('pageturner-dark', isDark);
  button.setAttribute('aria-pressed', isDark);
  button.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}

// Update the book list when the user types or changes the genre.
select('#search-form').addEventListener('input', function (event) {
  if (event.target.id === 'search-input') searchText = event.target.value;
  if (event.target.id === 'genre-filter') selectedGenre = event.target.value;
  displayBooks();
});

// Clear the search and show all books again.
select('#search-form').addEventListener('reset', function () {
  setTimeout(function () {
    searchText = '';
    selectedGenre = 'all';
    displayBooks();
  }, 0);
});

// Add or remove a book when its button is clicked.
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

// Save a new reading status when the user changes it.
select('#saved-grid').addEventListener('change', function (event) {
  const statusSelect = event.target.closest('[data-status]');
  if (!statusSelect) return;

  savedBooks[statusSelect.dataset.status].status = statusSelect.value;
  saveReadingList();
  displayReadingList();
  displayBooks();
  showMessage('Reading progress updated.');
});

// Remove a book when the reading list button is clicked.
select('#saved-grid').addEventListener('click', function (event) {
  const button = event.target.closest('[data-remove]');
  if (!button) return;

  delete savedBooks[button.dataset.remove];
  saveReadingList();
  displayReadingList();
  displayBooks();
  showMessage('Removed from your reading list.');
});

// Add page-changing behavior to the navigation buttons.
document.querySelectorAll('[data-view]').forEach(function (button) {
  button.addEventListener('click', function () {
    changeView(button.dataset.view);
  });
});

// Let the theme button change the page colors.
select('#theme-toggle').addEventListener('click', toggleDarkMode);

// Load the theme that the user used last time.
const darkModeSaved = localStorage.getItem('pageturner-dark') === 'true';
document.body.classList.toggle('dark', darkModeSaved);
select('#logo').src = darkModeSaved ? 'images/Logo-inverted.png' : 'images/Logo.png';
select('#logo').classList.toggle('dark', darkModeSaved);
select('#theme-toggle').setAttribute('aria-pressed', darkModeSaved);
select('#theme-toggle').setAttribute('aria-label', darkModeSaved ? 'Switch to light mode' : 'Switch to dark mode');

// Clean old data, then show both parts of the page.
removeOldSavedBooks();
displayBooks();
displayReadingList();
