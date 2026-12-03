
import express from "express";
import { Readable } from "node:stream";

const router = express.Router();

const AUDIUS_API = "https://api.audius.co/v1";

// ==========================================
// SEARCH AUDIUS TRACKS
// ==========================================

router.get("/search", async (req, res) => {
  try {
    const query = String(req.query.q || "").trim();

    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      25
    );

    if (!query) {
      return res.status(400).json({
        success: false,
        message: "Please enter a song name or artist."
      });
    }

    const url = new URL(`${AUDIUS_API}/tracks/search`);

    url.searchParams.set("query", query);
    url.searchParams.set("limit", String(limit));

    const response = await fetch(url, {
      method: "GET",
      headers: {
        Accept: "application/json"
      },
      signal: AbortSignal.timeout(20000)
    });

    if (!response.ok) {
      throw new Error(`Audius API returned status ${response.status}`);
    }

    const result = await response.json();

    const tracks = (result.data || [])
      .filter((track) => {
        return (
          track.id &&
          track.is_streamable === true
        );
      })
      .map((track) => ({
        id: String(track.id),

        title: track.title || "Unknown Track",

        artist: track.user?.name || "Unknown Artist",

        artwork:
          track.artwork?.["480x480"] ||
          track.artwork?._480x480 ||
          track.artwork?.["150x150"] ||
          track.artwork?._150x150 ||
          null,

        duration: Number(track.duration) || 0,

        genre: track.genre || "",

        source: "audius",

        audioUrl: `/api/audius/stream/${encodeURIComponent(track.id)}`,

        permalink: track.permalink || ""
      }));

    return res.json({
      success: true,
      count: tracks.length,
      tracks
    });

  } catch (error) {
    console.error("Audius search error:", error);

    return res.status(502).json({
      success: false,
      message: "Unable to search Audius. Please try again."
    });
  }
});


// ==========================================
// STREAM AUDIUS TRACKS
// Supports HTTP Range Requests for seeking
// ==========================================

router.get("/stream/:trackId", async (req, res) => {
  try {
    const trackId = req.params.trackId;

    // Validate track ID
    if (!/^[a-zA-Z0-9_-]+$/.test(trackId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid Audius track ID."
      });
    }

    const streamUrl =
      `${AUDIUS_API}/tracks/${encodeURIComponent(trackId)}/stream`;

    // Forward browser range requests to Audius
    const headers = {
      Accept: "audio/mpeg"
    };

    if (req.headers.range) {
      headers.Range = req.headers.range;
    }

    // Request audio from Audius
    const upstream = await fetch(streamUrl, {
      method: "GET",
      headers,
      redirect: "follow"
    });

    if (!upstream.ok || !upstream.body) {
      console.error(
        "Audius stream failed:",
        upstream.status,
        upstream.statusText
      );

      return res.status(
        upstream.status >= 400 ? upstream.status : 502
      ).json({
        success: false,
        message: "This Audius track is currently unavailable."
      });
    }

    // Preserve audio and range response headers
    const headersToForward = [
      "content-type",
      "content-length",
      "content-range",
      "accept-ranges",
      "etag",
      "last-modified"
    ];

    headersToForward.forEach((header) => {
      const value = upstream.headers.get(header);

      if (value) {
        res.setHeader(header, value);
      }
    });

    // Fallback audio content type
    if (!res.hasHeader("content-type")) {
      res.setHeader("Content-Type", "audio/mpeg");
    }

    // Allow the browser to seek through the audio
    res.setHeader("Accept-Ranges", "bytes");

    res.setHeader("Cache-Control", "no-store");

    // Preserve the upstream HTTP status (200 or 206)
    res.status(upstream.status);

    // Stream the audio to the browser
    Readable.fromWeb(upstream.body).pipe(res);

  } catch (error) {
    console.error("Audius streaming error:", error);

    if (!res.headersSent) {
      return res.status(502).json({
        success: false,
        message: "Unable to stream this Audius track."
      });
    }

    res.destroy(error);
  }
});

export default router;
