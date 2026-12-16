import { Link } from "react-router";

export default function ChannelCard({ channel }) {
  return (
    <Link to={`/channel/${channel.id}`} className="channel-card">
      <img src={channel.picture} alt="" loading="lazy" />
      <h2>{channel.title}</h2>
      <span className="soft">Channel</span>
    </Link>
  );
}
