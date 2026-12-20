import { Navigate, useParams, useSearchParams } from "react-router";
import VideoList from "../components/VideoList";
import Loading from "../components/Loading";
import Message, { ErrorMessage } from "../components/Message";
import { useYouTube } from "../useYouTube";

// Searches used to be at /search/cats, so send those links to /search?q=cats
export function OldSearchLink() {
  const q = useParams()["*"];
  return <Navigate to={`/search?${new URLSearchParams({ q })}`} replace />;
}

export default function SearchPage() {
  const [searchParams] = useSearchParams();
  const q = searchParams.get("q")?.trim();
  return q ? <Results q={q} /> : <Navigate to="/" replace />;
}

function Results({ q }) {
  // "Cats" and "cats" find the same things, so let them share a saved answer
  const { data, error } = useYouTube("search", q.toLowerCase());

  if (error) return <ErrorMessage error={error} />;
  if (data?.items.length === 0) {
    return (
      <Message
        title={`No results for “${q}”`}
        text="Check the spelling or try different words."
      />
    );
  }

  return (
    <>
      <title>{`${q} – YouTube Clone`}</title>
      <h1 className="heading">Results for “{q}”</h1>
      {data ? (
        <VideoList items={data.items} layout="rows" />
      ) : (
        <Loading layout="rows" />
      )}
    </>
  );
}
