import ChannelCard from "./ChannelCard";
import VideoCard from "./VideoCard";

export default function Grid({ items }) {
  return (
    <ul className="grid">
      {items.map((item) => (
        <li key={item.id}>
          {item.type === "channel" ? (
            <ChannelCard channel={item} />
          ) : (
            <VideoCard video={item} />
          )}
        </li>
      ))}
    </ul>
  );
}
