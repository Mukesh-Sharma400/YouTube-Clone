import { useParams } from "react-router";
import { categories } from "../categories";
import Grid from "../components/Grid";
import Loading from "../components/Loading";
import { ErrorMessage } from "../components/Message";
import { useYouTube } from "../useYouTube";

export default function CategoryPage() {
  const { id = "home" } = useParams();
  const { data, error } = useYouTube("category", id);
  const name = categories.find((category) => category.id === id)?.name ?? "";

  if (error) return <ErrorMessage error={error} />;

  return (
    <>
      <title>{id === "home" ? "YouTube Clone" : `${name} – YouTube Clone`}</title>
      <h1 className="heading">
        {id === "home" ? "Popular" : name}{" "}
        <span className="text-danger">Videos</span>
      </h1>
      {data ? <Grid items={data.items} /> : <Loading />}
    </>
  );
}
