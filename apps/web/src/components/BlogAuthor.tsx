import { useState } from "react";

const avatarUrl = "https://api.lanyard.rest/716445719807918160.png";
const fallbackUrl = "https://github.com/Sandipeyy.png";

export default function BlogAuthor({ name }: { name: string }) {
  const [src, setSrc] = useState(avatarUrl);
  return (
    <span className="post-author">
      <img className="post-author__avatar" src={src} alt="" width={32} height={32}
        loading="lazy" decoding="async" onError={() => setSrc(fallbackUrl)} />
      <span>{name}</span>
    </span>
  );
}
