import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { GET } from "./api/youtube.js";

// On Vercel, api/youtube.js runs by itself. This runs it for "npm run dev" too.
function localApi() {
  const useApi = (server) => {
    server.middlewares.use("/api/youtube", async (req, res) => {
      const response = await GET(
        new Request(new URL(req.originalUrl, "http://localhost"))
      );
      res.statusCode = response.status;
      response.headers.forEach((value, name) => res.setHeader(name, value));
      res.end(await response.text());
    });
  };
  return {
    name: "local-api",
    configureServer: useApi,
    configurePreviewServer: useApi,
  };
}

export default defineConfig(({ mode }) => {
  // Only the server code above can see this. It never goes into the browser.
  const env = loadEnv(mode, process.cwd(), "YOUTUBE_");
  process.env.YOUTUBE_API_KEY ??= env.YOUTUBE_API_KEY;

  return {
    plugins: [react(), localApi()],
    // Keeps light-dark() as it is. The version for older browsers ignores the
    // theme button.
    build: { cssTarget: ["chrome123", "firefox120", "safari17.5"] },
  };
});
