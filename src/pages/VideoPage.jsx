import { Link, useParams } from "react-router";
import Grid from "../components/Grid";
import Loading from "../components/Loading";
import { ErrorMessage } from "../components/Message";
import { formatDate, formatNumber } from "../format";
import { useYouTube } from "../useYouTube";

export default function VideoPage() {
  const { id } = useParams();
  const { data, error } = useYouTube("video", id);

  if (error) return <ErrorMessage error={error} />;
  if (!data) return <Loading />;

  const { video, items } = data;
  const facts = [
    video.views !== null && `${formatNumber(video.views)} views`,
    video.likes !== null && `${formatNumber(video.likes)} likes`,
    formatDate(video.publishedAt),
  ].filter(Boolean);

  return (
    <div className="video-page">
      <title>{`${video.title} – YouTube Clone`}</title>
      <div>
        <iframe
          key={id}
          src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`}
          title={video.title}
          allow="autoplay; encrypted-media; fullscreen; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
        <h1>{video.title}</h1>
        <Link to={`/channel/${video.channelId}`}>{video.channelTitle}</Link>
        <p className="soft">{facts.join(" · ")}</p>
      </div>
      {items.length > 0 && (
        <aside>
          <h2 className="heading">More from this channel</h2>
          <Grid items={items} />
        </aside>
      )}
    </div>
  );
}
