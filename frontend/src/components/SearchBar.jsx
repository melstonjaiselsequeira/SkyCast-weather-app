import { useState, useEffect, useRef } from 'react';
import { searchCities } from '../services/api';
import { SHOWCASE_CITIES } from '../data/showcaseWeather';

export default function SearchBar({ onSearch, onLocate, loading }) {
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [highlightIdx, setHighlightIdx] = useState(-1);
  const debounceRef = useRef(null);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    const handleShortcut = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
      } else if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleShortcut);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleShortcut);
    };
  }, []);

  useEffect(() => {
    clearTimeout(debounceRef.current);
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      setHighlightIdx(-1);
      return;
    }

    debounceRef.current = setTimeout(async () => {
      try {
        const { data } = await searchCities(trimmed);
        if (Array.isArray(data) && data.length > 0) {
          setSuggestions(data);
          setShowSuggestions(true);
          setHighlightIdx(-1);
          return;
        }
      } catch {
        /* Fallback to showcase city suggestions if backend is offline */
      }

      const localMatches = SHOWCASE_CITIES.filter((c) =>
        c.key.toLowerCase().includes(trimmed.toLowerCase())
      ).map((c) => {
        const sample = c.data().current;
        return {
          name: sample.city,
          country: sample.country,
          state: c.tag,
          lat: sample.lat,
          lon: sample.lon,
          isShowcase: true,
        };
      });
      setSuggestions(localMatches);
      setShowSuggestions(localMatches.length > 0);
      setHighlightIdx(-1);
    }, 260);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (highlightIdx >= 0 && suggestions[highlightIdx]) {
      selectCity(suggestions[highlightIdx]);
      return;
    }
    if (query.trim()) {
      onSearch(query.trim());
      setShowSuggestions(false);
    }
  };

  const selectCity = (item) => {
    const label = item.state && !item.isShowcase
      ? `${item.name}, ${item.state}, ${item.country}`
      : `${item.name}, ${item.country}`;
    setQuery(label);
    onSearch(item.name);
    setShowSuggestions(false);
    setHighlightIdx(-1);
  };

  const handleKeyDown = (e) => {
    if (!showSuggestions || suggestions.length === 0) return;
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightIdx((prev) => (prev + 1) % suggestions.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightIdx((prev) => (prev <= 0 ? suggestions.length - 1 : prev - 1));
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  return (
    <div className="search-wrapper" ref={wrapperRef}>
      <form className="command-search" onSubmit={handleSubmit}>
        <span className="search-icon" aria-hidden="true">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="7" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
          </svg>
        </span>

        <input
          ref={inputRef}
          type="text"
          placeholder="Search any city worldwide — Tokyo, Reykjavik, New York..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => suggestions.length > 0 && setShowSuggestions(true)}
          onKeyDown={handleKeyDown}
          disabled={loading}
          aria-label="Search city"
        />

        {query && (
          <button
            type="button"
            className="clear-input-btn"
            onClick={() => {
              setQuery('');
              setSuggestions([]);
              inputRef.current?.focus();
            }}
            aria-label="Clear search"
          >
            ×
          </button>
        )}

        <kbd className="kbd-hint">⌘K</kbd>

        <button
          type="button"
          className="locate-pill-btn"
          onClick={onLocate}
          disabled={loading}
          title="Detect my coordinates"
          aria-label="Use my location"
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polygon points="3 11 22 2 13 21 11 13 3 11" />
          </svg>
        </button>

        <button type="submit" className="search-submit-btn" disabled={loading || !query.trim()}>
          {loading ? 'Scanning...' : 'Explore'}
        </button>
      </form>

      {showSuggestions && suggestions.length > 0 && (
        <ul className="suggestions-menu" role="listbox">
          {suggestions.map((item, i) => (
            <li
              key={`${item.name}-${item.country}-${i}`}
              className={i === highlightIdx ? 'highlighted' : ''}
              onClick={() => selectCity(item)}
              onMouseEnter={() => setHighlightIdx(i)}
              role="option"
              aria-selected={i === highlightIdx}
            >
              <div className="suggestion-main">
                <strong>{item.name}</strong>
                {item.state && <span className="suggestion-state">{item.state}</span>}
              </div>
              <span className="suggestion-country">
                {item.isShowcase ? `Showcase · ${item.country}` : item.country}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
