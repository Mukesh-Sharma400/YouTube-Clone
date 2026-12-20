import { Link } from "react-router";
import { formatCount } from "../format";
import Avatar from "./Avatar";

export default function ChannelCard({ channel }) {
  const facts = [
    channel.handle,
    channel.subscribers != null &&
      formatCount(channel.subscribers, "subscriber"),
  ].filter(Boolean);

  return (
    <article className="channel-card">
      <Avatar picture={channel.picture} name={channel.title} />
      <div className="details">
        <h2 className="title">
          <Link to={`/channel/${channel.id}`}>{channel.title}</Link>
        </h2>
        <p>{facts.join(" · ") || "Channel"}</p>
        {channel.description && (
          <p className="excerpt">{channel.description}</p>
        )}
      </div>
    </article>
  );
}
