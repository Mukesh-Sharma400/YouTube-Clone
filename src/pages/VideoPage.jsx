import { Link, useParams } from "react-router";
import Avatar from "../components/Avatar";
import Description from "../components/Description";
import Loading from "../components/Loading";
import { ErrorMessage } from "../components/Message";
import VideoList from "../components/VideoList";
import { formatCount, formatDate, formatNumber } from "../format";
import { useYouTube } from "../useYouTube";

export default function VideoPage() {
  const { id } = useParams();
  const { data, error } = useYouTube("video", id);

  if (error) return <ErrorMessage error={error} />;

  // The player doesn't need to wait for the rest
  return (
    <div className="video-page">
      <div>
        <iframe
          key={id}
          src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0`}
          title={data?.video.title ?? "Video player"}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
        {data && <About key={id} video={data.video} channel={data.channel} />}
      </div>
      <aside>
        {!data && <Loading layout="compact" />}
        {data?.items.length > 0 && (
          <>
            <h2 className="heading">More from this channel</h2>
            <VideoList items={data.items} layout="compact" as="h3" />
          </>
        )}
      </aside>
    </div>
  );
}

function About({ video, channel }) {
  const facts = [
    video.views != null &&
      `${formatNumber(video.views)} ${video.views === 1 ? "view" : "views"}`,
    formatDate(video.publishedAt),
  ].filter(Boolean);

  return (
    <>
      <title>{`${video.title} – YouTube Clone`}</title>
      <h1>{video.title}</h1>
      <div className="about">
        <Link to={`/channel/${video.channelId}`} className="owner">
          <Avatar picture={video.channelPicture} name={video.channelTitle} />
          <span>
            <strong>{video.channelTitle}</strong>
            {channel?.subscribers != null && (
              <span>{formatCount(channel.subscribers, "subscriber")}</span>
            )}
          </span>
        </Link>
        <div className="actions">
          {video.likes != null && (
            <span className="pill">
              <i className="bi bi-hand-thumbs-up" aria-hidden="true" />
              {formatCount(video.likes, "like")}
            </span>
          )}
          <a
            className="pill"
            href={`https://www.youtube.com/watch?v=${video.id}`}
            target="_blank"
            rel="noreferrer"
          >
            <i className="bi bi-box-arrow-up-right" aria-hidden="true" />
            Open on YouTube
          </a>
        </div>
      </div>
      <Description facts={facts.join(" · ")} text={video.description ?? ""} />
    </>
  );
}
