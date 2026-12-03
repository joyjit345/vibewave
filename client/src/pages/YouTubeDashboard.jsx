
import { useState } from "react";

import {
  Search,
  Play,
  Music2,
  ArrowLeft,
  ExternalLink,
  X
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import "../App.css";

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

function YouTubeDashboard() {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [youtubeResults, setYoutubeResults] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);

  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  // ========================================
  // SEARCH YOUTUBE
  // ========================================

  const handleYouTubeSearch = async (event) => {
    event.preventDefault();

    const query = searchQuery.trim();

    if (!query) {
      setSearchError("Please enter a song or artist name.");
      setYoutubeResults([]);
      return;
    }

    try {
      setSearchLoading(true);
      setSearchError("");
      setYoutubeResults([]);
      setSelectedVideo(null);

      const response = await fetch(
        `${API_URL}/api/youtube/search?q=${encodeURIComponent(
          query
        )}&maxResults=10`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to search YouTube."
        );
      }

      const videos = data.videos || data.results || [];

      const results = videos
        .map((video) => {
          const videoId =
            video.id?.videoId ||
            video.videoId ||
            (typeof video.id === "string" ? video.id : "");

          const thumbnail =
            video.thumbnail ||
            video.snippet?.thumbnails?.high?.url ||
            video.snippet?.thumbnails?.medium?.url ||
            video.snippet?.thumbnails?.default?.url ||
            "";

          return {
            ...video,
            id: videoId,
            videoId,
            title:
              video.title ||
              video.snippet?.title ||
              "Unknown title",
            channelTitle:
              video.channelTitle ||
              video.snippet?.channelTitle ||
              "YouTube",
            thumbnail
          };
        })
        .filter((video) => video.videoId);

      setYoutubeResults(results);

      if (results.length === 0) {
        setSearchError(
          "No videos found. Try another search."
        );
      }
    } catch (error) {
      console.error("YouTube search error:", error);

      setSearchError(
        error.message || "Unable to search YouTube."
      );

      setYoutubeResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // ========================================
  // SELECT VIDEO
  // ========================================

  const handleSelectVideo = (video) => {
    setSelectedVideo(video);
  };

  // ========================================
  // CLEAR SEARCH
  // ========================================

  const handleClearSearch = () => {
    setSearchQuery("");
    setYoutubeResults([]);
    setSelectedVideo(null);
    setSearchError("");
  };

  // ========================================
  // PAGE UI
  // ========================================

  return (
    <div className="app-layout">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">
          <Music2 size={30} />
          <h2>VibeWave</h2>
        </div>

        <p className="menu-label">MENU</p>

        <nav className="sidebar-menu">

          <button
            type="button"
            className="menu-item"
            onClick={() => navigate("/")}
          >
            <ArrowLeft size={20} />
            <span>Back to Home</span>
          </button>

          <button
            type="button"
            className="menu-item active"
          >
            <Music2 size={20} />
            <span>YouTube Discovery</span>
          </button>

        </nav>

        <div className="sidebar-footer">
          <p>♫ Your music, your mood.</p>
        </div>

      </aside>

      {/* MAIN CONTENT */}

      <main className="main-content">

        {/* HEADER */}

        <section className="welcome-section">

          <div>
            <p className="welcome-label">
              VIBEWAVE MUSIC DISCOVERY
            </p>

            <h1>
              Discover <span>New Music.</span>
            </h1>

            <p className="welcome-description">
              Explore songs, artists and music videos from YouTube.
            </p>
          </div>

          <div className="welcome-icon">
            <Music2 size={42} />
          </div>

        </section>

        {/* SEARCH SECTION */}

        <section className="content-section youtube-search-section">

          <div className="section-heading">
            <div>
              <p className="section-eyebrow">
                <Music2 size={15} />
                YOUTUBE MUSIC DISCOVERY
              </p>

              <h2>Find your next favorite song</h2>

              <p>
                Search for your favorite songs, artists and albums.
              </p>
            </div>
          </div>

          <form
            className="youtube-search-form"
            onSubmit={handleYouTubeSearch}
          >

            <Search size={20} />

            <input
              type="search"
              placeholder="Search songs, artists, music..."
              value={searchQuery}
              onChange={(event) => {
                setSearchQuery(event.target.value);
                setSearchError("");
              }}
              autoComplete="off"
              aria-label="Search YouTube music"
            />

            {searchQuery && (
              <button
                type="button"
                className="youtube-clear-search"
                onClick={handleClearSearch}
                aria-label="Clear search"
              >
                <X size={18} />
              </button>
            )}

            <button
              type="submit"
              disabled={searchLoading || !searchQuery.trim()}
            >
              {searchLoading ? "Searching..." : "Search"}
            </button>

          </form>

          {searchError && (
            <p className="error-message">
              {searchError}
            </p>
          )}

          {searchLoading && (
            <p className="loading-message">
              Searching YouTube...
            </p>
          )}

        </section>

        {/* SELECTED VIDEO PLAYER */}

        {selectedVideo && (
          <section className="content-section">

            <div className="section-heading">
              <div>
                <p className="section-eyebrow">
                  NOW PLAYING
                </p>

                <h2>{selectedVideo.title}</h2>

                <p>{selectedVideo.channelTitle}</p>
              </div>
            </div>

            <div
              className="youtube-player-container"
              style={{
                position: "relative",
                width: "100%",
                aspectRatio: "16 / 9",
                overflow: "hidden",
                borderRadius: "14px"
              }}
            >
              <iframe
                key={selectedVideo.videoId}
                width="100%"
                height="100%"
                src={`https://www.youtube.com/embed/${encodeURIComponent(
                  selectedVideo.videoId
                )}?autoplay=1&rel=0`}
                title={selectedVideo.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                style={{
                  position: "absolute",
                  inset: 0,
                  border: "none"
                }}
              />
            </div>

            <p className="welcome-description">
              Playing through the official YouTube embedded player.
            </p>

            <a
              href={`https://www.youtube.com/watch?v=${encodeURIComponent(
                selectedVideo.videoId
              )}`}
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                marginTop: "12px"
              }}
            >
              Watch on YouTube <ExternalLink size={16} />
            </a>

          </section>
        )}

        {/* SEARCH RESULTS */}

        {youtubeResults.length > 0 && (
          <section className="content-section">

            <div className="section-heading">
              <div>
                <h2>YouTube Results</h2>

                <p>
                  {youtubeResults.length} videos found
                </p>
              </div>
            </div>

            <div className="youtube-grid">

              {youtubeResults.map((video) => (
                <button
                  type="button"
                  className={`youtube-result-card ${
                    selectedVideo?.videoId === video.videoId
                      ? "youtube-result-active"
                      : ""
                  }`}
                  key={video.videoId}
                  onClick={() => handleSelectVideo(video)}
                >

                  <div className="youtube-thumbnail">

                    {video.thumbnail ? (
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        loading="lazy"
                      />
                    ) : (
                      <div className="youtube-no-thumbnail">
                        <Music2 size={40} />
                      </div>
                    )}

                    <span className="youtube-play-icon">
                      <Play size={22} fill="currentColor" />
                    </span>

                  </div>

                  <div className="youtube-result-info">

                    <h3>{video.title}</h3>

                    <p>{video.channelTitle}</p>

                  </div>

                </button>
              ))}

            </div>

          </section>
        )}

        {/* EMPTY STATE */}

        {!searchLoading &&
          youtubeResults.length === 0 &&
          !searchError && (
            <section className="content-section">

              <div className="welcome-icon">
                <Music2 size={42} />
              </div>

              <h2>Ready to explore?</h2>

              <p>
                Search for a song above and discover music from YouTube.
              </p>

            </section>
          )}

        <div className="bottom-spacing" />

      </main>

    </div>
  );
}

export default YouTubeDashboard;
