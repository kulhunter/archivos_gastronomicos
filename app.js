const COVER_PALETTES = [
  "linear-gradient(135deg, #7c2d12 0%, #431407 100%)",
  "linear-gradient(135deg, #14532d 0%, #052e16 100%)",
  "linear-gradient(135deg, #1e3a8a 0%, #172554 100%)",
  "linear-gradient(135deg, #701a75 0%, #3b0764 100%)",
  "linear-gradient(135deg, #991b1b 0%, #450a0a 100%)",
  "linear-gradient(135deg, #0f766e 0%, #042f2e 100%)",
  "linear-gradient(135deg, #854d0e 0%, #422006 100%)",
  "linear-gradient(135deg, #374151 0%, #111827 100%)"
];

const PAGE_SIZE = 60;
let allBooks = [];
let filteredBooks = [];
let renderedCount = 0;

const bookshelfEl = document.getElementById("bookshelf");
const searchInput = document.getElementById("searchInput");
const clearSearchBtn = document.getElementById("clearSearch");
const categoryFilter = document.getElementById("categoryFilter");
const bookCountEl = document.getElementById("bookCount");
const loadMoreWrap = document.getElementById("loadMoreWrap");
const loadMoreBtn = document.getElementById("loadMoreBtn");

function hashString(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

function formatSize(bytes) {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function createBookCard(book) {
  const a = document.createElement("a");
  a.className = "book-card";
  a.href = book.url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.title = `${book.title} (${book.category})`;

  const cover = document.createElement("div");
  cover.className = "book-cover";
  cover.style.background = COVER_PALETTES[hashString(book.category + book.title) % COVER_PALETTES.length];

  const ext = document.createElement("span");
  ext.className = "book-ext";
  ext.textContent = book.large ? `${book.ext} · ★` : book.ext;

  const title = document.createElement("div");
  title.className = "book-title";
  title.textContent = book.title;

  const meta = document.createElement("div");
  meta.className = "book-meta";
  meta.innerHTML = `<span>${formatSize(book.size)}</span>`;

  cover.append(ext, title, meta);
  a.appendChild(cover);
  return a;
}

function renderBatch(reset = false) {
  if (reset) {
    bookshelfEl.innerHTML = "";
    renderedCount = 0;
  }

  if (filteredBooks.length === 0) {
    bookshelfEl.innerHTML = `<div class="empty-state">No se encontraron libros con ese criterio.</div>`;
    loadMoreWrap.hidden = true;
    return;
  }

  const nextBatch = filteredBooks.slice(renderedCount, renderedCount + PAGE_SIZE);
  const booksPerShelf = window.innerWidth <= 600 ? 3 : 6;

  for (let i = 0; i < nextBatch.length; i += booksPerShelf) {
    const row = document.createElement("div");
    row.className = "shelf-row";
    const chunk = nextBatch.slice(i, i + booksPerShelf);
    chunk.forEach(book => row.appendChild(createBookCard(book)));
    bookshelfEl.appendChild(row);
  }

  renderedCount += nextBatch.length;
  loadMoreWrap.hidden = renderedCount >= filteredBooks.length;
}

function applyFilters() {
  const query = searchInput.value.trim().toLowerCase();
  const cat = categoryFilter.value;
  clearSearchBtn.hidden = query.length === 0;

  filteredBooks = allBooks.filter(book => {
    const matchesCat = !cat || book.category === cat;
    const matchesQuery =
      !query ||
      book.title.toLowerCase().includes(query) ||
      book.category.toLowerCase().includes(query) ||
      book.ext.toLowerCase().includes(query);
    return matchesCat && matchesQuery;
  });

  bookCountEl.textContent = `${filteredBooks.length} libro${filteredBooks.length === 1 ? "" : "s"}`;
  renderBatch(true);
}

async function init() {
  try {
    const res = await fetch("catalog.json");
    allBooks = await res.json();

    const categories = [...new Set(allBooks.map(b => b.category))].sort((a, b) =>
      a.localeCompare(b, "es")
    );
    categories.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      categoryFilter.appendChild(opt);
    });

    applyFilters();
  } catch (err) {
    bookshelfEl.innerHTML = `<div class="empty-state">Error al cargar el catálogo.</div>`;
    console.error(err);
  }
}

searchInput.addEventListener("input", applyFilters);
categoryFilter.addEventListener("change", applyFilters);
clearSearchBtn.addEventListener("click", () => {
  searchInput.value = "";
  searchInput.focus();
  applyFilters();
});
loadMoreBtn.addEventListener("click", () => renderBatch(false));

init();
