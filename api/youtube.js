// The browser asks this function for videos, and this function asks YouTube.
// That keeps the API key on the server, where visitors can't see it.
//
// Google gives 10,000 free units a day. A search costs 100 units and everything
// else here costs 1, so search is only used where there is no other way.

const API_URL = "https://www.googleapis.com/youtube/v3";
const REGION = "IN";

// YouTube has its own "most popular" lists for these
const POPULAR_LISTS = { home: "", music: "10", films: "1", gaming: "20" };

// The rest are searches
const SEARCHES = {
  live: { q: "live", eventType: "live" },
  news: { q: "news today" },
  sports: { q: "sports highlights" },
  shopping: { q: "shopping haul" },
  learning: { q: "learn something new" },
  fashion: { q: "fashion" },
};

class ApiError extends Error {
  constructor(status, code) {
    super(code);
    this.status = status;
    this.code = code;
  }
}

async function callYouTube(path, params) {
  const key = process.env.YOUTUBE_API_KEY;
  if (!key) throw new ApiError(500, "missing-key");

  const response = await fetch(
    `${API_URL}/${path}?${new URLSearchParams(params)}`,
    { headers: { "X-Goog-Api-Key": key } }
  );
  const data = await response.json();
  if (response.ok) return data.items ?? [];

  const reason = data.error?.errors?.[0]?.reason ?? "";
  console.error("YouTube API error:", response.status, reason);
  if (response.status === 429 || /quota|rateLimit/i.test(reason)) {
    throw new ApiError(429, "limit-reached");
  }
  if (response.status === 404) throw new ApiError(404, "not-found");
  throw new ApiError(502, "youtube-error");
}

// Search results arrive with codes such as &amp; in their text
const decode = (text = "") =>
  text
    .replaceAll("&quot;", '"')
    .replaceAll("&#39;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&");

const getPicture = ({ thumbnails } = {}) =>
  (thumbnails?.high ?? thumbnails?.medium ?? thumbnails?.default)?.url ?? null;

// YouTube leaves a number out when the owner has hidden it
const getNumber = (value) => (value === undefined ? null : Number(value));

const toVideo = ({ id, snippet, statistics }) => ({
  type: "video",
  id,
  title: snippet.title,
  channelId: snippet.channelId,
  channelTitle: snippet.channelTitle,
  picture: getPicture(snippet),
  publishedAt: snippet.publishedAt,
  views: getNumber(statistics?.viewCount),
  likes: getNumber(statistics?.likeCount),
});

const toChannel = ({ id, snippet, statistics }) => ({
  type: "channel",
  id,
  title: snippet.title,
  picture: getPicture(snippet),
  subscribers: statistics?.hiddenSubscriberCount
    ? null
    : getNumber(statistics?.subscriberCount),
});

async function search(params) {
  const items = await callYouTube("search", {
    part: "snippet",
    maxResults: 24,
    regionCode: REGION,
    ...params,
  });
  return items
    .filter(({ id }) => id.videoId || id.channelId)
    .map(({ id, snippet }) => {
      const text = {
        ...snippet,
        title: decode(snippet.title),
        channelTitle: decode(snippet.channelTitle),
      };
      return id.videoId
        ? toVideo({ id: id.videoId, snippet: text })
        : toChannel({ id: id.channelId, snippet: text });
    });
}

// Every channel has a playlist of its uploads, with UU in place of UC in its id
async function getUploads(channelId) {
  try {
    const items = await callYouTube("playlistItems", {
      part: "snippet",
      maxResults: 24,
      playlistId: channelId.replace(/^UC/, "UU"),
    });
    return items
      .filter(({ snippet }) => snippet.videoOwnerChannelId) // not private or deleted
      .map(({ snippet }) =>
        toVideo({ id: snippet.resourceId.videoId, snippet })
      );
  } catch (error) {
    if (error.code === "not-found") return []; // the channel has no videos
    throw error;
  }
}

async function getPopular(name) {
  const category = POPULAR_LISTS[name];
  try {
    const items = await callYouTube("videos", {
      part: "snippet,statistics",
      chart: "mostPopular",
      maxResults: 24,
      regionCode: REGION,
      ...(category && { videoCategoryId: category }),
    });
    return items.map(toVideo);
  } catch (error) {
    // YouTube doesn't have a list for every category in every country
    if (error.code !== "not-found" || !category) throw error;
    return search({ type: "video", q: name });
  }
}

async function getCategory(name) {
  if (Object.hasOwn(POPULAR_LISTS, name)) {
    return { items: await getPopular(name) };
  }
  if (Object.hasOwn(SEARCHES, name)) {
    return { items: await search({ type: "video", ...SEARCHES[name] }) };
  }
  throw new ApiError(404, "not-found");
}

async function getSearch(text) {
  const q = text.trim().slice(0, 100);
  if (!q) throw new ApiError(400, "bad-request");
  return { items: await search({ q, type: "video,channel" }) };
}

async function getVideo(id) {
  if (!/^[\w-]{11}$/.test(id)) throw new ApiError(404, "not-found");
  const [item] = await callYouTube("videos", {
    part: "snippet,statistics",
    id,
  });
  if (!item) throw new ApiError(404, "not-found");
  const uploads = await getUploads(item.snippet.channelId);
  return {
    video: toVideo(item),
    items: uploads.filter((video) => video.id !== id),
  };
}

async function getChannel(id) {
  if (!/^UC[\w-]{22}$/.test(id)) throw new ApiError(404, "not-found");
  const [item] = await callYouTube("channels", {
    part: "snippet,statistics",
    id,
  });
  if (!item) throw new ApiError(404, "not-found");
  return { channel: toChannel(item), items: await getUploads(id) };
}

const requests = {
  category: getCategory,
  search: getSearch,
  video: getVideo,
  channel: getChannel,
};

// Use it like this: /api/youtube?search=cats or /api/youtube?video=<id>
export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url, "http://localhost");
    const [name, value] = [...searchParams][0] ?? [];
    // Extra parts in the address would each be saved, and charged, separately
    if (!Object.hasOwn(requests, name ?? "") || searchParams.size !== 1) {
      throw new ApiError(400, "bad-request");
    }
    return Response.json(await requests[name](value), {
      headers: {
        // Vercel keeps each answer for 6 hours, to use fewer units
        "Cache-Control":
          "public, max-age=600, s-maxage=21600, stale-while-revalidate=86400",
      },
    });
  } catch (error) {
    if (!(error instanceof ApiError)) console.error(error);
    return Response.json(
      { error: error.code ?? "youtube-error" },
      {
        status: error.status ?? 502,
        headers: { "Cache-Control": "no-store" },
      }
    );
  }
}
