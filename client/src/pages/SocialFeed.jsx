
import { useState } from "react";
import {
  Heart,
  MessageCircle,
  Share2,
  Music2,
  ImagePlus,
  Send,
  MoreHorizontal,
  Headphones,
  Users,
  TrendingUp
} from "lucide-react";

const initialPosts = [
  {
    id: 1,
    name: "Alex Morgan",
    username: "@alexmusic",
    avatar: "A",
    time: "12 minutes ago",
    text: "This track has been on repeat all day! 🎧 What are you listening to?",
    song: "Midnight Dreams",
    artist: "VibeWave Selection",
    likes: 24,
    comments: ["This is such a vibe!", "Adding it to my playlist."],
    liked: false,
    color: "social-purple"
  },
  {
    id: 2,
    name: "Sarah Williams",
    username: "@sarahvibes",
    avatar: "S",
    time: "1 hour ago",
    text: "Some music for a peaceful evening. Sometimes you just need to slow down. 🌙",
    song: "Ocean Waves",
    artist: "Chill Collection",
    likes: 18,
    comments: ["Perfect evening music."],
    liked: false,
    color: "social-blue"
  },
  {
    id: 3,
    name: "Ryan Cooper",
    username: "@ryanbeats",
    avatar: "R",
    time: "3 hours ago",
    text: "Workout playlist is ready! Time to get moving. ⚡",
    song: "Power Mode",
    artist: "Workout Mix",
    likes: 32,
    comments: [],
    liked: false,
    color: "social-orange"
  }
];

