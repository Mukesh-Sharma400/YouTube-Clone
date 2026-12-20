import { Link } from "react-router";

const errors = {
  "limit-reached": {
    title: "Today's video limit has been reached",
    text: "This demo can only ask YouTube for a certain amount each day. Please try again tomorrow.",
  },
  "not-found": {
    title: "We couldn't find that",
    text: "It may have been removed, or the link may be wrong.",
  },
  "missing-key": {
    title: "The YouTube API key is missing",
    text: "If this is your project, follow the setup steps in the README.",
  },
  unknown: {
    title: "The videos didn't load",
    text: "Check your connection and refresh the page, or try again later.",
  },
};

export default function Message({ title, text }) {
  return (
    <div className="message" role="status">
      <title>{`${title} – YouTube Clone`}</title>
      <i className="bi bi-camera-video-off" aria-hidden="true" />
      <h1>{title}</h1>
      <p>{text}</p>
      <Link to="/" className="button">
        Go to the home page
      </Link>
    </div>
  );
}

export function ErrorMessage({ error }) {
  return <Message {...(errors[error] ?? errors.unknown)} />;
}
