import { Link } from "./router";

export default function Brand() {
  return (
    <Link className="brand" href="/" aria-label="NikaBot home">
      <img src="/logo.png" alt="" width={32} height={32} />
      <span>NikaBot</span>
    </Link>
  );
}
