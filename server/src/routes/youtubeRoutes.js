import express from "express";

const router = express.Router();

const YOUTUBE_API_BASE = "https://www.googleapis.com/youtube/v3";
const ITUNES_API_URL = "https://itunes.apple.com/search";

const CACHE_DURATIONS = {
  search: 30 * 60 * 1000,
  trending: 60 * 60 * 1000,
  playlists: 60 * 60 * 1000,
  playlistVideos: 60 * 60 * 1000,
  itunes: 30 * 60 * 1000
};

const MAX_CACHE_ITEMS = 300;
const REQUEST_TIMEOUT_MS = 12000;

const cache = new Map();
const staleCache = new Map();
const pendingRequests = new Map();

const cleanCache = () => {
  const now = Date.now();

  for (const [key, item] of cache) {
    if (item.expiresAt <= now) cache.delete(key);
  }

  for (const [key, item] of staleCache) {
    if (item.staleUntil <= now) staleCache.delete(key);
  }
};

const makeKey = (provider, endpoint, params) => {
  const entries = [...params.entries()]
    .filter(([key]) => key !== "key")
    .sort(([a], [b]) => a.localeCompare(b));

  return `${provider}:${endpoint}:${JSON.stringify(entries)}`;
};

const saveCache = (key, data, duration) => {
  cleanCache();

  if (!cache.has(key) && cache.size >= MAX_CACHE_ITEMS) {
    const oldest = cache.keys().next().value;
    if (oldest) cache.delete(oldest);
  }

  cache.set(key, {
    data,
    expiresAt: Date.now() + duration
  });

  staleCache.set(key, {
    data,
    staleUntil: Date.now() + 86400000
  });
};

const getCache = (key) => {
  cleanCache();

  const item = cache.get(key);

  return item && item.expiresAt > Date.now()
    ? item.data
    : null;
};

const getStaleCache = (key) => {
  cleanCache();

  const item = staleCache.get(key);

  return item && item.staleUntil > Date.now()
    ? item.data
    : null;
};

const fetchWithTimeout = async (url) => {
  const controller = new AbortController();

  const timeout = setTimeout(
    () => controller.abort(),
    REQUEST_TIMEOUT_MS
  );

  try {
    return await fetch(url, {
      signal: controller.signal
    });
  } finally {
    clearTimeout(timeout);
  }
};

const getApiKey = () => process.env.YOUTUBE_API_KEY || "";

const getLimit = (value, fallback = 10, max = 25) => {
  const parsed = Number.parseInt(value, 10);

  return Math.min(
    Math.max(Number.isNaN(parsed) ? fallback : parsed, 1),
    max
  );
};

const isQuotaError = (error) =>
  ["quotaExceeded", "dailyLimitExceeded"].includes(error?.reason) ||
  /quota exceeded|daily limit/i.test(error?.message || "");

const sendError = (res, error, message) => {
  console.error(message, error);

  return res.status(error?.status || 500).json({
    success: false,
    message: error?.message || message,
    quotaExceeded: isQuotaError(error),
    results: []
  });
};

const formatVideo = (item) => {
  const videoId = item.id?.videoId || item.id;

  const snippet = item.snippet || {};
  const thumbnails = snippet.thumbnails || {};

  if (!videoId || typeof videoId !== "string") {
    return null;
  }

  return {
    id: videoId,
    videoId,
    source: "youtube",
    title: snippet.title || "Unknown Title",
    description: snippet.description || "",
    channelTitle: snippet.channelTitle || "Unknown Channel",
    artist: snippet.channelTitle || "Unknown Channel",

    thumbnail:
      thumbnails.high?.url ||
      thumbnails.medium?.url ||
      thumbnails.default?.url ||
      "",

    publishedAt: snippet.publishedAt || null,

    embedUrl: `https://www.youtube.com/embed/${videoId}`,

    externalUrl: `https://www.youtube.com/watch?v=${videoId}`,

    previewUrl: null
  };
};

// ============================================
// YOUTUBE API REQUEST + CACHE
// ============================================

const fetchYouTubeAPI = async (
  endpoint,
  params,
  apiKey,
  duration = 0
) => {
  const key = makeKey("youtube", endpoint, params);

  const cached = getCache(key);

  if (cached) {
    return cached;
  }

  if (pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }

  const promise = (async () => {
    const url = new URL(
      `${YOUTUBE_API_BASE}/${endpoint}`
    );

    const requestParams = new URLSearchParams(params);

    requestParams.set("key", apiKey);

    url.search = requestParams.toString();

    const response = await fetchWithTimeout(url.toString());

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(
        data.error?.message || "YouTube API request failed."
      );

      error.status = response.status;

      error.reason =
        data.error?.errors?.[0]?.reason || "";

      if (isQuotaError(error)) {
        error.message = "YouTube daily API quota exceeded.";
      }

      throw error;
    }

    if (duration > 0) {
      saveCache(key, data, duration);
    }

    return data;
  })();

  pendingRequests.set(key, promise);

  try {
    return await promise;
  } finally {
    if (pendingRequests.get(key) === promise) {
      pendingRequests.delete(key);
    }
  }
};

