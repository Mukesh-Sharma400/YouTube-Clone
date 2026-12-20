import ChannelCard from "./ChannelCard";
import VideoCard from "./VideoCard";

// layout is "grid", "rows" or "compact"
const cards = { grid: "card", rows: "row", compact: "compact" };

export default function VideoList({ items, layout = "grid", as }) {
  return (
    <ul className={layout}>
      {items.map((item) => (
        <li key={item.id}>
          {item.type === "channel" ? (
            <ChannelCard channel={item} />
          ) : (
            <VideoCard video={item} layout={cards[layout]} as={as} />
          )}
        </li>
      ))}
    </ul>
  );
}
