# YouTube Clone

![YouTube Clone](./thumbnail.png)

An unofficial YouTube clone, built with React for practice. It is not connected to YouTube or Google.

**Live demo:** https://you-tube-clone-orcin.vercel.app

## Features

- Popular videos, plus categories such as Music, Gaming and News
- Dark and light themes, and a sidebar that folds away
- Search for videos and channels
- Video pages with a player, the description and more videos from the same channel
- Channel pages with the banner and the latest uploads
- Clear messages when something isn't found or the daily limit is reached
- Works on phones, tablets and computers, and with a keyboard

## Technologies Used

- [React](https://react.dev/) and [React Router](https://reactrouter.com/)
- [Vite](https://vite.dev/)
- [Bootstrap Icons](https://icons.getbootstrap.com/) and plain CSS
- [YouTube Data API](https://developers.google.com/youtube/v3), through a Vercel function

## Getting Started

You need Node.js 22 or newer.

1. Clone the repository and install the packages:

   ```bash
   git clone https://github.com/Mukesh-Sharma400/YouTube-Clone.git
   cd YouTube-Clone
   npm install
   ```

2. Get a free YouTube API key:

   1. Open the [Google Cloud console](https://console.cloud.google.com/) and create a project.
   2. Turn on the [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com) for it.
   3. Go to **APIs & Services > Credentials** and create an API key.
   4. Under **API restrictions**, allow only the YouTube Data API v3. Leave the website restrictions off, because the key is used by the server.

3. Copy `.env.example` to `.env` and add the key. Git ignores `.env`, so the key stays on your computer.

4. Start the app:

   ```bash
   npm run dev
   ```

Other commands: `npm run build`, `npm run preview`, `npm run lint` and `npm test`.

## Putting it online with Vercel

Add an environment variable named `YOUTUBE_API_KEY` in the project's settings on Vercel, for both Production and Preview, then deploy again.

## How it works

The browser never sees the key. It asks `api/youtube.js`, which runs on the server and asks YouTube.

Google gives each project a free daily allowance. A search uses about 100 units of the 10,000, and opening a video or a channel uses 5 or fewer, so there is room for roughly 100 new searches a day. Vercel saves each answer for 6 hours to make that last longer.

| File                | What it does                          |
| ------------------- | ------------------------------------- |
| `api/youtube.js`    | Asks YouTube for videos, with the key |
| `src/pages`         | One file for each page                |
| `src/components`    | The parts shared by the pages         |
| `src/useYouTube.js` | Loads data from `api/youtube.js`      |
| `src/categories.js` | The list of categories                |

## Author

Designed and developed by [Mukesh Sharma](https://mukesh-sharma.vercel.app/).
