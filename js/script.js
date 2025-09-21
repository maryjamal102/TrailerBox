const API_KEY = "26c57952066a1a265146ba81cca9f1a6";
const BASE_URL = "https://api.themoviedb.org/3";
const IMG_URL = "https://image.tmdb.org/t/p/w500";

const movieGrid = document.getElementById("movie-grid");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const genreList = document.getElementById("genre-list");
const movieTitle = document.getElementById("movieTitle");
const moviePoster = document.getElementById("moviePoster");
const movieDate = document.getElementById("movieDate");
const movieRating = document.getElementById("movieRating");
const movieGenres = document.getElementById("movieGenres");
const movieCrew = document.getElementById("movieCrew");
const movieActors = document.getElementById("movieActors");
const movieTrailer = document.getElementById("movieTrailer");

async function fetchMovies(url) {
  const res = await fetch(url);
  const data = await res.json();
  displayMovies(data.results);
}

function displayMovies(movies) {
  movieGrid.innerHTML = "";
  movies.forEach(movie => {
    const col = document.createElement("div");
    col.classList.add("col-md-3");

    col.innerHTML = `
  <div class="card h-100">
    <img src="${movie.poster_path ? IMG_URL + movie.poster_path : 'https://via.placeholder.com/500x750'}" class="card-img-top" alt="${movie.title}">
    <div class="card-body d-flex flex-column">
      <h5 class="card-title">${movie.title}</h5>
      <h6 class="card-date"><strong>Release date: </strong>${movie.release_date}</h6>
      <button class="details btn mt-auto" onclick="openMovieModal(${movie.id})">View Details</button>
    </div>
  </div>
`;

    movieGrid.appendChild(col);
  });
}

// --- Genres Dropdown with Clear Filter ---
async function fetchGenres() {
  const res = await fetch(`${BASE_URL}/genre/movie/list?api_key=${API_KEY}&language=en-US`);
  const data = await res.json();

  genreList.innerHTML = "";

  // Add "Clear Filter" at the top
  const clearLi = document.createElement("li");
  clearLi.innerHTML = `<a class="dropdown-item text-danger fw-bold" href="#">Clear Filter</a>`;
  clearLi.addEventListener("click", () => {
    fetchMovies(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`);
  });
  genreList.appendChild(clearLi);

  // Divider line
  const divider = document.createElement("li");
  divider.innerHTML = `<hr class="dropdown-divider">`;
  genreList.appendChild(divider);

  // Add all genres
  data.genres.forEach(genre => {
    const li = document.createElement("li");
    li.innerHTML = `<a class="dropdown-item" href="#">${genre.name}</a>`;
    li.addEventListener("click", () => {
      fetchMovies(`${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genre.id}`);
    });
    genreList.appendChild(li);
  });
}

fetchGenres();

async function openMovieModal(id) {
  const [detailsRes, creditsRes, videoRes] = await Promise.all([
    fetch(`${BASE_URL}/movie/${id}?api_key=${API_KEY}&language=en-US`),
    fetch(`${BASE_URL}/movie/${id}/credits?api_key=${API_KEY}&language=en-US`),
    fetch(`${BASE_URL}/movie/${id}/videos?api_key=${API_KEY}&language=en-US`)
  ]);

  const details = await detailsRes.json();
  const credits = await creditsRes.json();
  const videos = await videoRes.json();

  movieTitle.textContent = details.title;
  moviePoster.src = details.poster_path ? IMG_URL + details.poster_path : "https://via.placeholder.com/500x750";
  movieDate.textContent = details.release_date || "N/A";
  movieRating.textContent = details.vote_average ? details.vote_average.toFixed(1) : "N/A";
  movieGenres.textContent = details.genres.map(g => g.name).join(", ") || "N/A";

  const producerWriter = credits.crew
    .filter(p => ["Producer", "Writer", "Screenplay"].includes(p.job))
    .map(p => p.name);
  movieCrew.textContent = producerWriter.slice(0, 3).join(", ") || "N/A";

  const actors = credits.cast.slice(0, 5).map(a => a.name);
  movieActors.textContent = actors.join(", ") || "N/A";

  movieOverview.textContent = details.overview || "No description available.";

  const trailer = videos.results.find(v => v.type === "Trailer" && v.site === "YouTube");
  movieTrailer.src = trailer ? `https://www.youtube.com/embed/${trailer.key}` : "";

  const modal = new bootstrap.Modal(document.getElementById("movieModal"));
  modal.show();
}


searchInput.addEventListener("input", async () => {
  const query = searchInput.value.trim();
  if (query.length > 2) { 
    fetchMovies(`${BASE_URL}/search/movie?api_key=${API_KEY}&query=${query}`);
  } else if (query.length === 0) {
    fetchMovies(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`);
  }
});

fetchMovies(`${BASE_URL}/movie/popular?api_key=${API_KEY}&language=en-US&page=1`);
