import { useParams } from "react-router";
import Grid from "../components/Grid";
import Loading from "../components/Loading";
import { ErrorMessage } from "../components/Message";
import { formatShortNumber } from "../format";
import { useYouTube } from "../useYouTube";

export default function ChannelPage() {
  const { id } = useParams();
  const { data, error } = useYouTube("channel", id);

  if (error) return <ErrorMessage error={error} />;
  if (!data) return <Loading />;

  const { channel, items } = data;

  return (
    <>
      <title>{`${channel.title} – YouTube Clone`}</title>
      <div className="channel-background" />
      <div className="channel-header">
        <img src={channel.picture} alt="" />
        <h1>{channel.title}</h1>
        {channel.subscribers !== null && (
          <p className="soft">
            {formatShortNumber(channel.subscribers)} subscribers
          </p>
        )}
      </div>
      {items.length > 0 ? (
        <Grid items={items} />
      ) : (
        <p className="soft text-center">This channel has no public videos.</p>
      )}
    </>
  );
}
