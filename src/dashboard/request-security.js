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

module.exports = { sameOrigin, canManageGuild };
