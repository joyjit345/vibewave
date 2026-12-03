
import "./YouTubeDiscovery.css";

import { memo, useEffect, useState } from "react";

import {
  Search,
  Play,
  Pause,
  Music2,
  Bookmark,
  BookmarkCheck,
  Sparkles,
  Headphones,
  ArrowRight
} from "lucide-react";

import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const suggestions = [
  "Arijit Singh",
  "Taylor Swift",
  "The Weeknd",
  "Ed Sheeran",
  "Anirudh Ravichander",
  "A. R. Rahman"
];

function YouTubeDiscovery({
  searchQuery = "",
  setSearchQuery,
  youtubeResults = [],
  searchLoading = false,
  searchError = "",
  onSearch,
  onPlay,
  currentSong,
  isYouTubeSong,
  isPlaying = false
}) {
  const { token } = useAuth();

  const [savedSongIds, setSavedSongIds] = useState([]);
  const [savingId, setSavingId] = useState(null);
  const [saveMessage, setSaveMessage] = useState("");
  const [saveError, setSaveError] = useState("");
  const [libraryLoading, setLibraryLoading] = useState(false);

  // ========================================
  // FETCH SAVED SONGS
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const fetchSavedSongs = async () => {
      if (!token) {
        setSavedSongIds([]);
        setLibraryLoading(false);
        return;
      }

      try {
        setLibraryLoading(true);

        const response = await fetch(`${API_URL}/api/library`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "Unable to load saved songs."
          );
        }

        if (!cancelled) {
          const songs = Array.isArray(data.songs)
            ? data.songs
            : [];

          setSavedSongIds(
            songs
              .map((song) => String(song.videoId || ""))
              .filter(Boolean)
          );
        }
      } catch (error) {
        if (!cancelled) {
          console.error("Library loading error:", error);
        }
      } finally {
        if (!cancelled) {
          setLibraryLoading(false);
        }
      }
    };

    fetchSavedSongs();

    return () => {
      cancelled = true;
    };
  }, [token]);

  // ========================================
  // SEARCH
  // ========================================

  const submitSearch = (query) => {
    const trimmedQuery = String(query || "").trim();

    if (!trimmedQuery || searchLoading) return;

    setSaveMessage("");
    setSaveError("");

    setSearchQuery(trimmedQuery);

    onSearch?.(trimmedQuery);
  };

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    submitSearch(searchQuery);
  };

  const handleSuggestion = (suggestion) => {
    submitSearch(suggestion);
  };

  const handleClearSearch = () => {
    setSearchQuery("");
    setSaveMessage("");
    setSaveError("");
  };

  // ========================================
  // SAVE SONG
  // ========================================

  const handleSaveSong = async (video) => {
    if (!token) {
      setSaveError("Please log in to save songs.");
      setSaveMessage("");
      return;
    }

    const videoId = String(video.videoId || video.id || "");

    if (!videoId || videoId.startsWith("video-")) {
      setSaveError("This video cannot be saved.");
      setSaveMessage("");
      return;
    }

    if (savedSongIds.includes(videoId)) {
      setSaveMessage("This song is already in your Library.");
      setSaveError("");
      return;
    }

    try {
      setSavingId(videoId);
      setSaveMessage("");
      setSaveError("");

      const response = await fetch(`${API_URL}/api/library`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          videoId,
          title: video.title || "Unknown title",
          channelTitle:
            video.channelTitle || video.artist || "YouTube",
          thumbnail: video.thumbnail || ""
        })
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          data.message || "Unable to save this song."
        );
      }

      setSavedSongIds((previous) =>
        previous.includes(videoId)
          ? previous
          : [...previous, videoId]
      );

      setSaveMessage("Song added to your Library!");
    } catch (error) {
      setSaveError(
        error.message || "Unable to save this song."
      );
    } finally {
      setSavingId(null);
    }
  };

  // ========================================
  // PLAY VIDEO
  // ========================================

  const handlePlayVideo = (video) => {
    if (!onPlay) {
      setSaveError("The music player is not connected.");
      return;
    }

    const videoId = String(video.videoId || video.id || "");

    if (!videoId || videoId.startsWith("video-")) {
      setSaveError("This video does not have a valid video ID.");
      return;
    }

    setSaveError("");
    setSaveMessage("");

    onPlay({
      ...video,
      id: videoId,
      videoId,
      source: "youtube",
      artist: video.channelTitle || video.artist || "YouTube"
    });
  };

  // ========================================
  // CURRENT SONG
  // ========================================

  const isCurrentVideo = (video) => {
    const videoId = String(video.videoId || video.id || "");

    const currentId = String(
      currentSong?.videoId || currentSong?.id || ""
    );

    return videoId === currentId && Boolean(isYouTubeSong);
  };

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <div className="youtube-discovery-page">

      {/* SEARCH SECTION */}

      <section className="youtube-search-section">

        <div className="youtube-section-heading">
          <div>
            <p className="section-subtitle">FIND YOUR SOUND</p>
            <h2>Search Music</h2>
            <p>
              Search for songs, singers, albums and music videos.
            </p>
          </div>

          <div className="youtube-heading-icon">
            <Sparkles size={27} />
          </div>
        </div>

        <form
          className="youtube-search-form"
          onSubmit={handleSearchSubmit}
        >
          <Search
            size={23}
            className="youtube-search-icon"
          />

          <input
            type="search"
            name="youtube-search"
            value={searchQuery}
            onChange={(event) => {
              setSearchQuery(event.target.value);
            }}
            placeholder="What do you want to listen to?"
            aria-label="Search YouTube music"
            autoComplete="off"
            spellCheck="false"
          />

          {searchQuery && (
            <button
              type="button"
              className="youtube-clear-search"
              onClick={handleClearSearch}
              aria-label="Clear search"
            >
              ×
            </button>
          )}

          <button
            type="submit"
            className="youtube-search-button"
            disabled={searchLoading || !searchQuery.trim()}
          >
            {searchLoading ? (
              "Searching..."
            ) : (
              <>
                Search <ArrowRight size={18} />
              </>
            )}
          </button>
        </form>

        {/* POPULAR SEARCHES */}

        <div className="youtube-suggestions">
          <span>Popular:</span>

          {suggestions.map((suggestion) => (
            <button
              type="button"
              key={suggestion}
              onClick={() => handleSuggestion(suggestion)}
              disabled={searchLoading}
            >
              {suggestion}
            </button>
          ))}
        </div>

        {!token && (
          <p className="youtube-login-notice">
            <Link to="/login">Log in</Link> to save your favorite
            videos to your Library.
          </p>
        )}

      </section>

      {/* HERO SECTION */}

      <section className="youtube-hero">

        <div className="youtube-hero-content">

          <div className="youtube-label">
            <Music2 size={17} />
            <span>YOUTUBE MUSIC DISCOVERY</span>
          </div>

          <h1>
            Discover your
            <br />
            <span>next favourite.</span>
          </h1>

          <p>
            Search millions of music videos and explore
            music from artists around the world.
          </p>

          <div className="youtube-hero-stats">
            <div>
              <Headphones size={20} />
              <span>Explore Music</span>
            </div>

            <div>
              <Bookmark size={20} />
              <span>Save Favorites</span>
            </div>
          </div>

        </div>

        <div className="youtube-hero-art">
          <div className="youtube-art-circle youtube-circle-one" />
          <div className="youtube-art-circle youtube-circle-two" />

          <div className="youtube-art-icon">
            <Music2 size={75} />
          </div>

          <div className="youtube-floating-note note-one">♪</div>
          <div className="youtube-floating-note note-two">♫</div>
        </div>

      </section>

      {/* SEARCH LOADING */}

      {searchLoading && (
        <section className="youtube-loading">
          <div className="youtube-loader" />
          <h3>Finding your music...</h3>
          <p>Searching YouTube for your favourite tracks.</p>
        </section>
      )}

      {/* SEARCH ERROR */}

      {searchError && !searchLoading && (
        <div className="youtube-error">
          <p>{searchError}</p>
        </div>
      )}

      {/* SAVE MESSAGES */}

      {saveMessage && (
        <div className="youtube-save-message">
          <BookmarkCheck size={18} />
          {saveMessage}
        </div>
      )}

      {saveError && (
        <div className="youtube-error">
          <p>{saveError}</p>
        </div>
      )}

      {/* SEARCH RESULTS */}

      {!searchLoading && youtubeResults.length > 0 && (
        <section className="youtube-results-section">

          <div className="youtube-section-heading">
            <div>
              <p className="section-subtitle">YOUR SEARCH RESULTS</p>
              <h2>Explore Music</h2>
              <p>
                {youtubeResults.length} videos found for{" "}
                <strong>{searchQuery}</strong>
              </p>
            </div>

            <div className="youtube-results-count">
              {youtubeResults.length} Results
            </div>
          </div>

          <div className="youtube-results-grid">

            {youtubeResults.map((video, index) => {
              const videoId = String(
                video.videoId || video.id || `video-${index}`
              );

              const saved = savedSongIds.includes(videoId);
              const current = isCurrentVideo(video);
              const playing = current && Boolean(isPlaying);

              return (
                <article
                  className={`youtube-result-card ${
                    current ? "youtube-card-active" : ""
                  }`}
                  key={videoId}
                >

                  <div className="youtube-thumbnail">

                    {video.thumbnail ? (
                      <img
                        src={video.thumbnail}
                        alt={video.title || "YouTube video"}
                        loading="lazy"
                      />
                    ) : (
                      <div className="youtube-no-thumbnail">
                        <Music2 size={45} />
                      </div>
                    )}

                    <div className="youtube-thumbnail-overlay" />

                    <button
                      type="button"
                      className="youtube-card-play"
                      onClick={() => handlePlayVideo(video)}
                      aria-label={
                        playing ? "Pause video" : "Play video"
                      }
                    >
                      {playing ? (
                        <Pause size={25} fill="currentColor" />
                      ) : (
                        <Play size={25} fill="currentColor" />
                      )}
                    </button>

                    {current && (
                      <span className="youtube-now-playing">
                        {playing ? "NOW PLAYING" : "CURRENT TRACK"}
                      </span>
                    )}

                  </div>

                  <div className="youtube-video-info">

                    <h3 title={video.title}>
                      {video.title || "Untitled video"}
                    </h3>

                    <p className="youtube-channel">
                      {video.channelTitle || video.artist || "YouTube"}
                    </p>

                    {video.description && (
                      <p className="youtube-description">
                        {video.description}
                      </p>
                    )}

                  </div>

                  <div className="youtube-card-actions">

                    <button
                      type="button"
                      className="youtube-play-button"
                      onClick={() => handlePlayVideo(video)}
                    >
                      {playing ? (
                        <Pause size={17} fill="currentColor" />
                      ) : (
                        <Play size={17} fill="currentColor" />
                      )}

                      {playing ? "Playing" : "Play"}
                    </button>

                    <button
                      type="button"
                      className={`youtube-save-button ${
                        saved ? "youtube-saved" : ""
                      }`}
                      onClick={() => handleSaveSong(video)}
                      disabled={
                        saved ||
                        savingId === videoId ||
                        libraryLoading
                      }
                    >
                      {saved ? (
                        <BookmarkCheck size={17} />
                      ) : (
                        <Bookmark size={17} />
                      )}

                      {saved
                        ? "Saved"
                        : savingId === videoId
                        ? "Saving..."
                        : "Save"}
                    </button>

                  </div>

                </article>
              );
            })}

          </div>
        </section>
      )}

      {/* EMPTY STATE */}

      {!searchLoading &&
        youtubeResults.length === 0 &&
        !searchError && (
          <section className="youtube-empty-state">

            <div className="youtube-empty-icon">
              <Music2 size={55} />
            </div>

            <h2>Your music journey starts here.</h2>

            <p>
              Search for your favourite artist, song or music
              video to discover something new.
            </p>

          </section>
        )}

      {/* BOTTOM INFORMATION */}

      <section className="youtube-bottom-banner">

        <div className="youtube-bottom-icon">
          <Headphones size={34} />
        </div>

        <div>
          <p className="section-subtitle">
            YOUR MUSIC. YOUR COLLECTION.
          </p>

          <h2>Keep your favourites close.</h2>

          <p>
            Save music videos and find them later in your Library.
          </p>
        </div>

        <Link
          to="/library"
          className="youtube-library-link"
        >
          My Library <ArrowRight size={18} />
        </Link>

      </section>

    </div>
  );
}

export default memo(YouTubeDiscovery);
