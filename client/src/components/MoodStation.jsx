
import { useMemo, useState } from "react";
import {
  Play,
  Pause,
  Music2,
  Sparkles,
  Headphones,
  Search
} from "lucide-react";

const moodOptions = [
  {
    name: "All",
    emoji: "🎧",
    description: "Every vibe, all in one place",
    color: "mood-all"
  },
  {
    name: "Chill",
    emoji: "🌙",
    description: "Relax, unwind and enjoy",
    color: "mood-relaxed"
  },
  {
    name: "Focus",
    emoji: "🎯",
    description: "Music for study and concentration",
    color: "mood-focus"
  },
  {
    name: "Workout",
    emoji: "🏋️",
    description: "Power up your workout",
    color: "mood-energetic"
  },
  {
    name: "Happy",
    emoji: "☀️",
    description: "Feel-good music",
    color: "mood-happy"
  }
];

// Support older mood names in existing song data.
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

function MoodStation({
  songs = [],
  onPlay,
  currentSong,
  isPlaying
}) {
  const [selectedMood, setSelectedMood] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSongs = useMemo(() => {
    const query = searchQuery.toLowerCase().trim();

    return songs.filter((song) => {
      const songMood = normalizeMood(song.mood);

      const matchesMood =
        selectedMood === "All" || songMood === selectedMood;

      const matchesSearch =
        !query ||
        song.title?.toLowerCase().includes(query) ||
        song.artist?.toLowerCase().includes(query) ||
        song.genre?.toLowerCase().includes(query);

      return matchesMood && matchesSearch;
    });
  }, [songs, selectedMood, searchQuery]);

  const selectedMoodInfo = moodOptions.find(
    (mood) => mood.name === selectedMood
  );

  const handlePlay = (song) => {
    if (!song) return;

    if (!song.audioUrl && !song.videoId && !song.youtubeId) {
      console.warn(
        `No playable audio source found for "${song.title}".`,
        song
      );
      alert(
        `"${song.title}" does not have a playable audio source yet.`
      );
      return;
    }

    if (typeof onPlay === "function") {
      onPlay(song);
    } else {
      console.error("MoodStation: onPlay function was not provided.");
    }
  };

  const isCurrentSongPlaying = (song) => {
    return (
      String(currentSong?.id) === String(song.id) &&
      isPlaying
    );
  };

  return (
    <div className="mood-station">

      {/* HERO SECTION */}
      <section className="mood-hero">
        <div className="mood-hero-content">
          <span className="mood-eyebrow">
            <Sparkles size={15} />
            YOUR PERSONAL SOUNDTRACK
          </span>

          <h1>
            Music for every <span>mood.</span>
          </h1>

          <p>
            Whatever you're feeling today, there's a sound
            waiting for you. Choose your mood and let the
            music take over.
          </p>

          <div className="mood-hero-tags">
            <span>
              <Headphones size={15} />
              Discover your vibe
            </span>

            <span>
              <Music2 size={15} />
              Find your sound
            </span>
          </div>
        </div>

        <div className="mood-hero-art">
          <div className="mood-orbit orbit-one"></div>
          <div className="mood-orbit orbit-two"></div>

          <div className="mood-hero-icon">
            <Music2 size={76} />
          </div>

          <span className="floating-note note-one">♫</span>
          <span className="floating-note note-two">♪</span>
          <span className="floating-note note-three">♫</span>
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <section className="mood-section">
        <div className="mood-section-heading">
          <div>
            <span className="mood-section-label">
              EXPLORE BY CATEGORY
            </span>

            <h2>What's your mood today?</h2>

            <p>
              Choose a category to discover your music.
            </p>
          </div>
        </div>

        <div className="mood-cards">
          {moodOptions.map((mood) => (
            <button
              type="button"
              key={mood.name}
              className={`mood-card ${mood.color} ${
                selectedMood === mood.name ? "selected" : ""
              }`}
              onClick={() => setSelectedMood(mood.name)}
              aria-pressed={selectedMood === mood.name}
            >
              <span className="mood-card-emoji">
                {mood.emoji}
              </span>

              <span className="mood-card-name">
                {mood.name}
              </span>

              <span className="mood-card-description">
                {mood.description}
              </span>

              <span className="mood-card-arrow">↗</span>
            </button>
          ))}
        </div>
      </section>

      {/* SONG SECTION */}
      <section className="mood-section mood-songs-section">
        <div className="mood-songs-heading">
          <div>
            <span className="mood-section-label">
              YOUR SOUNDTRACK
            </span>

            <h2>
              {selectedMood === "All"
                ? "Explore your music"
                : `${selectedMoodInfo?.emoji || ""} ${selectedMood} music`}
            </h2>

            <p>
              {filteredSongs.length}{" "}
              {filteredSongs.length === 1 ? "song" : "songs"} found
            </p>
          </div>

          <div className="mood-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search songs or artists..."
              value={searchQuery}
              onChange={(event) =>
                setSearchQuery(event.target.value)
              }
            />
          </div>
        </div>

        {filteredSongs.length > 0 ? (
          <div className="mood-song-list">
            {filteredSongs.map((song, index) => {
              const playing = isCurrentSongPlaying(song);
              const isCurrent =
                String(currentSong?.id) === String(song.id);

              return (
                <div
                  className={`mood-song-row ${
                    isCurrent ? "currently-selected" : ""
                  }`}
                  key={song.id}
                >
                  <span className="mood-song-number">
                    {playing ? (
                      <span className="playing-bars">
                        <i></i>
                        <i></i>
                        <i></i>
                      </span>
                    ) : (
                      String(index + 1).padStart(2, "0")
                    )}
                  </span>

                  <div
                    className={`mood-song-cover ${
                      song.color || ""
                    }`}
                  >
                    <Music2 size={23} />
                  </div>

                  <div className="mood-song-info">
                    <h3>{song.title}</h3>
                    <p>{song.artist}</p>
                  </div>

                  <span className="mood-song-genre">
                    {song.genre}
                  </span>

                  <span className="mood-song-tag">
                    {normalizeMood(song.mood)}
                  </span>

                  <span className="mood-song-duration">
                    {song.duration || "--:--"}
                  </span>

                  <button
                    type="button"
                    className="mood-play-button"
                    onClick={() => handlePlay(song)}
                    aria-label={
                      playing
                        ? `Playing ${song.title}`
                        : `Play ${song.title}`
                    }
                    title={
                      playing ? "Currently playing" : "Play song"
                    }
                  >
                    {playing ? (
                      <Pause size={18} fill="currentColor" />
                    ) : (
                      <Play size={18} fill="currentColor" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="mood-empty">
            <Music2 size={38} />

            <h3>No songs found</h3>

            <p>
              Try another category or search for a different song.
            </p>

            <button
              type="button"
              onClick={() => {
                setSelectedMood("All");
                setSearchQuery("");
              }}
            >
              Show all songs
            </button>
          </div>
        )}
      </section>

      {/* BOTTOM BANNER */}
      <section className="mood-bottom-banner">
        <div className="mood-bottom-icon">
          <Sparkles size={30} />
        </div>

        <div>
          <h3>Every mood deserves a soundtrack.</h3>
          <p>
            Keep exploring and find the music that feels like you.
          </p>
        </div>
      </section>
    </div>
  );
}

export default MoodStation;
