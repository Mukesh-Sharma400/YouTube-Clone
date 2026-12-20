import { Link } from "react-router";
import { formatAge, formatCount, formatLength } from "../format";
import Avatar from "./Avatar";

function Badge({ video }) {
  if (video.broadcast === "live")
    return <span className="badge live">Live</span>;
  if (video.broadcast === "upcoming") {
    return <span className="badge">Upcoming</span>;
  }
  return (
    video.seconds && (
      <span className="badge">{formatLength(video.seconds)}</span>
    )
  );
}

// layout is "card", "feature", "row" or "compact". The styles do the rest.
export default function VideoCard({
  video,
  layout = "card",
  as: Title = "h2",
}) {
  const isFeature = layout === "feature";
  const isLive = video.broadcast === "live";
  const facts = [
    video.views != null && formatCount(video.views, "view"),
    !isLive && formatAge(video.publishedAt),
  ].filter(Boolean);

  return (
    <article className={`video ${layout}`}>
      <div className="thumbnail">
        <img
          src={(isFeature && video.largePicture) || video.picture}
          alt=""
          loading={isFeature ? "eager" : "lazy"}
        />
        <Badge video={video} />
      </div>
      <Avatar picture={video.channelPicture} name={video.channelTitle} />
      <div className="details">
        <Title className="title">
          <Link to={`/video/${video.id}`}>{video.title}</Link>
        </Title>
        <Link to={`/channel/${video.channelId}`} className="channel-link">
          {video.channelTitle}
        </Link>
        <p>{facts.join(" · ")}</p>
        {video.description && <p className="excerpt">{video.description}</p>}
      </div>
    </article>
  );
}
