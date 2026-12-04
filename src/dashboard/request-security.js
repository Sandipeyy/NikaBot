const sameOrigin = (source, expected) => {
  try {
    return new URL(source).origin === new URL(expected).origin;
  } catch {
    return false;
  }
};

const canManageGuild = permissions => {
  try {
    const bits = BigInt(permissions || 0);
    return (bits & 0x20n) !== 0n || (bits & 0x8n) !== 0n;
  } catch {
    return false;
  }
};


const parseCookieHeader = header => {
  const cookies = {};
  for (const part of String(header || '').split(';')) {
    const item = part.trim();
    const split = item.indexOf('=');
    if (split < 1) continue;
    const name = item.slice(0, split);
    try {
      cookies[name] = decodeURIComponent(item.slice(split + 1));
    } catch {
      // Ignore malformed cookie values instead of failing the whole request.
    }
  }
  return cookies;
};

module.exports = { sameOrigin, canManageGuild, parseCookieHeader };
