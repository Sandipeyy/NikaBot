// Validate deployment configuration before opening the database or starting services.
function validateStartupConfig(env = process.env) {
  if (!env.BOT_TOKEN || !env.BOT_TOKEN.trim()) {
    throw new Error('BOT_TOKEN is required. Add the Discord bot token to the host environment variables.');
  }

  if (!env.CLIENT_ID || !env.CLIENT_ID.trim()) {
    throw new Error('CLIENT_ID is required. Add the Discord application ID before starting NikaBot.');
  }

  const production = env.NODE_ENV === 'production' || Boolean(env.RENDER);
  if (production && (!env.SESSION_SECRET || env.SESSION_SECRET.length < 32)) {
    throw new Error(
      'SESSION_SECRET must be set to a stable random value of at least 32 characters in production.',
    );
  }

  return true;
}

module.exports = validateStartupConfig;
