import { useParams } from "react-router";
import Avatar from "../components/Avatar";
import Loading from "../components/Loading";
import { ErrorMessage } from "../components/Message";
import VideoList from "../components/VideoList";
import { formatCount } from "../format";
import { useYouTube } from "../useYouTube";

export default function ChannelPage() {
  const { id } = useParams();
  const { data, error } = useYouTube("channel", id);

  if (error) return <ErrorMessage error={error} />;
  if (!data) return <Loading />;

  const { channel, items } = data;
  const facts = [
    channel.handle,
    channel.subscribers != null &&
      formatCount(channel.subscribers, "subscriber"),
    channel.videoCount != null && formatCount(channel.videoCount, "video"),
  ].filter(Boolean);

  return (
    <>
      <title>{`${channel.title} – YouTube Clone`}</title>
      {channel.banner && (
        // YouTube cuts the banner to this width, with the part for computers
        <img
          className="banner"
          src={`${channel.banner}=w1707-fcrop64=1,00005a57ffffa5a8-k-c0xffffffff-no-nd-rj`}
          alt=""
        />
      )}
      <header className="channel-header">
        <Avatar picture={channel.picture} name={channel.title} />
        <div>
          <h1>{channel.title}</h1>
          <p>{facts.join(" · ")}</p>
          {channel.description && (
            <p className="excerpt">{channel.description}</p>
          )}
        </div>
      </header>
      {items.length > 0 ? (
        <>
          <h2 className="heading">Latest videos</h2>
          <VideoList items={items} as="h3" />
        </>
      ) : (
        <p className="empty">This channel has no public videos.</p>
      )}
    </>
  );
}
