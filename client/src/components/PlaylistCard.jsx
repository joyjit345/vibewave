
import { Play } from "lucide-react";

function PlaylistCard({ playlist }) {
  return (
    <div className="playlist-card">
      <div className={`playlist-cover ${playlist.color}`}>
        <span>{playlist.icon}</span>
        <button aria-label={`Play ${playlist.title}`}>
          <Play size={18} fill="currentColor" />
        </button>
      </div>

      <div>
        <h3>{playlist.title}</h3>
        <p>{playlist.description}</p>
      </div>
    </div>
  );
}

export default PlaylistCard;
