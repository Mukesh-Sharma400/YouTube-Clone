// The ids must match the ones in api/youtube.js
export const categories = [
  { id: "home", name: "Home", icon: "bi-house" },
  { id: "music", name: "Music", icon: "bi-music-note-list" },
  { id: "films", name: "Films", icon: "bi-film" },
  { id: "gaming", name: "Gaming", icon: "bi-controller" },
  { id: "live", name: "Live", icon: "bi-cast" },
  { id: "news", name: "News", icon: "bi-newspaper" },
  { id: "sports", name: "Sports", icon: "bi-bicycle" },
  { id: "shopping", name: "Shopping", icon: "bi-cart" },
  { id: "learning", name: "Learning", icon: "bi-book" },
  { id: "fashion", name: "Fashion", icon: "bi-heart" },
];

export const getCategoryPath = (id) =>
  id === "home" ? "/" : `/category/${id}`;
