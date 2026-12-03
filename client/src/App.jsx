
import { useEffect, useRef, useState } from "react";
import { Routes, Route, Link, useNavigate } from "react-router-dom";

import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import SongCard from "./components/SongCard";
import MusicPlayer from "./components/MusicPlayer";

import Login from "./pages/Login";
import Register from "./pages/Register";
import YouTubeDiscovery from "./pages/YouTubeDiscovery";
import MoodStation from "./components/MoodStation";
import FocusMode from "./components/FocusMode";
import SocialFeed from "./pages/SocialFeed";
import Statistics from "./pages/Statistics";

import { songs as moodSongs } from "./data/musicData";

import { useAuth } from "./context/AuthContext";

import {
  Sparkles,
  ArrowRight,
  Music2,
  Trash2,
  Play,
  Pause,
  Heart,
  ListMusic,
  LoaderCircle,
  RefreshCw,
  Headphones
} from "lucide-react";

import "./App.css";

// ========================================
// API CONFIGURATION
// ========================================

const API_URL = (
  import.meta.env.VITE_API_URL || "http://localhost:5000"
).replace(/\/$/, "");

const STATISTICS_STORAGE_KEY = "vibewave_listening_history";

// ========================================
// MOOD CATEGORIES
// ========================================

const moodCategories = [
  {
    name: "Chill",
    emoji: "🌙",
    description: "Relax and unwind",
    className: "mood-chill"
  },
  {
    name: "Focus",
    emoji: "🎯",
    description: "Study and concentrate",
    className: "mood-focus"
  },
  {
    name: "Workout",
    emoji: "🏋️",
    description: "Power up your workout",
    className: "mood-workout"
  },
  {
    name: "Happy",
    emoji: "☀️",
    description: "Feel-good music",
    className: "mood-happy"
  }
];

// ========================================
// NORMALIZE MOOD
// ========================================

const normalizeMood = (mood) => {
  const value = String(mood || "").toLowerCase().trim();

  const moodMap = {
    relaxed: "Chill",
    calm: "Chill",
    chill: "Chill",
    focus: "Focus",
    study: "Focus",
    energetic: "Workout",
    workout: "Workout",
    happy: "Happy"
  };

  return moodMap[value] || mood;
};

// ========================================
// RECORD LISTENING HISTORY
// ========================================

const recordSongPlay = (song) => {
  if (!song) return;

  try {
    const history = JSON.parse(
      localStorage.getItem(STATISTICS_STORAGE_KEY) || "[]"
    );

    const videoId = song.videoId || song.id;

    history.push({
      id: song.id || videoId,
      videoId,
      title: song.title || "Unknown Track",
      artist: song.artist || song.channelTitle || "Unknown Artist",
      thumbnail: song.thumbnail || "",
      durationMinutes: 0,
      playedAt: new Date().toISOString()
    });

    localStorage.setItem(
      STATISTICS_STORAGE_KEY,
      JSON.stringify(history.slice(-2000))
    );

    window.dispatchEvent(new Event("storage"));
  } catch (error) {
    console.error("Unable to save listening history:", error);
  }
};

// ========================================
// LOAD YOUTUBE IFRAME API
// ========================================

const loadYouTubeAPI = () => {
  return new Promise((resolve, reject) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT);
      return;
    }

    const previousCallback = window.onYouTubeIframeAPIReady;

    window.onYouTubeIframeAPIReady = () => {
      if (typeof previousCallback === "function") {
        previousCallback();
      }

      resolve(window.YT);
    };

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]'
    );

    if (!existingScript) {
      const script = document.createElement("script");

      script.src = "https://www.youtube.com/iframe_api";

      script.onerror = () => {
        reject(new Error("Unable to load YouTube Player API."));
      };

      document.body.appendChild(script);
    }
  });
};

// ========================================
// LIBRARY / FAVOURITES DASHBOARD
// ========================================

