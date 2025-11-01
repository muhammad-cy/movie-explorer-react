import React, { useEffect, useMemo, useState } from "react";


const TMDB_TOKEN = import.meta.env.VITE_TMDB_TOKEN;

const options = {
  method: "GET",
  headers: {
    accept: "application/json",
    Authorization: `Bearer ${TMDB_TOKEN}`,
  },
};

const BASE_URL = "https://api.themoviedb.org/3";
const IMG_BASE = "https://image.tmdb.org/t/p/w342";

function sortParam(value) {
  if (value === "release_asc") return "primary_release_date.asc";
  if (value === "release_desc") return "primary_release_date.desc";
  if (value === "rating_asc") return "vote_average.asc";
  if (value === "rating_desc") return "vote_average.desc";
  return "popularity.desc";
}

export default function App() {
  const [movies, setMovies] = useState([]);
  const [query, setQuery] = useState("");       
  const [sort, setSort] = useState("Sort");     
  const [page, setPage] = useState(1);          
  const [totalPages, setTotalPages] = useState(1);

  const url = useMemo(() => {
    const isSearch = query.trim().length > 0;
    if (isSearch) {
      return `${BASE_URL}/search/movie?query=${encodeURIComponent(query)}&page=${page}`;
    }
    return `${BASE_URL}/discover/movie?sort_by=${sortParam(sort)}&page=${page}`;
  }, [query, sort, page]);

  useEffect(() => {
    let cancelled = false;

    if (!TMDB_TOKEN) {
      setMovies([]);
      setTotalPages(1);
      return;
    }

    fetch(url, options)
      .then((res) => res.json())
      .then((data) => {
        if (cancelled) return;
        setTotalPages(Math.min(data.total_pages || 1, 500));
        setPage(data.page || 1);
        setMovies(Array.isArray(data.results) ? data.results : []);
      })
      .catch(() => {
        if (!cancelled) {
          setMovies([]);
          setTotalPages(1);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  return (
    <>
      <section className="header">
        <h1 id="main_title">Movie Explorer</h1>
      </section>

      <section className="contentarea1">
        <div className="search_bar">
          <input
            type="text"
            placeholder="Search for a movie..."
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              if (page !== 1) setPage(1); 
            }}
          />
          <select
            id="sort"
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              if (page !== 1) setPage(1); 
            }}
          >
            <option value="Sort">Sort By</option>
            <option value="release_asc">Release Date (Asc)</option>
            <option value="release_desc">Release Date (Desc)</option>
            <option value="rating_asc">Rating (Asc)</option>
            <option value="rating_desc">Rating (Desc)</option>
          </select>
        </div>
      </section>

      <section id="items">
        {movies.map((m) => {
          const poster = m.poster_path ? `${IMG_BASE}${m.poster_path}` : "";
          return (
            <div className="card" key={`${m.id}-${m.release_date || ""}`}>
              {poster ? <img src={poster} alt={m.title || "Poster"} /> : null}
              <p className="title">{m.title || ""}</p>
              <p className="year">{(m.release_date || "").slice(0, 4) || ""}</p>
            </div>
          );
        })}
      </section>

      <footer className="page">
        <button
          className="prev_btn"
          onClick={() => setPage((p) => Math.max(1, p - 1))}
          disabled={page <= 1}
        >
          Previous
        </button>
        <span className="page_num">{`Page ${page} of ${totalPages}`}</span>
        <button
          className="next_btn"
          onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          disabled={page >= totalPages}
        >
          Next
        </button>
      </footer>

      {!TMDB_TOKEN && (
        <div style={{ textAlign: "center", marginTop: "1rem" }}>
          <small>
            Missing TMDB token. Set <code>VITE_TMDB_TOKEN</code> in your <code>.env</code> file.
          </small>
        </div>
      )}
    </>
  );
}
