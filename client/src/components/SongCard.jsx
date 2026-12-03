
import { Play } from "lucide-react";

function SongCard({ song, onPlay }) {
  return (
    <div className="song-card">

      <div className={`song-cover ${song.color || ""}`}>

        {/* Album Artwork */}
        {song.coverImage && (
          <img
            src={song.coverImage}
            alt={`${song.title} album artwork`}
            onError={(e) => {
              e.currentTarget.style.display = "none";
            }}
          />
        )}

        {/* Fallback Music Note */}
        <span>♫</span>

        {/* Play Button */}
        <button
          className="cover-play"
          onClick={() => onPlay(song)}
          aria-label={`Play ${song.title}`}
        >
          <Play size={19} fill="currentColor" />
        </button>

      </div>

      <h3>{song.title}</h3>

      <p>{song.artist}</p>

    </div>
  );
}

export default SongCard;
