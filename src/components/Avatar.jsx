// The picture of a channel, or its first letter if it has none
export default function Avatar({ picture, name }) {
  return picture ? (
    <img className="avatar" src={picture} alt="" loading="lazy" />
  ) : (
    <span className="avatar" aria-hidden="true">
      {[...name][0]}
    </span>
  );
}
