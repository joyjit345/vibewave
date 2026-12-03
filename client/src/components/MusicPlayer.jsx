
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Heart,
  Volume2,
  VolumeX,
  Shuffle,
  Repeat,
  Music2
} from "lucide-react";

function MusicPlayer({
  currentSong,
  isPlaying,
  onPlay,
  onNext,
  onPrevious,
  currentTime = 0,
  duration = 0,
  volume = 1,
  onSeek,
  onVolume,
  shuffle = false,
  onShuffle,
  repeat = false,
  onRepeat,
  formatTime,
  onLike,
  isLiked = false
}) {
  const displayTime = (time) => {
    const safeTime = Number.isFinite(Number(time))
      ? Math.max(0, Number(time))
      : 0;

    if (typeof formatTime === "function") {
      return formatTime(safeTime);
    }

    const minutes = Math.floor(safeTime / 60);
    const seconds = Math.floor(safeTime % 60);

    return `${minutes}:${String(seconds).padStart(2, "0")}`;
  };

  const safeDuration =
    Number.isFinite(Number(duration)) && Number(duration) > 0
      ? Number(duration)
      : 0;

  const safeCurrentTime = Math.min(
    safeDuration,
    Math.max(0, Number(currentTime) || 0)
  );

  const safeVolume = Math.min(
    1,
    Math.max(0, Number(volume) || 0)
  );

  const thumbnail =
    currentSong?.artwork?.["480x480"] ||
    currentSong?.artwork?.url ||
    currentSong?.artwork ||
    currentSong?.thumbnail ||
    currentSong?.coverImage ||
    currentSong?.cover ||
    currentSong?.image ||
    currentSong?.albumArt ||
    null;

  const songTitle =
    currentSong?.title ||
    currentSong?.name ||
    "Unknown Song";

  const songArtist =
    currentSong?.artist ||
    currentSong?.channelTitle ||
    currentSong?.artistName ||
    currentSong?.user?.name ||
    "Unknown Artist";

  const sourceLabels = {
    youtube: "YouTube",
    audius: "Audius",
    jamendo: "Jamendo",
    soundcloud: "SoundCloud",
    local: "VibeWave Library",
    demo: "Demo Track"
  };

  const source = sourceLabels[currentSong?.source] ||
    (currentSong?.videoId ? "YouTube" : "VibeWave Library");

  const handleSeek = (event) => {
    onSeek?.(Number(event.target.value));
  };

  const handleVolume = (event) => {
    onVolume?.(Number(event.target.value));
  };

  // Empty player
  if (!currentSong) {
    return (
      <footer className="music-player">
        <div className="player-song">
          <div className="mini-cover">
            <Music2 size={25} />
          </div>

          <div className="player-song-info">
            <h4>No song selected</h4>
            <p>Choose a song to start listening</p>
          </div>
        </div>

        <div className="player-controls">
          <div className="control-buttons">
            <button disabled aria-label="Shuffle">
              <Shuffle size={17} />
            </button>

            <button disabled aria-label="Previous song">
              <SkipBack size={19} />
            </button>

            <button className="main-play" disabled aria-label="Play">
              <Play size={20} />
            </button>

            <button disabled aria-label="Next song">
              <SkipForward size={19} />
            </button>

            <button disabled aria-label="Repeat">
              <Repeat size={17} />
            </button>
          </div>

          <div className="progress-area">
            <span>0:00</span>
            <input
              type="range"
              min="0"
              max="100"
              value="0"
              disabled
              className="progress-slider"
              aria-label="Song progress"
            />
            <span>0:00</span>
          </div>
        </div>

        <div className="volume-control">
          <Volume2 size={19} />
          <input
            type="range"
            min="0"
            max="1"
            step="0.01"
            value="1"
            disabled
            className="volume-slider"
            aria-label="Volume"
          />
        </div>
      </footer>
    );
  }

  return (
    <footer className="music-player">

      {/* Current Song Information */}
      <div className="player-song">
        <div className="player-artwork">
          {thumbnail ? (
            <img
              src={thumbnail}
              alt={songTitle}
              className="mini-cover"
              onError={(event) => {
                event.currentTarget.style.display = "none";
                event.currentTarget.parentElement
                  ?.classList.add("artwork-fallback");
              }}
            />
          ) : (
            <div className={`mini-cover ${currentSong.color || ""}`}>
              <Music2 size={25} />
            </div>
          )}
        </div>

        <div className="player-song-info">
          <h4 title={songTitle}>{songTitle}</h4>
          <p title={songArtist}>{songArtist}</p>

          <span className="player-source">
            {source}
          </span>
        </div>

        <button
          type="button"
          className={`player-icon ${isLiked ? "control-active" : ""}`}
          onClick={() => onLike?.(currentSong)}
          aria-label={isLiked ? "Unlike song" : "Like song"}
          title={isLiked ? "Unlike" : "Like"}
        >
          <Heart
            size={18}
            fill={isLiked ? "currentColor" : "none"}
          />
        </button>
      </div>

      {/* Playback Controls */}
      <div className="player-controls">
        <div className="control-buttons">

          <button
            type="button"
            className={shuffle ? "control-active" : ""}
            onClick={onShuffle}
            aria-label="Toggle shuffle"
            title={shuffle ? "Shuffle on" : "Shuffle off"}
          >
            <Shuffle size={17} />
          </button>

          <button
            type="button"
            onClick={onPrevious}
            aria-label="Previous song"
            title="Previous"
          >
            <SkipBack size={19} />
          </button>

          <button
            type="button"
            className="main-play"
            onClick={() => onPlay?.(currentSong)}
            aria-label={isPlaying ? "Pause" : "Play"}
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause size={20} fill="currentColor" />
            ) : (
              <Play size={20} fill="currentColor" />
            )}
          </button>

          <button
            type="button"
            onClick={onNext}
            aria-label="Next song"
            title="Next"
          >
            <SkipForward size={19} />
          </button>

          <button
            type="button"
            className={repeat ? "control-active" : ""}
            onClick={onRepeat}
            aria-label="Toggle repeat"
            title={repeat ? "Repeat on" : "Repeat off"}
          >
            <Repeat size={17} />
          </button>
        </div>

        {/* Progress Bar */}
        <div className="progress-area">
          <span>{displayTime(safeCurrentTime)}</span>

          <input
            type="range"
            min="0"
            max={safeDuration || 100}
            step="0.1"
            value={safeDuration ? safeCurrentTime : 0}
            onChange={handleSeek}
            className="progress-slider"
            aria-label="Song progress"
            disabled={!safeDuration}
          />

          <span>{displayTime(safeDuration)}</span>
        </div>
      </div>

      {/* Volume Control */}
      <div className="volume-control">
        {safeVolume === 0 ? (
          <VolumeX size={19} />
        ) : (
          <Volume2 size={19} />
        )}

        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={safeVolume}
          onChange={handleVolume}
          className="volume-slider"
          aria-label="Volume"
        />
      </div>
    </footer>
  );
}

export default MusicPlayer;
