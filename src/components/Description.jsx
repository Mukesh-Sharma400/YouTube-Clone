import { useState } from "react";

const LONG = 200;

// Makes the web addresses in a text into links
const addLinks = (text) =>
  text.split(/(https?:\/\/[^\s<>"]+)/).map((part, index) =>
    index % 2 ? (
      <a key={index} href={part} target="_blank" rel="noreferrer nofollow">
        {part}
      </a>
    ) : (
      part
    )
  );

export default function Description({ facts, text }) {
  const [isOpen, setIsOpen] = useState(false);
  const isLong = text.length > LONG || text.split("\n").length > 3;

  return (
    <section className="description" aria-label="Description">
      <p className="facts">{facts}</p>
      {text && (
        <p className={isLong && !isOpen ? "text closed" : "text"}>
          {addLinks(text)}
        </p>
      )}
      {isLong && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? "Show less" : "Show more"}
        </button>
      )}
    </section>
  );
}