// ============================================
// ITUNES MUSIC SEARCH FALLBACK
// No API key required.
// Provides short previews, artwork and links.
// ============================================

const searchITunes = async (query, limit = 10) => {
  const params = new URLSearchParams({
    term: query,
    media: "music",
    entity: "song",
    limit: String(Math.min(limit, 50))
  });

  const key = makeKey("itunes", "search", params);

  const cached = getCache(key);

  if (cached) {
    return cached;
  }

  if (pendingRequests.has(key)) {
    return pendingRequests.get(key);
  }

  const promise = (async () => {
    const response = await fetchWithTimeout(
      `${ITUNES_API_URL}?${params}`
    );

    if (!response.ok) {
      const error = new Error(
        "Alternative music search is temporarily unavailable."
      );

      error.status = 502;

      throw error;
    }

    const data = await response.json();

    const tracks = (data.results || [])
      .filter((track) => track.trackId && track.trackName)
      .map((track) => ({
        id: `itunes-${track.trackId}`,
        trackId: track.trackId,

        source: "itunes",

        title: track.trackName,

        artist: track.artistName || "Unknown Artist",

        channelTitle: track.artistName || "Unknown Artist",

        album: track.collectionName || "",

        description: track.collectionName || "",

        thumbnail: (
          track.artworkUrl100 ||
          track.artworkUrl60 ||
          ""
        ).replace(
          /100x100bb|60x60bb/,
          "600x600bb"
        ),

        previewUrl: track.previewUrl || null,

        externalUrl: track.trackViewUrl || null,

        embedUrl: null,

        duration: track.trackTimeMillis
          ? Math.floor(track.trackTimeMillis / 1000)
          : null,

        publishedAt: track.releaseDate || null
      }));

    saveCache(
      key,
      tracks,
      CACHE_DURATIONS.itunes
    );

    return tracks;
  })();

  pendingRequests.set(key, promise);

  try {
    return await promise;
  } finally {
    if (pendingRequests.get(key) === promise) {
      pendingRequests.delete(key);
    }
  }
};

// ============================================
// 1. SEARCH MUSIC
// GET /api/youtube/search?q=lofi
// YouTube first, iTunes fallback.
// ============================================

router.get("/search", async (req, res) => {
  const { q, maxResults = 10 } = req.query;

  if (typeof q !== "string" || !q.trim()) {
    return res.status(400).json({
      success: false,
      message: "Please provide a valid search query.",
      results: []
    });
  }

  const query = q.trim().replace(/\s+/g, " ");

  const limit = getLimit(maxResults, 10, 25);

  const apiKey = getApiKey();

  // PRIMARY SOURCE: YOUTUBE
  if (apiKey) {
    const params = new URLSearchParams({
      part: "snippet",
      q: query,
      type: "video",
      videoCategoryId: "10",
      maxResults: String(limit)
    });

    const key = makeKey(
      "youtube",
      "search",
      params
    );

    try {
      const data = await fetchYouTubeAPI(
        "search",
        params,
        apiKey,
        CACHE_DURATIONS.search
      );

      const videos = (data.items || [])
        .map(formatVideo)
        .filter(Boolean);

      return res.json({
        success: true,
        message: "Music fetched from YouTube.",

        source: "youtube",

        fallbackUsed: false,

        quotaExceeded: false,

        totalResults:
          data.pageInfo?.totalResults || videos.length,

        results: videos
      });

    } catch (error) {
      console.warn(
        "YouTube search failed; trying iTunes:",
        error.message
      );

      // TRY PREVIOUSLY CACHED YOUTUBE RESULTS
      const stale = getStaleCache(key);

      if (stale?.items?.length) {
        const videos = stale.items
          .map(formatVideo)
          .filter(Boolean);

        return res.json({
          success: true,

          message: "Showing previously cached YouTube results.",

          source: "youtube-cache",

          fallbackUsed: true,

          quotaExceeded: isQuotaError(error),

          totalResults: videos.length,

          results: videos
        });
      }
    }

  } else {
    console.warn(
      "YOUTUBE_API_KEY is missing; using iTunes."
    );
  }

  // FALLBACK SOURCE: ITUNES
  try {
    const tracks = await searchITunes(
      query,
      limit
    );

    return res.json({
      success: true,

      message: tracks.length
        ? "Music fetched from the alternative catalog. Previews may be short."
        : "No matching tracks were found.",

      source: "itunes",

      fallbackUsed: true,

      quotaExceeded: Boolean(apiKey),

      totalResults: tracks.length,

      results: tracks
    });

  } catch (error) {
    console.error(
      "Alternative music search failed:",
      error
    );

    return res.status(503).json({
      success: false,

      message:
        "Music search is temporarily unavailable. Please try again shortly.",

      source: null,

      fallbackUsed: true,

      quotaExceeded: Boolean(apiKey),

      results: []
    });
  }
});

// ============================================
// 2. TRENDING MUSIC
// GET /api/youtube/trending
// ============================================

