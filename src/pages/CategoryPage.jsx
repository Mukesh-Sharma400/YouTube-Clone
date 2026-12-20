import { useParams } from "react-router";
import { categories } from "../categories";
import Loading from "../components/Loading";
import { ErrorMessage } from "../components/Message";
import VideoCard from "../components/VideoCard";
import VideoList from "../components/VideoList";
import { useYouTube } from "../useYouTube";

export default function CategoryPage() {
  const { id = "home" } = useParams();
  const { data, error } = useYouTube("category", id);
  const name = categories.find((category) => category.id === id)?.name ?? "";
  const isHome = id === "home";

  if (error) return <ErrorMessage error={error} />;

  // The home page shows the most popular video large, above the others
  const [first, ...others] = data?.items ?? [];

  return (
    <>
      <title>{isHome ? "YouTube Clone" : `${name} – YouTube Clone`}</title>
      <h1 className="heading">{isHome ? "Popular in India" : name}</h1>
      {!data && <Loading />}
      {data && isHome && first && <VideoCard video={first} layout="feature" />}
      {data && <VideoList items={isHome ? others : data.items} />}
    </>
  );
}
