import assert from "node:assert/strict";
import { beforeEach, mock, test } from "node:test";
import { GET } from "../api/youtube.js";

process.env.YOUTUBE_API_KEY = "test-key";
mock.method(console, "error", () => {});

const channelId = `UC${"a".repeat(22)}`;
const videoId = "abcdefghijk";

const rawVideo = (id, extra) => ({
  id,
  snippet: {
    title: `Video ${id}`,
    description: "Line one\nLine two",
    channelId,
    channelTitle: "Cats",
    thumbnails: { high: { url: "high.jpg" }, maxres: { url: "maxres.jpg" } },
    publishedAt: "2026-01-01T00:00:00Z",
    liveBroadcastContent: "none",
  },
  statistics: { viewCount: "5" },
  contentDetails: { duration: "PT1H2M3S" },
  ...extra,
});
const rawChannel = {
  id: channelId,
  snippet: { title: "Cats", thumbnails: { default: { url: "cats.jpg" } } },
  statistics: { subscriberCount: "9", hiddenSubscriberCount: true },
};

// Stands in for YouTube. Each answer is a list of items, or an error's status.
let answers;
let asked;
mock.method(globalThis, "fetch", async (address) => {
  const url = new URL(address);
  const name = url.pathname.split("/").at(-1);
  asked.push(name);
  const answer = answers[name](url.searchParams);
  return Array.isArray(answer)
    ? Response.json({ items: answer })
    : Response.json({ error: {} }, { status: answer });
});

beforeEach(() => {
  asked = [];
  answers = {
    videos: (params) =>
      (params.get("id")?.split(",") ?? [videoId]).map((id) => rawVideo(id)),
    channels: () => [rawChannel],
    playlistItems: () =>
      [videoId, "other-video"].map((id) => ({
        contentDetails: { videoId: id },
      })),
    search: () => [{ id: { channelId } }, { id: { videoId } }],
  };
});

const get = async (query) => {
  const response = await GET(
    new Request(`http://localhost/api/youtube?${query}`)
  );
  return { status: response.status, body: await response.json() };
};

test("lists popular videos with their length and channel picture", async () => {
  const { body } = await get("category=home");
  const [video] = body.items;
  assert.equal(video.seconds, 3723);
  assert.equal(video.views, 5);
  assert.equal(video.likes, null);
  assert.equal(video.channelPicture, "cats.jpg");
  assert.equal(video.largePicture, "maxres.jpg");
  assert.equal(video.description, "Line one Line two");
  assert.deepEqual(asked, ["videos", "channels"]);
});

test("searches for videos and channels, and keeps their order", async () => {
  const { body } = await get("search=cats");
  assert.deepEqual(
    body.items.map(({ type }) => type),
    ["channel", "video"]
  );
  assert.equal(body.items[0].subscribers, null);
  assert.deepEqual(asked, ["search", "videos", "channels"]);
});

test("leaves out results that have been removed", async () => {
  answers.videos = () => [];
  const { body } = await get("search=cats");
  assert.equal(body.items.length, 1);
});

test("asks for nothing more when a search finds nothing", async () => {
  answers.search = () => [];
  assert.deepEqual((await get("search=zzz")).body, { items: [] });
  assert.deepEqual(asked, ["search"]);
});

test("gives a live video no length", async () => {
  answers.videos = () => [
    rawVideo(videoId, { contentDetails: { duration: "P0D" } }),
  ];
  assert.equal((await get("category=home")).body.items[0].seconds, null);
});

test("opens a video with its whole description and other uploads", async () => {
  const { body } = await get(`video=${videoId}`);
  assert.equal(body.video.description, "Line one\nLine two");
  assert.equal(body.channel.title, "Cats");
  assert.deepEqual(
    body.items.map(({ id }) => id),
    ["other-video"]
  );
});

test("opens a channel that has no videos", async () => {
  answers.playlistItems = () => 404;
  const { status, body } = await get(`channel=${channelId}`);
  assert.equal(status, 200);
  assert.deepEqual(body.items, []);
});

test("falls back to a search when a category has no list", async () => {
  answers.videos = (params) =>
    params.has("chart") ? 404 : [rawVideo(params.get("id"))];
  assert.equal((await get("category=films")).body.items.length, 2);
});

test("says what went wrong", async () => {
  assert.equal((await get("category=nope")).status, 404);
  assert.equal((await get("video=bad")).status, 404);
  assert.equal((await get("search=%20")).status, 400);
  assert.equal((await get("search=a&x=1")).status, 400);
  answers.search = () => 429;
  assert.deepEqual(await get("search=cats"), {
    status: 429,
    body: { error: "limit-reached" },
  });
});