function SocialFeed() {
  const [posts, setPosts] = useState(initialPosts);
  const [newPost, setNewPost] = useState("");
  const [commentInputs, setCommentInputs] = useState({});
  const [showComments, setShowComments] = useState({});
  const [activeTab, setActiveTab] = useState("For You");

  const handleCreatePost = (event) => {
    event.preventDefault();

    if (!newPost.trim()) return;

    const post = {
      id: Date.now(),
      name: "You",
      username: "@you",
      avatar: "Y",
      time: "Just now",
      text: newPost.trim(),
      song: "",
      artist: "",
      likes: 0,
      comments: [],
      liked: false,
      color: "social-purple"
    };

    setPosts((previous) => [post, ...previous]);
    setNewPost("");
  };

  const handleLike = (postId) => {
    setPosts((previous) =>
      previous.map((post) =>
        post.id === postId
          ? {
              ...post,
              liked: !post.liked,
              likes: post.likes + (post.liked ? -1 : 1)
            }
          : post
      )
    );
  };

  const handleComment = (event, postId) => {
    event.preventDefault();

    const comment = commentInputs[postId]?.trim();

    if (!comment) return;

    setPosts((previous) =>
      previous.map((post) =>
        post.id === postId
          ? {
              ...post,
              comments: [...post.comments, comment]
            }
          : post
      )
    );

    setCommentInputs((previous) => ({
      ...previous,
      [postId]: ""
    }));
  };

  return (
    <div className="social-feed-page">

      {/* HERO */}
      <section className="social-hero">
        <div className="social-hero-content">
          <span className="social-eyebrow">
            <Users size={15} />
            THE VIBEWAVE COMMUNITY
          </span>

          <h1>
            Music brings us <span>together.</span>
          </h1>

          <p>
            Share your favourite tracks, discover new sounds,
            and connect with people who love music just like you.
          </p>
        </div>

        <div className="social-hero-art">
          <Headphones size={75} />
          <span>♫</span>
        </div>
      </section>

      {/* COMMUNITY STATS */}
      <section className="social-stats">
        <div className="social-stat-card">
          <Users size={22} />
          <div>
            <h3>Community</h3>
            <p>Music lovers together</p>
          </div>
        </div>

        <div className="social-stat-card">
          <TrendingUp size={22} />
          <div>
            <h3>Trending</h3>
            <p>Discover popular posts</p>
          </div>
        </div>

        <div className="social-stat-card">
          <Music2 size={22} />
          <div>
            <h3>Music Sharing</h3>
            <p>Share what you love</p>
          </div>
        </div>
      </section>

      <div className="social-feed-layout">

        {/* MAIN FEED */}
        <main className="social-main">

          {/* CREATE POST */}
          <section className="social-create-card">
            <div className="social-create-heading">
              <div className="social-avatar social-you-avatar">Y</div>
              <div>
                <h3>Share your vibe</h3>
                <p>What's playing in your world?</p>
              </div>
            </div>

            <form onSubmit={handleCreatePost}>
              <textarea
                value={newPost}
                onChange={(event) => setNewPost(event.target.value)}
                placeholder="What music are you enjoying today?"
                rows={3}
                maxLength={500}
              />

              <div className="social-create-footer">
                <span>
                  <ImagePlus size={17} />
                  Music and photo sharing coming soon
                </span>

                <button type="submit" disabled={!newPost.trim()}>
                  <Send size={16} />
                  Share Post
                </button>
              </div>
            </form>
          </section>

          {/* FEED TABS */}
          <div className="social-feed-heading">
            <div>
              <p className="social-section-label">YOUR COMMUNITY</p>
              <h2>Community Feed</h2>
            </div>

            <div className="social-feed-tabs">
              {["For You", "Following"].map((tab) => (
                <button
                  type="button"
                  key={tab}
                  className={activeTab === tab ? "active" : ""}
                  onClick={() => setActiveTab(tab)}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {activeTab === "Following" && (
            <p className="social-info-message">
              Followed-user posts will appear here when following
              functionality is connected.
            </p>
          )}

          {/* POSTS */}
          <div className="social-post-list">
            {posts.map((post) => (
              <article className="social-post-card" key={post.id}>

                <div className="social-post-header">
                  <div className={`social-avatar ${post.color}`}>
                    {post.avatar}
                  </div>

                  <div className="social-user-details">
                    <h3>{post.name}</h3>
                    <p>{post.username} · {post.time}</p>
                  </div>

                  <button
                    type="button"
                    className="social-more-button"
                    aria-label="More post options"
                    title="More options"
                  >
                    <MoreHorizontal size={22} />
                  </button>
                </div>

                <p className="social-post-text">{post.text}</p>

                {post.song && (
                  <div className="social-shared-song">
                    <div className="social-song-art">
                      <Music2 size={26} />
                    </div>

                    <div className="social-song-details">
                      <h4>{post.song}</h4>
                      <p>{post.artist}</p>
                    </div>

                    <span className="social-song-label">
                      SHARED TRACK
                    </span>
                  </div>
                )}

                <div className="social-post-actions">
                  <button
                    type="button"
                    className={post.liked ? "liked" : ""}
                    onClick={() => handleLike(post.id)}
                  >
                    <Heart
                      size={19}
                      fill={post.liked ? "currentColor" : "none"}
                    />
                    {post.likes}
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setShowComments((previous) => ({
                        ...previous,
                        [post.id]: !previous[post.id]
                      }))
                    }
                  >
                    <MessageCircle size={19} />
                    {post.comments.length}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: `Post by ${post.name}`,
                          text: post.text
                        }).catch(() => {});
                      } else if (navigator.clipboard) {
                        navigator.clipboard.writeText(post.text);
                        alert("Post text copied!");
                      }
                    }}
                  >
                    <Share2 size={18} />
                    Share
                  </button>
                </div>

                {showComments[post.id] && (
                  <div className="social-comments">
                    {post.comments.map((comment, index) => (
                      <p key={`${post.id}-${index}`}>
                        <strong>Community member:</strong> {comment}
                      </p>
                    ))}

                    <form
                      onSubmit={(event) => handleComment(event, post.id)}
                      className="social-comment-form"
                    >
                      <input
                        type="text"
                        placeholder="Write a comment..."
                        value={commentInputs[post.id] || ""}
                        onChange={(event) =>
                          setCommentInputs((previous) => ({
                            ...previous,
                            [post.id]: event.target.value
                          }))
                        }
                      />

                      <button
                        type="submit"
                        disabled={!commentInputs[post.id]?.trim()}
                        aria-label="Send comment"
                      >
                        <Send size={17} />
                      </button>
                    </form>
                  </div>
                )}

              </article>
            ))}
          </div>
        </main>

        {/* RIGHT SIDEBAR */}
        <aside className="social-right-sidebar">

          <section className="social-side-card">
            <h3>About VibeWave Social</h3>
            <p>
              A place to discover music, share your listening
              moments, and connect with the community.
            </p>
          </section>

          <section className="social-side-card">
            <h3>Trending Topics</h3>

            <div className="social-trending-item">
              <span>#NowPlaying</span>
              <p>Share what you're listening to</p>
            </div>

            <div className="social-trending-item">
              <span>#ChillVibes</span>
              <p>Relax and discover new sounds</p>
            </div>

            <div className="social-trending-item">
              <span>#WorkoutMusic</span>
              <p>Find your motivation</p>
            </div>
          </section>

          <section className="social-side-card social-community-card">
            <Users size={25} />
            <h3>Your music community awaits.</h3>
            <p>Share a post and start a conversation.</p>
          </section>

        </aside>
      </div>
    </div>
  );
}

export default SocialFeed;