router.get("/trending", async (req, res) => {
  const apiKey = getApiKey();

  const limit = getLimit(
    req.query.maxResults,
    12,
    25
  );

  if (apiKey) {
    const params = new URLSearchParams({
      part: "snippet",
      chart: "mostPopular",
      regionCode: "IN",
      videoCategoryId: "10",
      maxResults: String(limit)
    });

    try {
      const data = await fetchYouTubeAPI(
        "videos",
        params,
        apiKey,
        CACHE_DURATIONS.trending
      );

      const videos = (data.items || [])
        .map(formatVideo)
        .filter(Boolean);

      return res.json({
        success: true,

        message: "Trending music videos fetched successfully.",

        source: "youtube",

        fallbackUsed: false,

        totalResults: videos.length,

        results: videos
      });

    } catch (error) {
      console.warn(
        "YouTube trending failed; trying iTunes:",
        error.message
      );
    }
  }

  try {
    const tracks = await searchITunes(
      "top hits",
      limit
    );

    return res.json({
      success: true,

      message: "Popular tracks from the alternative catalog.",

      source: "itunes",

      fallbackUsed: true,

      totalResults: tracks.length,

      results: tracks
    });

  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to fetch trending music."
    );
  }
});

// ============================================
// 3. YOUTUBE PLAYLISTS
// GET /api/youtube/playlists?q=bollywood
// Playlists require YouTube API.
// ============================================

router.get("/playlists", async (req, res) => {
  const apiKey = getApiKey();

  if (!apiKey) {
    return res.status(503).json({
      success: false,

      message:
        "YouTube playlists require a YouTube API key. Track search remains available through the alternative source.",

      results: []
    });
  }

  const query =
    typeof req.query.q === "string" &&
    req.query.q.trim()
      ? req.query.q.trim().replace(/\s+/g, " ")
      : "music";

  const limit = getLimit(
    req.query.maxResults,
    12,
    25
  );

  const params = new URLSearchParams({
    part: "snippet",
    q: query,
    type: "playlist",
    maxResults: String(limit),
    regionCode: "IN"
  });

  try {
    const data = await fetchYouTubeAPI(
      "search",
      params,
      apiKey,
      CACHE_DURATIONS.playlists
    );

    const playlists = (data.items || [])
      .map((item) => {
        const playlistId = item.id?.playlistId;

        const snippet = item.snippet || {};

        const thumbs = snippet.thumbnails || {};

        if (!playlistId) return null;

        return {
          id: playlistId,

          playlistId,

          source: "youtube",

          title: snippet.title || "Untitled Playlist",

          description: snippet.description || "",

          channelTitle:
            snippet.channelTitle || "Unknown Channel",

          thumbnail:
            thumbs.high?.url ||
            thumbs.medium?.url ||
            thumbs.default?.url ||
            "",

          publishedAt: snippet.publishedAt || null,

          playlistUrl:
            `https://www.youtube.com/playlist?list=${playlistId}`
        };
      })
      .filter(Boolean);

    return res.json({
      success: true,

      message: "YouTube playlists fetched successfully.",

      source: "youtube",

      totalResults:
        data.pageInfo?.totalResults || playlists.length,

      results: playlists
    });

  } catch (error) {
    return sendError(
      res,
      error,
      "Failed to fetch YouTube playlists."
    );
  }
});

// ============================================
// 4. VIDEOS IN A YOUTUBE PLAYLIST
// GET /api/youtube/playlists/PLAYLIST_ID/videos
// ============================================

router.get(
  "/playlists/:playlistId/videos",
  async (req, res) => {
    const { playlistId } = req.params;

    if (!/^[a-zA-Z0-9_-]{1,100}$/.test(playlistId)) {
      return res.status(400).json({
        success: false,

        message: "Please provide a valid YouTube playlist ID.",

        results: []
      });
    }

    const apiKey = getApiKey();

    if (!apiKey) {
      return res.status(503).json({
        success: false,

        message: "Playlist videos require a YouTube API key.",

        results: []
      });
    }

    const limit = getLimit(
      req.query.maxResults,
      25,
      50
    );

    const params = new URLSearchParams({
      part: "snippet",
      playlistId,
      maxResults: String(limit)
    });

    try {
      const data = await fetchYouTubeAPI(
        "playlistItems",
        params,
        apiKey,
        CACHE_DURATIONS.playlistVideos
      );

      const videos = (data.items || [])
        .map((item) => {
          const videoId =
            item.snippet?.resourceId?.videoId;

          if (!videoId) return null;

          return formatVideo({
            id: videoId,
            snippet: item.snippet
          });
        })
        .filter(Boolean);

      return res.json({
        success: true,

        message: "Playlist videos fetched successfully.",

        source: "youtube",

        totalResults:
          data.pageInfo?.totalResults || videos.length,

        playlistId,

        results: videos
      });

    } catch (error) {
      return sendError(
        res,
        error,
        "Failed to fetch playlist videos."
      );
    }
  }
);

export default router;