function LibraryDashboard({
  onPlay,
  musicPlayer,
  currentSong,
  isPlaying,
  dashboardType = "library"
}) {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [savedSongs, setSavedSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [removingId, setRemovingId] = useState(null);

  const isFavorites = dashboardType === "favorites";

  useEffect(() => {
    const fetchLibrary = async () => {
      if (!token) {
        setSavedSongs([]);
        setLoading(false);
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/library`, {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.message || "Unable to load your songs.");
        }

        setSavedSongs(data.songs || []);
      } catch (err) {
        setError(err.message || "Unable to load your songs.");
      } finally {
        setLoading(false);
      }
    };

    fetchLibrary();
  }, [token, navigate]);

  const handleRemove = async (videoId) => {
    if (!token) {
      navigate("/login");
      return;
    }

    const confirmed = window.confirm(
      isFavorites
        ? "Remove this song from your favourites?"
        : "Remove this song from your Library?"
    );

    if (!confirmed) return;

    try {
      setRemovingId(videoId);
      setError("");

      const response = await fetch(
        `${API_URL}/api/library/${encodeURIComponent(videoId)}`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to remove song.");
      }

      setSavedSongs((previous) =>
        previous.filter((song) => song.videoId !== videoId)
      );
    } catch (err) {
      setError(err.message || "Unable to remove song.");
    } finally {
      setRemovingId(null);
    }
  };

  const handlePlaySavedSong = (song) => {
    onPlay({
      ...song,
      id: song.videoId,
      videoId: song.videoId,
      source: "youtube",
      artist: song.channelTitle || "YouTube"
    });
  };

  return (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content library-main-content">
        <Navbar />

        <section className="section library-section">
          <div className="library-hero">
            <div>
              <p className="section-subtitle">
                {isFavorites
                  ? "YOUR FAVOURITE MUSIC"
                  : "YOUR PERSONAL COLLECTION"}
              </p>

              <h1>
                {isFavorites ? (
                  <>My <span>Favourites.</span></>
                ) : (
                  <>My <span>Library.</span></>
                )}
              </h1>

              <p>
                {isFavorites
                  ? "All the songs you love, saved in one place."
                  : "All your saved music, together in one place."}
              </p>
            </div>

            <div className="library-hero-icon">
              {isFavorites ? <Heart size={55} /> : <Music2 size={55} />}
            </div>
          </div>

          <div className="library-summary">
            {isFavorites ? <Heart size={22} /> : <Music2 size={22} />}
            <span>{savedSongs.length} saved songs</span>
          </div>

          {loading && (
            <p className="loading-message">Loading your songs...</p>
          )}

          {error && <p className="error-message">{error}</p>}

          {!loading && !error && savedSongs.length === 0 && (
            <div className="library-empty">
              {isFavorites ? <Heart size={55} /> : <Music2 size={55} />}

              <h3>
                {isFavorites
                  ? "No favourites yet"
                  : "Your Library is waiting"}
              </h3>

              <p>
                Discover music and save your favourite songs here.
              </p>

              <Link to="/discover" className="discovery-link">
                Discover Music <ArrowRight size={18} />
              </Link>
            </div>
          )}

          {!loading && savedSongs.length > 0 && (
            <div className="library-song-grid">
              {savedSongs.map((song) => {
                const isCurrentSong =
                  String(currentSong?.id) === String(song.videoId);

                const currentlyPlaying =
                  isCurrentSong && isPlaying;

                return (
                  <article
                    className="library-song-card"
                    key={song._id || song.videoId}
                  >
                    <div className="library-song-thumbnail">
                      {song.thumbnail ? (
                        <img
                          src={song.thumbnail}
                          alt={song.title}
                          loading="lazy"
                        />
                      ) : (
                        <Music2 size={40} />
                      )}

                      <button
                        type="button"
                        className="library-image-play"
                        onClick={() => handlePlaySavedSong(song)}
                        aria-label="Play song"
                      >
                        {currentlyPlaying ? (
                          <Pause size={22} fill="currentColor" />
                        ) : (
                          <Play size={22} fill="currentColor" />
                        )}
                      </button>
                    </div>

                    <div className="library-song-info">
                      <h3 title={song.title}>{song.title}</h3>
                      <p>{song.channelTitle || "YouTube"}</p>
                    </div>

                    <div className="library-song-actions">
                      <button
                        type="button"
                        className="library-play-button"
                        onClick={() => handlePlaySavedSong(song)}
                      >
                        <Play size={17} fill="currentColor" />
                        {currentlyPlaying ? "Playing" : "Play"}
                      </button>

                      <button
                        type="button"
                        className="library-remove-button"
                        disabled={removingId === song.videoId}
                        onClick={() => handleRemove(song.videoId)}
                      >
                        <Trash2 size={17} />
                        {removingId === song.videoId
                          ? "Removing..."
                          : "Remove"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      {musicPlayer}
    </div>
  );
}

// ========================================
// MAIN APP
// ========================================

function App() {
  const audioRef = useRef(null);
  const youtubeHostRef = useRef(null);
  const youtubePlayerRef = useRef(null);
  const pendingVideoRef = useRef(null);
  const youtubeReadyRef = useRef(false);
  const playNextRef = useRef(null);
  const playbackQueueRef = useRef([]);
  const repeatRef = useRef(false);
  const volumeRef = useRef(0.7);

  const [songs, setSongs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchQuery, setSearchQuery] = useState("");
  const [youtubeResults, setYoutubeResults] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [trendingSongs, setTrendingSongs] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [trendingError, setTrendingError] = useState("");

  const [youtubePlaylists, setYoutubePlaylists] = useState([]);
  const [playlistsLoading, setPlaylistsLoading] = useState(true);
  const [playlistsError, setPlaylistsError] = useState("");

  const [activePlaylist, setActivePlaylist] = useState(null);
  const [playlistVideos, setPlaylistVideos] = useState([]);
  const [playlistLoadingId, setPlaylistLoadingId] = useState(null);
  const [playlistVideosError, setPlaylistVideosError] = useState("");

  const [currentSong, setCurrentSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolume] = useState(0.7);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  const isYouTubeSong = currentSong?.source === "youtube";

  // ========================================
  // SYNC PLAYER SETTINGS
  // ========================================

  useEffect(() => {
    volumeRef.current = volume;
  }, [volume]);

  useEffect(() => {
    repeatRef.current = repeat;
  }, [repeat]);

  // ========================================
  // FETCH MONGODB SONGS
  // ========================================

  useEffect(() => {
    const fetchSongs = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}/api/songs`);

        if (!response.ok) {
          throw new Error("Failed to fetch songs.");
        }

        const data = await response.json();

        const songList = Array.isArray(data)
          ? data
          : data.songs || data.data || [];

        setSongs(
          songList.map((song) => ({
            ...song,
            id: song._id || song.id,
            source: song.source || "mongodb"
          }))
        );
      } catch (err) {
        console.error("MongoDB songs error:", err);
        setError("Unable to load songs. Please check your server.");
      } finally {
        setLoading(false);
      }
    };

    fetchSongs();
  }, []);

  // ========================================
  // FETCH TRENDING YOUTUBE SONGS
  // ========================================

  const fetchTrendingSongs = async () => {
    try {
      setTrendingLoading(true);
      setTrendingError("");

      const response = await fetch(
        `${API_URL}/api/youtube/trending?maxResults=12`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load trending music."
        );
      }

      const results = (data.results || []).map((video) => ({
        ...video,
        id: video.videoId || video.id,
        videoId: video.videoId || video.id,
        source: "youtube",
        artist: video.channelTitle || "YouTube"
      }));

      setTrendingSongs(results);
    } catch (err) {
      console.error("Trending music error:", err);
      setTrendingError(err.message || "Unable to load trending songs.");
    } finally {
      setTrendingLoading(false);
    }
  };

  // ========================================
  // FETCH YOUTUBE PLAYLISTS
  // ========================================

  const fetchYouTubePlaylists = async () => {
    try {
      setPlaylistsLoading(true);
      setPlaylistsError("");

      const response = await fetch(
        `${API_URL}/api/youtube/playlists?q=music&maxResults=12`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load YouTube playlists."
        );
      }

      setYoutubePlaylists(data.results || []);
    } catch (err) {
      console.error("YouTube playlists error:", err);
      setPlaylistsError(err.message || "Unable to load playlists.");
    } finally {
      setPlaylistsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrendingSongs();
    fetchYouTubePlaylists();
  }, []);

  // ========================================
  // HTML AUDIO EVENTS
  // ========================================

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const handleLoadedMetadata = () => {
      setDuration(
        Number.isFinite(audio.duration) ? audio.duration : 0
      );
    };

    const handleDurationChange = () => {
      setDuration(
        Number.isFinite(audio.duration) ? audio.duration : 0
      );
    };

    const handlePlayEvent = () => setIsPlaying(true);
    const handlePauseEvent = () => setIsPlaying(false);

    const handleEnded = () => {
      if (repeatRef.current) {
        audio.currentTime = 0;

        audio.play().catch((err) => {
          console.error("Audio replay error:", err);
        });
      } else {
        playNextRef.current?.();
      }
    };

    const handleError = () => {
      console.error("Audio playback error:", audio.error);
      setIsPlaying(false);
    };

    audio.addEventListener("timeupdate", handleTimeUpdate);
    audio.addEventListener("loadedmetadata", handleLoadedMetadata);
    audio.addEventListener("durationchange", handleDurationChange);
    audio.addEventListener("play", handlePlayEvent);
    audio.addEventListener("pause", handlePauseEvent);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("timeupdate", handleTimeUpdate);
      audio.removeEventListener("loadedmetadata", handleLoadedMetadata);
      audio.removeEventListener("durationchange", handleDurationChange);
      audio.removeEventListener("play", handlePlayEvent);
      audio.removeEventListener("pause", handlePauseEvent);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
    };
  }, []);

  // ========================================
  // INITIALIZE YOUTUBE PLAYER
  // ========================================

  useEffect(() => {
    let cancelled = false;

    const initializePlayer = async () => {
      try {
        const YT = await loadYouTubeAPI();

        if (cancelled || !youtubeHostRef.current) return;

        youtubePlayerRef.current = new YT.Player(
          youtubeHostRef.current,
          {
            height: "200",
            width: "320",
            videoId: "",

            playerVars: {
              autoplay: 0,
              controls: 1,
              rel: 0
            },

            events: {
              onReady: (event) => {
                if (cancelled) return;

                youtubeReadyRef.current = true;
                event.target.setVolume(volumeRef.current * 100);

                if (pendingVideoRef.current) {
                  event.target.loadVideoById(pendingVideoRef.current);
                  pendingVideoRef.current = null;
                }
              },

              onStateChange: (event) => {
                if (cancelled) return;

                const YT = window.YT;
                if (!YT) return;

                if (event.data === YT.PlayerState.PLAYING) {
                  setIsPlaying(true);
                  setDuration(event.target.getDuration() || 0);
                }

                if (event.data === YT.PlayerState.PAUSED) {
                  setIsPlaying(false);
                }

                if (event.data === YT.PlayerState.ENDED) {
                  if (repeatRef.current) {
                    event.target.seekTo(0, true);
                    event.target.playVideo();
                  } else {
                    playNextRef.current?.();
                  }
                }
              },

              onError: (event) => {
                console.error("YouTube playback error:", event.data);
                setIsPlaying(false);
              }
            }
          }
        );
      } catch (err) {
        console.error("YouTube player initialization error:", err);
      }
    };

    initializePlayer();

    return () => {
      cancelled = true;
      youtubeReadyRef.current = false;

      if (youtubePlayerRef.current) {
        try {
          youtubePlayerRef.current.destroy();
        } catch (err) {
          console.warn("YouTube player cleanup error:", err);
        }

        youtubePlayerRef.current = null;
      }
    };
  }, []);

  // ========================================
  // YOUTUBE PLAYBACK TIME
  // ========================================

  useEffect(() => {
    if (!isYouTubeSong || !isPlaying) return;

    const interval = setInterval(() => {
      const player = youtubePlayerRef.current;

      if (player && youtubeReadyRef.current) {
        try {
          setCurrentTime(player.getCurrentTime() || 0);
          setDuration(player.getDuration() || 0);
        } catch {
          // Player may not be ready.
        }
      }
    }, 500);

    return () => clearInterval(interval);
  }, [isYouTubeSong, isPlaying]);

  // ========================================
  // VOLUME
  // ========================================

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = volume;
    }

    const player = youtubePlayerRef.current;

    if (player && youtubeReadyRef.current) {
      try {
        player.setVolume(volume * 100);
      } catch (err) {
        console.warn("YouTube volume update failed:", err);
      }
    }
  }, [volume]);

  // ========================================
  // YOUTUBE SEARCH
  // ========================================

  const handleYouTubeSearch = async (input) => {
    // Accept a direct query string or a form event.
    if (input && typeof input.preventDefault === "function") {
      input.preventDefault();
    }

    const query = (
      typeof input === "string"
        ? input
        : input?.searchQuery ||
          input?.target?.value ||
          searchQuery
    ).trim();

    if (!query) {
      setSearchError("Please enter a song or artist name.");
      setYoutubeResults([]);
      return;
    }

    try {
      setSearchQuery(query);
      setSearchLoading(true);
      setSearchError("");
      setYoutubeResults([]);

      const response = await fetch(
        `${API_URL}/api/youtube/search?q=${encodeURIComponent(query)}&maxResults=10`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "YouTube search failed."
        );
      }

      const results = (
        data.videos ||
        data.results ||
        []
      )
        .map((video) => {
          const videoId =
            video.id?.videoId ||
            video.videoId ||
            video.id;

          return {
            ...video,
            id: videoId,
            videoId,
            source: "youtube",
            artist:
              video.channelTitle ||
              video.artist ||
              "YouTube"
          };
        })
        .filter((video) => video.videoId);

      setYoutubeResults(results);

      if (results.length === 0) {
        setSearchError(
          "No matching videos found. Try another search."
        );
      }
    } catch (err) {
      console.error("YouTube search error:", err);

      setSearchError(
        err.message || "Unable to search YouTube."
      );

      setYoutubeResults([]);
    } finally {
      setSearchLoading(false);
    }
  };

  // ========================================
  // PLAY SONG
  // ========================================

  const handlePlay = async (song, queue = null) => {
    if (!song) return;

    const audio = audioRef.current;

    // YOUTUBE SONGS

    if (song.source === "youtube" || song.videoId) {
      if (audio) audio.pause();

      const videoId = song.videoId || song.id;

      if (!videoId) {
        console.error("Missing YouTube video ID:", song);
        return;
      }

      if (
        String(currentSong?.id) === String(videoId) &&
        isYouTubeSong
      ) {
        if (isPlaying) {
          youtubePlayerRef.current?.pauseVideo();
        } else {
          youtubePlayerRef.current?.playVideo();
        }

        return;
      }

      const normalizedSong = {
        ...song,
        id: videoId,
        videoId,
        source: "youtube"
      };

      playbackQueueRef.current = youtubeResults;

      setCurrentSong(normalizedSong);
      recordSongPlay(normalizedSong);

      setCurrentTime(0);
      setDuration(0);
      setIsLiked(false);

      setIsPlaying(false);

      if (
        youtubeReadyRef.current &&
        youtubePlayerRef.current
      ) {
        youtubePlayerRef.current.loadVideoById(videoId);
      } else {
        pendingVideoRef.current = videoId;
      }

      return;
    }

    // LOCAL / MONGODB AUDIO SONGS

    const audioUrl =
      song.audioUrl || song.audio || song.previewUrl;

    if (!audioUrl) {
      console.warn("No playable audio URL found:", song);
      alert(`"${song.title}" does not have a playable audio URL.`);
      return;
    }

    if (youtubePlayerRef.current && youtubeReadyRef.current) {
      youtubePlayerRef.current.pauseVideo();
    }

    const normalizedSong = {
      ...song,
      source: song.source || "local",
      audioUrl
    };

    if (Array.isArray(queue) && queue.length > 0) {
      playbackQueueRef.current = queue;
    } else if (
      !playbackQueueRef.current.some(
        (item) => String(item.id) === String(song.id)
      )
    ) {
      playbackQueueRef.current = moodSongs;
    }

    const isSameSong =
      String(currentSong?.id) === String(song.id) &&
      currentSong?.source !== "youtube";

    if (isSameSong && audio) {
      if (audio.paused) {
        try {
          await audio.play();
        } catch (err) {
          console.error("Audio playback error:", err);
          setIsPlaying(false);
        }
      } else {
        audio.pause();
      }

      return;
    }

    try {
      const playbackUrl = new URL(audioUrl, API_URL).toString();

      setCurrentSong(normalizedSong);
      recordSongPlay(normalizedSong);

      setCurrentTime(0);
      setDuration(0);
      setIsLiked(false);

      if (!audio) return;

      setIsPlaying(false);

      audio.pause();
      audio.src = playbackUrl;
      audio.load();

      await audio.play();
    } catch (err) {
      console.error("Audio playback error:", err);
      setIsPlaying(false);

      alert(
        "Unable to play this track. Check whether its audio URL is valid."
      );
    }
  };

  // ========================================
  // PLAY A CATEGORY SONG
  // ========================================

  const playCategorySong = (song, categorySongs) => {
    handlePlay(song, categorySongs);
  };

  const playMood = (mood) => {
    const matchingSongs = moodSongs.filter(
      (song) => normalizeMood(song.mood) === mood
    );

    if (matchingSongs.length > 0) {
      playCategorySong(matchingSongs[0], matchingSongs);
    } else {
      alert(`No ${mood} songs found in your music catalogue.`);
    }
  };

  // ========================================
  // TRENDING YOUTUBE
  // ========================================

  const handlePlayTrending = (song) => {
    setYoutubeResults(trendingSongs);
    handlePlay(song);
  };

  // ========================================
  // YOUTUBE PLAYLISTS
  // ========================================

  const handleOpenPlaylist = async (playlist) => {
    try {
      setPlaylistLoadingId(playlist.playlistId);
      setPlaylistVideosError("");
      setPlaylistVideos([]);
      setActivePlaylist(playlist);

      const response = await fetch(
        `${API_URL}/api/youtube/playlists/${encodeURIComponent(
          playlist.playlistId
        )}/videos?maxResults=50`
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to load playlist songs."
        );
      }

      const videos = (data.results || []).map((video) => ({
        ...video,
        id: video.videoId || video.id,
        videoId: video.videoId || video.id,
        source: "youtube",
        artist: video.channelTitle || "YouTube"
      }));

      setPlaylistVideos(videos);
      setYoutubeResults(videos);

      if (videos.length > 0) {
        handlePlay(videos[0]);
      } else {
        setPlaylistVideosError(
          "This playlist does not contain any playable videos."
        );
      }
    } catch (err) {
      console.error("Playlist loading error:", err);
      setPlaylistVideosError(
        err.message || "Unable to load playlist songs."
      );
    } finally {
      setPlaylistLoadingId(null);
    }
  };

  // ========================================
  // NEXT SONG
  // ========================================

  const playNext = () => {
    if (isYouTubeSong && youtubeResults.length > 0) {
      const currentIndex = youtubeResults.findIndex(
        (song) => String(song.id) === String(currentSong?.id)
      );

      let nextIndex;

      if (shuffle) {
        nextIndex = Math.floor(
          Math.random() * youtubeResults.length
        );
      } else {
        nextIndex = (currentIndex + 1) % youtubeResults.length;
      }

      handlePlay(youtubeResults[nextIndex]);
      return;
    }

    const queue = playbackQueueRef.current.length
      ? playbackQueueRef.current
      : moodSongs;

    if (queue.length === 0) return;

    const currentIndex = queue.findIndex(
      (song) => String(song.id) === String(currentSong?.id)
    );

    let nextIndex;

    if (shuffle) {
      nextIndex = Math.floor(
        Math.random() * queue.length
      );
    } else {
      nextIndex =
        currentIndex < 0 ? 0 : (currentIndex + 1) % queue.length;
    }

    handlePlay(queue[nextIndex], queue);
  };

  // ========================================
  // PREVIOUS SONG
  // ========================================

  const playPrevious = () => {
    if (isYouTubeSong && youtubeResults.length > 0) {
      if (currentTime > 3) {
        youtubePlayerRef.current?.seekTo(0, true);
        return;
      }

      const currentIndex = youtubeResults.findIndex(
        (song) => String(song.id) === String(currentSong?.id)
      );

      const previousIndex =
        (currentIndex - 1 + youtubeResults.length) %
        youtubeResults.length;

      handlePlay(youtubeResults[previousIndex]);
      return;
    }

    if (currentTime > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      return;
    }

    const queue = playbackQueueRef.current.length
      ? playbackQueueRef.current
      : moodSongs;

    if (queue.length === 0) return;

    const currentIndex = queue.findIndex(
      (song) => String(song.id) === String(currentSong?.id)
    );

    const previousIndex =
      (currentIndex - 1 + queue.length) % queue.length;

    handlePlay(queue[previousIndex], queue);
  };

  playNextRef.current = playNext;

  // ========================================
  // SEEK
  // ========================================

  const handleSeek = (value) => {
    const seekTime = Number(value);

    if (isYouTubeSong) {
      if (
        youtubePlayerRef.current &&
        youtubeReadyRef.current
      ) {
        youtubePlayerRef.current.seekTo(seekTime, true);
        setCurrentTime(seekTime);
      }
    } else if (audioRef.current) {
      audioRef.current.currentTime = seekTime;
      setCurrentTime(seekTime);
    }
  };

  // ========================================
  // VOLUME
  // ========================================

  const handleVolume = (value) => {
    setVolume(Number(value));
  };

  // ========================================
  // FORMAT TIME
  // ========================================

  const formatTime = (time) => {
    if (!Number.isFinite(time) || time < 0) {
      return "0:00";
    }

    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);

    return `${minutes}:${seconds.toString().padStart(2, "0")}`;
  };

  // ========================================
  // LIKE SONG
  // ========================================

  const handleLike = () => {
    setIsLiked((previous) => !previous);
  };

  // ========================================
  // SHARED MUSIC PLAYER
  // ========================================

  const renderMusicPlayer = () => (
    <MusicPlayer
      currentSong={currentSong}
      isPlaying={isPlaying}
      onPlay={() => {
        if (!currentSong) return;

        if (isYouTubeSong) {
          if (isPlaying) {
            youtubePlayerRef.current?.pauseVideo();
          } else {
            youtubePlayerRef.current?.playVideo();
          }
        } else if (audioRef.current) {
          if (audioRef.current.paused) {
            audioRef.current.play().catch((err) => {
              console.error("Audio playback error:", err);
              setIsPlaying(false);
            });
          } else {
            audioRef.current.pause();
          }
        }
      }}
      onNext={playNext}
      onPrevious={playPrevious}
      currentTime={currentTime}
      duration={duration}
      volume={volume}
      onSeek={handleSeek}
      onVolume={handleVolume}
      shuffle={shuffle}
      onShuffle={() => setShuffle((previous) => !previous)}
      repeat={repeat}
      onRepeat={() => setRepeat((previous) => !previous)}
      formatTime={formatTime}
      onLike={handleLike}
      isLiked={isLiked}
    />
  );

  // ========================================
  // HOME DASHBOARD
  // ========================================

  const HomeDashboard = () => (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <section className="welcome-section">
          <div>
            <p className="welcome-subtitle">WELCOME BACK</p>

            <h1>
              Feel the <span>Music.</span>
            </h1>

            <p>
              Discover your sound. Explore new music.
              Enjoy every moment.
            </p>
          </div>

          <div className="welcome-icon">
            <Music2 size={70} />
          </div>
        </section>

        {/* MOOD QUICK ACCESS */}

        <section className="section">
          <div className="section-heading">
            <div>
              <p className="section-subtitle">YOUR VIBE</p>
              <h2>How are you feeling today?</h2>
            </div>

            <Link to="/mood-station" className="discovery-link">
              Explore Moods <ArrowRight size={18} />
            </Link>
          </div>

          <div className="mood-grid">
            {moodCategories.map((mood) => (
              <button
                key={mood.name}
                type="button"
                className={`mood-card ${mood.className}`}
                onClick={() => playMood(mood.name)}
              >
                <Sparkles size={20} />
                <span>{mood.name}</span>
                <ArrowRight size={18} />
              </button>
            ))}
          </div>
        </section>

        {/* MUSIC BY CATEGORY */}

        <section className="section">
          <div className="section-heading">
            <div>
              <p className="section-subtitle">
                <Headphones size={16} /> YOUR PERSONAL SOUNDTRACK
              </p>
              <h2>Music for Every Mood</h2>
              <p className="section-description">
                Explore songs selected for your mood.
              </p>
            </div>
          </div>

          {moodCategories.map((category) => {
            const categorySongs = moodSongs.filter(
              (song) => normalizeMood(song.mood) === category.name
            );

            return (
              <div
                className="mood-playlist-section"
                key={category.name}
              >
                <div className="mood-playlist-heading">
                  <div>
                    <h3>
                      {category.emoji} {category.name}
                    </h3>
                    <p>{category.description}</p>
                  </div>

                  <Link
                    to="/mood-station"
                    className="discovery-link"
                  >
                    Explore <ArrowRight size={17} />
                  </Link>
                </div>

                {categorySongs.length > 0 ? (
                  <div className="song-grid">
                    {categorySongs.map((song) => {
                      const currentlyPlaying =
                        String(currentSong?.id) === String(song.id) &&
                        !isYouTubeSong &&
                        isPlaying;

                      return (
                        <article
                          className="mood-home-song-card"
                          key={song.id}
                        >
                          <div
                            className={`mood-home-song-cover ${
                              song.color || ""
                            }`}
                          >
                            <Music2 size={38} />

                            <button
                              type="button"
                              className="mood-home-play-button"
                              onClick={() =>
                                playCategorySong(song, categorySongs)
                              }
                              aria-label={`Play ${song.title}`}
                            >
                              {currentlyPlaying ? (
                                <Pause size={21} fill="currentColor" />
                              ) : (
                                <Play size={21} fill="currentColor" />
                              )}
                            </button>
                          </div>

                          <div className="mood-home-song-info">
                            <h3 title={song.title}>
                              {song.title}
                            </h3>

                            <p>{song.artist}</p>

                            <div className="mood-home-song-meta">
                              <span>{song.genre}</span>
                              <span>{song.duration || "--:--"}</span>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ) : (
                  <p className="empty-category-message">
                    No {category.name.toLowerCase()} songs available yet.
                  </p>
                )}
              </div>
            );
          })}
        </section>

        {/* MONGODB SONGS */}

        <section className="section">
          <div className="section-heading">
            <div>
              <p className="section-subtitle">YOUR MUSIC LIBRARY</p>
              <h2>Your Library Songs</h2>
            </div>
          </div>

          {loading && <p>Loading songs...</p>}

          {error && <p className="error-message">{error}</p>}

          {!loading && !error && songs.length === 0 && (
            <p>No songs found in your library yet.</p>
          )}

          <div className="song-grid">
            {songs.map((song) => (
              <SongCard
                key={song.id}
                song={song}
                onPlay={() => handlePlay(song, songs)}
                isPlaying={
                  String(currentSong?.id) === String(song.id) &&
                  isPlaying
                }
              />
            ))}
          </div>
        </section>

        {/* TRENDING YOUTUBE SONGS */}

        <section className="section">
          <div className="section-heading">
            <div>
              <p className="section-subtitle">
                <Music2 size={16} /> YOUTUBE MUSIC
              </p>

              <h2>Trending YouTube Songs</h2>

              <p className="section-description">
                Popular music videos from YouTube in India.
              </p>
            </div>

            <button
              type="button"
              className="discovery-link"
              onClick={fetchTrendingSongs}
              disabled={trendingLoading}
            >
              <RefreshCw
                size={17}
                className={trendingLoading ? "spin-icon" : ""}
              />
              Refresh
            </button>
          </div>

          {trendingLoading && (
            <p className="loading-message">
              <LoaderCircle size={18} className="spin-icon" />
              Loading trending YouTube songs...
            </p>
          )}

          {trendingError && (
            <div className="youtube-section-error">
              <p>{trendingError}</p>
              <button type="button" onClick={fetchTrendingSongs}>
                Try Again
              </button>
            </div>
          )}

          {!trendingLoading &&
            !trendingError &&
            trendingSongs.length === 0 && (
              <p>No trending videos are available right now.</p>
            )}

          {!trendingLoading && trendingSongs.length > 0 && (
            <div className="youtube-home-grid">
              {trendingSongs.map((song, index) => {
                const currentlyPlaying =
                  String(currentSong?.id) === String(song.id) &&
                  isYouTubeSong &&
                  isPlaying;

                return (
                  <article
                    className="youtube-home-card"
                    key={song.videoId || song.id}
                  >
                    <div className="youtube-home-thumbnail">
                      {song.thumbnail ? (
                        <img
                          src={song.thumbnail}
                          alt={song.title}
                          loading="lazy"
                        />
                      ) : (
                        <Music2 size={38} />
                      )}

                      <span className="youtube-rank">
                        #{index + 1}
                      </span>

                      <button
                        type="button"
                        className="youtube-home-play"
                        onClick={() => handlePlayTrending(song)}
                        aria-label={`Play ${song.title}`}
                      >
                        {currentlyPlaying ? (
                          <Pause size={23} fill="currentColor" />
                        ) : (
                          <Play size={23} fill="currentColor" />
                        )}
                      </button>
                    </div>

                    <div className="youtube-home-info">
                      <h3 title={song.title}>{song.title}</h3>
                      <p>{song.channelTitle || "YouTube"}</p>

                      <button
                        type="button"
                        className="youtube-text-play"
                        onClick={() => handlePlayTrending(song)}
                      >
                        <Play size={15} fill="currentColor" />
                        {currentlyPlaying ? "Playing" : "Play Song"}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* YOUTUBE PLAYLISTS */}

        <section className="section">
          <div className="section-heading">
            <div>
              <p className="section-subtitle">
                <ListMusic size={16} /> YOUTUBE COLLECTIONS
              </p>

              <h2>Explore YouTube Playlists</h2>

              <p className="section-description">
                Discover music playlists and play their videos.
              </p>
            </div>

            <button
              type="button"
              className="discovery-link"
              onClick={fetchYouTubePlaylists}
              disabled={playlistsLoading}
            >
              <RefreshCw
                size={17}
                className={playlistsLoading ? "spin-icon" : ""}
              />
              Refresh
            </button>
          </div>

          {playlistsLoading && (
            <p className="loading-message">
              <LoaderCircle size={18} className="spin-icon" />
              Loading YouTube playlists...
            </p>
          )}

          {playlistsError && (
            <div className="youtube-section-error">
              <p>{playlistsError}</p>
              <button type="button" onClick={fetchYouTubePlaylists}>
                Try Again
              </button>
            </div>
          )}

          {!playlistsLoading &&
            !playlistsError &&
            youtubePlaylists.length === 0 && (
              <p>No YouTube playlists found.</p>
            )}

          {!playlistsLoading && youtubePlaylists.length > 0 && (
            <div className="youtube-home-grid">
              {youtubePlaylists.map((playlist) => (
                <article
                  className="youtube-home-card"
                  key={playlist.playlistId}
                >
                  <div className="youtube-home-thumbnail">
                    {playlist.thumbnail ? (
                      <img
                        src={playlist.thumbnail}
                        alt={playlist.title}
                        loading="lazy"
                      />
                    ) : (
                      <ListMusic size={38} />
                    )}

                    <span className="youtube-playlist-label">
                      PLAYLIST
                    </span>

                    <button
                      type="button"
                      className="youtube-home-play"
                      disabled={
                        playlistLoadingId === playlist.playlistId
                      }
                      onClick={() => handleOpenPlaylist(playlist)}
                    >
                      {playlistLoadingId === playlist.playlistId ? (
                        <LoaderCircle
                          size={23}
                          className="spin-icon"
                        />
                      ) : (
                        <Play size={23} fill="currentColor" />
                      )}
                    </button>
                  </div>

                  <div className="youtube-home-info">
                    <h3 title={playlist.title}>
                      {playlist.title}
                    </h3>

                    <p>{playlist.channelTitle || "YouTube"}</p>

                    <button
                      type="button"
                      className="youtube-text-play"
                      disabled={
                        playlistLoadingId === playlist.playlistId
                      }
                      onClick={() => handleOpenPlaylist(playlist)}
                    >
                      <Play size={15} fill="currentColor" />
                      {playlistLoadingId === playlist.playlistId
                        ? "Loading..."
                        : "Play Playlist"}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}

          {activePlaylist && (
            <div className="youtube-playlist-tracks">
              <div className="section-heading">
                <div>
                  <p className="section-subtitle">NOW EXPLORING</p>
                  <h2>{activePlaylist.title}</h2>
                  <p className="section-description">
                    {activePlaylist.channelTitle}
                  </p>
                </div>

                <button
                  type="button"
                  className="discovery-link"
                  onClick={() => {
                    setActivePlaylist(null);
                    setPlaylistVideos([]);
                    setPlaylistVideosError("");
                  }}
                >
                  Close <span aria-hidden="true">×</span>
                </button>
              </div>

              {playlistLoadingId && (
                <p className="loading-message">
                  Loading playlist videos...
                </p>
              )}

              {playlistVideosError && (
                <p className="error-message">
                  {playlistVideosError}
                </p>
              )}

              {playlistVideos.map((video, index) => {
                const currentlyPlaying =
                  String(currentSong?.id) === String(video.id) &&
                  isYouTubeSong &&
                  isPlaying;

                return (
                  <div
                    className="youtube-playlist-track"
                    key={video.videoId || video.id}
                  >
                    <span className="youtube-track-number">
                      {index + 1}
                    </span>

                    {video.thumbnail && (
                      <img
                        src={video.thumbnail}
                        alt={video.title}
                        loading="lazy"
                      />
                    )}

                    <div className="youtube-track-info">
                      <h4>{video.title}</h4>
                      <p>{video.channelTitle || "YouTube"}</p>
                    </div>

                    <button
                      type="button"
                      className="youtube-track-play"
                      onClick={() => handlePlay(video)}
                    >
                      {currentlyPlaying ? (
                        <Pause size={19} />
                      ) : (
                        <Play size={19} />
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* DISCOVERY BANNER */}

        <section className="discovery-banner">
          <div>
            <p className="section-subtitle">EXPLORE MORE</p>
            <h2>Discover music on YouTube</h2>
            <p>Search for music videos and explore more tracks.</p>
          </div>

          <Link to="/discover" className="discovery-link">
            Explore YouTube <ArrowRight size={18} />
          </Link>
        </section>

        {/* FAVOURITES BANNER */}

        <section className="discovery-banner">
          <div>
            <p className="section-subtitle">YOUR COLLECTION</p>
            <h2>Your Favourite Songs</h2>
            <p>Find all the music you have saved.</p>
          </div>

          <Link to="/favorites" className="discovery-link">
            View Favourites <Heart size={18} />
          </Link>
        </section>
      </main>

      {renderMusicPlayer()}
    </div>
  );

  // ========================================
  // YOUTUBE DISCOVER DASHBOARD
  // ========================================

  const YouTubeDashboard = () => (
    <div className="app-layout youtube-app-layout">
      <Sidebar />

      <main className="main-content youtube-main-content">
        <Navbar />

        <div className="youtube-dashboard-shell">
          <YouTubeDiscovery
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            youtubeResults={youtubeResults}
            searchLoading={searchLoading}
            searchError={searchError}
            onSearch={handleYouTubeSearch}
            onPlay={handlePlay}
            currentSong={currentSong}
            isYouTubeSong={isYouTubeSong}
          />
        </div>
      </main>

      {renderMusicPlayer()}
    </div>
  );

  // ========================================
  // MOOD STATION
  // ========================================

  const MoodStationDashboard = () => (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <MoodStation
          songs={moodSongs}
          onPlay={(song) =>
            handlePlay(
              song,
              moodSongs.filter(
                (item) =>
                  normalizeMood(item.mood) === normalizeMood(song.mood)
              )
            )
          }
          currentSong={currentSong}
          isPlaying={isPlaying}
        />
      </main>

      {renderMusicPlayer()}
    </div>
  );

  // ========================================
  // FOCUS MODE
  // ========================================

  const FocusModeDashboard = () => (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />

        <FocusMode
          onPlay={handlePlay}
          currentSong={currentSong}
          isPlaying={isPlaying}
          onResults={setYoutubeResults}
        />
      </main>

      {renderMusicPlayer()}
    </div>
  );

  // ========================================
  // STATISTICS
  // ========================================

  const StatisticsDashboard = () => (
    <div className="app-layout">
      <Sidebar />

      <main className="main-content">
        <Navbar />
        <Statistics />
      </main>

      {renderMusicPlayer()}
    </div>
  );

  // ========================================
  // APP RETURN
  // ========================================

  return (
    <>
      <audio ref={audioRef} preload="metadata" />

      {/* Hidden YouTube player host */}

      <div
        aria-hidden="true"
        style={{
          position: "fixed",
          left: "-10000px",
          top: "0",
          width: "200px",
          height: "200px",
          overflow: "hidden",
          pointerEvents: "none"
        }}
      >
        <div
          ref={youtubeHostRef}
          id="youtube-player"
          style={{
            width: "200px",
            height: "200px"
          }}
        />
      </div>

      <Routes>
        <Route path="/login" element={<Login />} />

        <Route path="/register" element={<Register />} />

        <Route path="/" element={<HomeDashboard />} />

        <Route
          path="/mood-station"
          element={<MoodStationDashboard />}
        />

        <Route
          path="/focus-mode"
          element={<FocusModeDashboard />}
        />

        <Route
          path="/discover"
          element={<YouTubeDashboard />}
        />

        <Route
          path="/youtube-discovery"
          element={<YouTubeDashboard />}
        />

        <Route
          path="/statistics"
          element={<StatisticsDashboard />}
        />

        <Route
          path="/social-feed"
          element={
            <div className="app-layout">
              <Sidebar />

              <main className="main-content">
                <Navbar />
                <SocialFeed />
              </main>

              {renderMusicPlayer()}
            </div>
          }
        />

        <Route
          path="/favorites"
          element={
            <LibraryDashboard
              onPlay={handlePlay}
              musicPlayer={renderMusicPlayer()}
              currentSong={currentSong}
              isPlaying={isPlaying}
              dashboardType="favorites"
            />
          }
        />

        <Route
          path="/library"
          element={
            <LibraryDashboard
              onPlay={handlePlay}
              musicPlayer={renderMusicPlayer()}
              currentSong={currentSong}
              isPlaying={isPlaying}
              dashboardType="library"
            />
          }
        />
      </Routes>
    </>
  );
}

export default App;
