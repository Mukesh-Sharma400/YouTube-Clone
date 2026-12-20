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

const getPicture = ({ thumbnails } = {}) =>
  (thumbnails?.high ?? thumbnails?.medium ?? thumbnails?.default)?.url ?? null;

const getLargePicture = ({ thumbnails } = {}) =>
  thumbnails?.maxres?.url ?? getPicture({ thumbnails });

// YouTube leaves a number out when the owner has hidden it
const getNumber = (value) => (value === undefined ? null : Number(value));

// Turns "PT1H2M3S" into 3723. Live videos have no length.
function getSeconds(duration = "") {
  const [, days, hours, minutes, seconds] =
    duration.match(/^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?)?$/) ??
    [];
  const total =
    ((Number(days ?? 0) * 24 + Number(hours ?? 0)) * 60 +
      Number(minutes ?? 0)) *
      60 +
    Number(seconds ?? 0);
  return total || null;
}

// Lists only show the start of a description
const shorten = (text = "") => text.slice(0, 240).replace(/\s+/g, " ").trim();

const toVideo = ({ id, snippet, statistics, contentDetails }, channel) => ({
  type: "video",
  id,
  title: snippet.title,
  description: shorten(snippet.description),
  channelId: snippet.channelId,
  channelTitle: snippet.channelTitle,
  channelPicture: channel?.picture ?? null,
  picture: getPicture(snippet),
  largePicture: getLargePicture(snippet),
  publishedAt: snippet.publishedAt,
  // "live", "upcoming" or "none"
  broadcast: snippet.liveBroadcastContent ?? "none",
  seconds: getSeconds(contentDetails?.duration),
  views: getNumber(statistics?.viewCount),
  likes: getNumber(statistics?.likeCount),
});

const toChannel = ({ id, snippet, statistics, brandingSettings }) => ({
  type: "channel",
  id,
  title: snippet.title,
  description: shorten(snippet.description),
  handle: snippet.customUrl ?? null,
  picture: getPicture(snippet),
  banner: brandingSettings?.image?.bannerExternalUrl ?? null,
  videoCount: getNumber(statistics?.videoCount),
  subscribers: statistics?.hiddenSubscriberCount
    ? null
    : getNumber(statistics?.subscriberCount),
});

// Asks for up to 50 at once, for 1 unit. Gives a Map from each id to its item.
async function getByIds(path, part, ids) {
  const unique = [...new Set(ids)];
  if (unique.length === 0) return new Map();
  const items = await callYouTube(path, {
    part,
    id: unique.join(),
    maxResults: 50,
  });
  return new Map(items.map((item) => [item.id, item]));
}

const VIDEO_PARTS = "snippet,statistics,contentDetails";
const CHANNEL_PARTS = "snippet,statistics,brandingSettings";

async function getChannels(ids) {
  const items = await getByIds("channels", CHANNEL_PARTS, ids);
  return new Map([...items].map(([id, item]) => [id, toChannel(item)]));
}

const getRawVideos = (ids) => getByIds("videos", VIDEO_PARTS, ids);

// Adds the picture of each video's channel
async function addChannels(items) {
  const channels = await getChannels(
    items.map(({ snippet }) => snippet.channelId)
  );
  return items.map((item) =>
    toVideo(item, channels.get(item.snippet.channelId))
  );
}

// A search only gives ids and titles, so the rest is asked for separately
async function search(params) {
  const found = await callYouTube("search", {
    part: "id",
    maxResults: 24,
    regionCode: REGION,
    ...params,
  });
  const ids = found.map(({ id }) => id);
  const videos = await getRawVideos(
    ids.filter(({ videoId }) => videoId).map(({ videoId }) => videoId)
  );
  const channels = await getChannels([
    ...ids.filter(({ channelId }) => channelId).map((id) => id.channelId),
    ...[...videos.values()].map(({ snippet }) => snippet.channelId),
  ]);
  return ids
    .map(({ videoId, channelId }) => {
      if (!videoId) return channels.get(channelId);
      const video = videos.get(videoId);
      return video && toVideo(video, channels.get(video.snippet.channelId));
    })
    .filter(Boolean); // some may have been removed since
}

// Every channel has a playlist of its uploads, with UU in place of UC in its id
async function getUploads(channel) {
  try {
    const items = await callYouTube("playlistItems", {
      part: "contentDetails",
      maxResults: 24,
      playlistId: channel.id.replace(/^UC/, "UU"),
    });
    // Private and deleted videos are missing from the answer
    const videos = await getRawVideos(
      items.map(({ contentDetails }) => contentDetails.videoId)
    );
    return [...videos.values()].map((item) => toVideo(item, channel));
  } catch (error) {
    if (error.code === "not-found") return []; // the channel has no videos
    throw error;
  }
}

async function getPopular(name) {
  const category = POPULAR_LISTS[name];
  let items;
  try {
    items = await callYouTube("videos", {
      part: VIDEO_PARTS,
      chart: "mostPopular",
      maxResults: 25,
      regionCode: REGION,
      ...(category && { videoCategoryId: category }),
    });
  } catch (error) {
    // YouTube doesn't have a list for every category in every country
    if (error.code !== "not-found" || !category) throw error;
    return search({ type: "video", q: name });
  }
  return addChannels(items);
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
  const item = (await getRawVideos([id])).get(id);
  if (!item) throw new ApiError(404, "not-found");
  const { channelId, description = "" } = item.snippet;
  const channel = (await getChannels([channelId])).get(channelId) ?? null;
  const uploads = channel ? await getUploads(channel) : [];
  return {
    video: { ...toVideo(item, channel), description },
    channel,
    items: uploads.filter((video) => video.id !== id),
  };
}

async function getChannel(id) {
  if (!/^UC[\w-]{22}$/.test(id)) throw new ApiError(404, "not-found");
  const channel = (await getChannels([id])).get(id);
  if (!channel) throw new ApiError(404, "not-found");
  return { channel, items: await getUploads(channel) };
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
