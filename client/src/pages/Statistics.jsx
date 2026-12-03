
import { useEffect, useMemo, useState } from "react";
import {
  BarChart3,
  Clock3,
  Heart,
  Music2,
  PlayCircle,
  TrendingUp,
  Headphones,
  CalendarDays,
  Disc3,
  Activity,
  Radio,
  Award,
  ArrowUpRight
} from "lucide-react";

import "./Statistics.css";

const STORAGE_KEY = "vibewave_listening_history";

function Statistics() {
  const [history, setHistory] = useState([]);

  const [period, setPeriod] = useState("week");

  useEffect(() => {
    const loadHistory = () => {
      try {
        const saved = JSON.parse(
          localStorage.getItem(STORAGE_KEY) || "[]"
        );

        setHistory(Array.isArray(saved) ? saved : []);
      } catch {
        setHistory([]);
      }
    };

    loadHistory();

    window.addEventListener("storage", loadHistory);

    return () => {
      window.removeEventListener("storage", loadHistory);
    };
  }, []);

  const now = new Date();

  const filteredHistory = useMemo(() => {
    return history.filter((song) => {
      if (!song.playedAt) return false;

      const playedDate = new Date(song.playedAt);

      if (Number.isNaN(playedDate.getTime())) return false;

      const difference =
        now.getTime() - playedDate.getTime();

      if (period === "week") {
        return difference <= 7 * 24 * 60 * 60 * 1000;
      }

      if (period === "month") {
        return difference <= 30 * 24 * 60 * 60 * 1000;
      }

      return true;
    });
  }, [history, period]);

  const totalPlays = filteredHistory.length;

  const uniqueTracks = new Set(
    filteredHistory.map((song) => song.videoId || song.id || song.title)
  ).size;

  const uniqueArtists = new Set(
    filteredHistory
      .map((song) => song.artist)
      .filter(Boolean)
  ).size;

  const totalMinutes = filteredHistory.reduce(
    (total, song) => total + (Number(song.durationMinutes) || 0),
    0
  );

  const favorites = useMemo(() => {
    const saved = JSON.parse(
      localStorage.getItem("vibewave_favorites") || "[]"
    );

    return Array.isArray(saved) ? saved.length : 0;
  }, []);

  const topTracks = useMemo(() => {
    const counts = {};

    filteredHistory.forEach((song) => {
      const key = song.videoId || song.id || song.title;

      if (!key) return;

      if (!counts[key]) {
        counts[key] = {
          ...song,
          plays: 0
        };
      }

      counts[key].plays++;
    });

    return Object.values(counts)
      .sort((a, b) => b.plays - a.plays)
      .slice(0, 5);
  }, [filteredHistory]);

  const topArtists = useMemo(() => {
    const counts = {};

    filteredHistory.forEach((song) => {
      if (!song.artist) return;

      counts[song.artist] =
        (counts[song.artist] || 0) + 1;
    });

    return Object.entries(counts)
      .map(([artist, plays]) => ({
        artist,
        plays
      }))
      .sort((a, b) => b.plays - a.plays)
      .slice(0, 5);
  }, [filteredHistory]);

  const weeklyActivity = useMemo(() => {
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const result = days.map((day) => ({
      day,
      plays: 0
    }));

    filteredHistory.forEach((song) => {
      const date = new Date(song.playedAt);

      if (!Number.isNaN(date.getTime())) {
        result[date.getDay()].plays++;
      }
    });

    return result;
  }, [filteredHistory]);

  const maxPlays = Math.max(
    ...weeklyActivity.map((day) => day.plays),
    1
  );

  const formatDuration = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = Math.round(minutes % 60);

    if (hours === 0) return `${remainingMinutes} min`;

    return `${hours}h ${remainingMinutes}m`;
  };

  const clearHistory = () => {
    const confirmed = window.confirm(
      "Are you sure you want to clear your listening statistics?"
    );

    if (!confirmed) return;

    localStorage.removeItem(STORAGE_KEY);
    setHistory([]);
  };

  return (
    <div className="statistics-page">

      {/* HEADER */}

      <div className="statistics-header">
        <div>
          <div className="statistics-eyebrow">
            <BarChart3 size={16} />
            YOUR MUSIC INSIGHTS
          </div>

          <h1>
            Statistics <span>Dashboard</span>
          </h1>

          <p>
            Discover your listening habits and explore
            your musical journey.
          </p>
        </div>

        <div className="statistics-header-icon">
          <Activity size={35} />
        </div>
      </div>

      {/* FILTER */}

      <div className="statistics-toolbar">
        <div className="statistics-period">
          <button
            className={period === "week" ? "active" : ""}
            onClick={() => setPeriod("week")}
          >
            7 Days
          </button>

          <button
            className={period === "month" ? "active" : ""}
            onClick={() => setPeriod("month")}
          >
            30 Days
          </button>

          <button
            className={period === "all" ? "active" : ""}
            onClick={() => setPeriod("all")}
          >
            All Time
          </button>
        </div>

        <button
          className="statistics-clear"
          onClick={clearHistory}
        >
          Clear History
        </button>
      </div>

      {/* STAT CARDS */}

      <div className="statistics-cards">

        <div className="stat-card stat-purple">
          <div className="stat-card-top">
            <div className="stat-icon">
              <PlayCircle />
            </div>

            <TrendingUp size={18} />
          </div>

          <h2>{totalPlays}</h2>
          <p>Total Plays</p>
          <span>In selected period</span>
        </div>

        <div className="stat-card stat-blue">
          <div className="stat-card-top">
            <div className="stat-icon">
              <Clock3 />
            </div>

            <Headphones size={18} />
          </div>

          <h2>{formatDuration(totalMinutes)}</h2>
          <p>Listening Time</p>
          <span>Estimated tracked time</span>
        </div>

        <div className="stat-card stat-pink">
          <div className="stat-card-top">
            <div className="stat-icon">
              <Heart />
            </div>

            <Award size={18} />
          </div>

          <h2>{favorites}</h2>
          <p>Favorite Songs</p>
          <span>Saved in your library</span>
        </div>

        <div className="stat-card stat-orange">
          <div className="stat-card-top">
            <div className="stat-icon">
              <Music2 />
            </div>

            <Disc3 size={18} />
          </div>

          <h2>{uniqueArtists}</h2>
          <p>Artists Played</p>
          <span>{uniqueTracks} unique tracks</span>
        </div>

      </div>

      {/* LISTENING ACTIVITY */}

      <div className="statistics-main-grid">

        <section className="statistics-panel activity-panel">

          <div className="statistics-section-heading">
            <div>
              <h2>Listening Activity</h2>
              <p>Your listening activity by day of the week</p>
            </div>

            <div className="panel-icon">
              <CalendarDays />
            </div>
          </div>

          <div className="activity-chart">

            {weeklyActivity.map((day) => (
              <div
                className="activity-column"
                key={day.day}
              >
                <span className="activity-value">
                  {day.plays}
                </span>

                <div className="activity-bar-container">
                  <div
                    className="activity-bar"
                    style={{
                      height: `${(day.plays / maxPlays) * 100}%`
                    }}
                  />
                </div>

                <span className="activity-day">
                  {day.day}
                </span>
              </div>
            ))}

          </div>

        </section>

        {/* TOP ARTISTS */}

        <section className="statistics-panel">

          <div className="statistics-section-heading">
            <div>
              <h2>Top Artists</h2>
              <p>Your most-played artists</p>
            </div>

            <Radio className="panel-icon" />
          </div>

          <div className="top-artists-list">

            {topArtists.length > 0 ? (
              topArtists.map((artist, index) => (
                <div
                  className="artist-row"
                  key={artist.artist}
                >
                  <div className="artist-rank">
                    {index + 1}
                  </div>

                  <div className="artist-info">
                    <h4>{artist.artist}</h4>
                    <span>{artist.plays} plays</span>
                  </div>

                  <ArrowUpRight size={17} />
                </div>
              ))
            ) : (
              <div className="statistics-empty-small">
                <Music2 size={28} />
                <p>No artist data yet</p>
              </div>
            )}

          </div>

        </section>

      </div>

      {/* TOP TRACKS */}

      <section className="statistics-panel top-tracks-panel">

        <div className="statistics-section-heading">
          <div>
            <h2>Top Tracks</h2>
            <p>The songs you play most often</p>
          </div>

          <Disc3 className="panel-icon" />
        </div>

        {topTracks.length > 0 ? (

          <div className="top-tracks-list">

            {topTracks.map((song, index) => (
              <div
                className="top-track-row"
                key={song.videoId || song.id || song.title}
              >
                <span className="track-number">
                  {String(index + 1).padStart(2, "0")}
                </span>

                <div className="track-cover">
                  {song.thumbnail ? (
                    <img
                      src={song.thumbnail}
                      alt={song.title || "Track artwork"}
                    />
                  ) : (
                    <Music2 size={22} />
                  )}
                </div>

                <div className="track-details">
                  <h4>{song.title || "Unknown Track"}</h4>
                  <p>{song.artist || "Unknown Artist"}</p>
                </div>

                <div className="track-play-count">
                  <PlayCircle size={16} />
                  {song.plays} plays
                </div>
              </div>
            ))}

          </div>

        ) : (
          <div className="statistics-empty">
            <div className="empty-music-icon">
              <Headphones size={38} />
            </div>

            <h3>Your music journey starts here</h3>

            <p>
              Play some music in VibeWave and your
              listening statistics will appear here.
            </p>
          </div>
        )}

      </section>

      {/* RECENTLY PLAYED */}

      <section className="statistics-panel recent-panel">

        <div className="statistics-section-heading">
          <div>
            <h2>Recently Played</h2>
            <p>Your latest listening activity</p>
          </div>

          <Clock3 className="panel-icon" />
        </div>

        {filteredHistory.length > 0 ? (
          <div className="recent-list">

            {[...filteredHistory]
              .sort(
                (a, b) =>
                  new Date(b.playedAt) - new Date(a.playedAt)
              )
              .slice(0, 6)
              .map((song, index) => (
                <div
                  className="recent-row"
                  key={`${song.videoId || song.id}-${index}`}
                >
                  <Music2 size={19} />

                  <div>
                    <h4>{song.title || "Unknown Track"}</h4>
                    <p>{song.artist || "Unknown Artist"}</p>
                  </div>

                  <span>
                    {new Date(song.playedAt).toLocaleDateString()}
                  </span>
                </div>
              ))}

          </div>
        ) : (
          <p className="statistics-no-recent">
            No recent listening activity.
          </p>
        )}

      </section>

      <div className="statistics-footer">
        <span>
          <Headphones size={15} />
          Made for your music journey
        </span>
      </div>

    </div>
  );
}

export default Statistics;
