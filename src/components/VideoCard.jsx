import { Link } from "react-router";
import { formatDate, formatShortNumber } from "../format";

export default function VideoCard({ video }) {
  const facts = [
    video.views !== null && `${formatShortNumber(video.views)} views`,
    formatDate(video.publishedAt),
  ].filter(Boolean);

  return (
    <article className="video-card">
      <Link to={`/video/${video.id}`}>
        <img src={video.picture} alt="" loading="lazy" />
        <h2>{video.title}</h2>
      </Link>
      <Link to={`/channel/${video.channelId}`} className="soft">
        {video.channelTitle}
      </Link>
      <p className="soft">{facts.join(" · ")}</p>
    </article>
  );
}
