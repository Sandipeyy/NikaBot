const OPTION = { Subcommand: 1, SubcommandGroup: 2, String: 3, Integer: 4, Boolean: 5, User: 6, Channel: 7, Role: 8, Mentionable: 9, Number: 10, Attachment: 11 };

function tokenize(input) {
  const tokens = [];
  const pattern = /"([^"]*)"|'([^']*)'|(\S+)/g;
  let match;
  while ((match = pattern.exec(input)) !== null) tokens.push(match[1] ?? match[2] ?? match[3]);
  return tokens;
}

function selectOptions(definition, tokens) {
  const options = definition.options || [];
  const remaining = [...tokens];
  let group = null;
  let subcommand = null;
  let selected = options;

  if (options.some((option) => option.type === OPTION.SubcommandGroup)) {
    const groupName = remaining.shift();
    const foundGroup = options.find((option) => option.type === OPTION.SubcommandGroup && option.name === groupName);
    if (!foundGroup) return { error: "Choose a subcommand group. Try Nika help " + definition.name + "." };
    group = foundGroup.name;
    const subName = remaining.shift();
    const foundSub = (foundGroup.options || []).find((option) => option.type === OPTION.Subcommand && option.name === subName);
    if (!foundSub) return { error: "Choose a valid subcommand for " + group + ". Try Nika help " + definition.name + "." };
    subcommand = foundSub.name;
    selected = foundSub.options || [];
  } else if (options.some((option) => option.type === OPTION.Subcommand)) {
    const subName = remaining.shift();
    const foundSub = options.find((option) => option.type === OPTION.Subcommand && option.name === subName);
    if (!foundSub) return { error: "Choose a subcommand. Try Nika help " + definition.name + "." };
    subcommand = foundSub.name;
    selected = foundSub.options || [];
  }
  return { group, subcommand, definitions: selected, tokens: remaining };
}

async function parsePrefixArguments(definition, input, message) {
  const selected = selectOptions(definition, tokenize(input.join(" ")));
  if (selected.error) return { error: selected.error };

  const values = {};
  const positional = [];
  for (let index = 0; index < selected.tokens.length; index += 1) {
    const token = selected.tokens[index];
    if (token.startsWith("--")) {
      const key = token.slice(2).toLowerCase().replace(/-/g, "_");
      const value = selected.tokens[index + 1];
      if (!value || value.startsWith("--")) return { error: "Add a value after --" + key + "." };
      values[key] = value;
      index += 1;
    } else positional.push(token);
  }

  const takeMention = (type) => {
    const pattern = type === OPTION.Channel ? /^<#(\d{15,22})>$/ : /^<@!?(\d{15,22})>$/;
    const index = positional.findIndex((token) => pattern.test(token) || /^\d{15,22}$/.test(token));
    return index < 0 ? null : positional.splice(index, 1)[0];
  };

  for (const option of selected.definitions) {
    if (option.type === OPTION.User || option.type === OPTION.Mentionable) {
      const raw = values[option.name] || takeMention(OPTION.User);
      if (!raw) continue;
      const id = String(raw).match(/\d{15,22}/)?.[0];
      const user = id ? (message.mentions.users.get(id) || await message.client.users.fetch(id).catch(() => null)) : null;
      if (!user) return { error: "Mention a valid member for " + option.name + "." };
      values[option.name] = user;
    } else if (option.type === OPTION.Channel) {
      const raw = values[option.name] || takeMention(OPTION.Channel);
      if (!raw) continue;
      const id = String(raw).match(/\d{15,22}/)?.[0];
      const channel = id ? (message.mentions.channels.get(id) || await message.guild.channels.fetch(id).catch(() => null)) : null;
      if (!channel) return { error: "Mention a channel for " + option.name + " using #channel." };
      values[option.name] = channel;
    } else if (option.type === OPTION.Attachment) {
      const attachment = message.attachments.first();
      if (!attachment) return { error: "This command needs an uploaded file. Use its slash command and attach the file there." };
      values[option.name] = attachment;
    }
  }

  let cursor = 0;
  for (let index = 0; index < selected.definitions.length; index += 1) {
    const option = selected.definitions[index];
    if (Object.prototype.hasOwnProperty.call(values, option.name)) continue;
    if ([OPTION.User, OPTION.Mentionable, OPTION.Channel, OPTION.Attachment, OPTION.Role].includes(option.type)) continue;
    if (cursor >= positional.length) continue;

    if (option.type === OPTION.String) {
      const laterStrings = selected.definitions.slice(index + 1)
        .filter((next) => next.type === OPTION.String && values[next.name] === undefined);
      const laterNumeric = selected.definitions.slice(index + 1)
        .filter((next) => (next.type === OPTION.Integer || next.type === OPTION.Number) && values[next.name] === undefined);
      const reserve = laterStrings.length === 0 && laterNumeric.length > 0 &&
        /^-?\d+(?:\.\d+)?$/.test(positional[positional.length - 1]) ? 1 : 0;
      const end = laterStrings.length > 0 ? cursor + 1 : positional.length - reserve;
      if (end > cursor) {
        values[option.name] = positional.slice(cursor, end).join(" ");
        cursor = end;
      }
    } else {
      values[option.name] = positional[cursor];
      cursor += 1;
    }
  }

  for (const option of selected.definitions) {
    if (option.required && values[option.name] === undefined) {
      return { error: "Missing " + option.name + ". Try Nika help " + definition.name + " for the correct usage." };
    }
  }

  for (const option of selected.definitions) {
    const raw = values[option.name];
    if (raw === undefined) continue;
    if (option.type === OPTION.Integer || option.type === OPTION.Number) {
      const number = Number(raw);
      if (!Number.isFinite(number) || (option.type === OPTION.Integer && !Number.isInteger(number))) {
        return { error: option.name + " must be a valid " + (option.type === OPTION.Integer ? "whole number." : "number.") };
      }
      if (option.min_value !== undefined && number < option.min_value) return { error: option.name + " must be at least " + option.min_value + "." };
      if (option.max_value !== undefined && number > option.max_value) return { error: option.name + " must be no more than " + option.max_value + "." };
      values[option.name] = number;
    } else if (option.type === OPTION.Boolean) {
      const normalized = String(raw).toLowerCase();
      if (!["true", "false", "yes", "no"].includes(normalized)) return { error: option.name + " must be true or false." };
      values[option.name] = normalized === "true" || normalized === "yes";
    } else if (option.type === OPTION.Role) {
      const id = String(raw).match(/\d{15,22}/)?.[0];
      const role = id ? message.guild.roles.cache.get(id) : null;
      if (!role) return { error: "Mention a valid role for " + option.name + "." };
      values[option.name] = role;
    }
  }

  return { values, group: selected.group, subcommand: selected.subcommand };
}

function createPrefixAdapter(message, parsed) {
  const values = parsed.values || {};
  let responseMessage = null;
  let deferred = false;
  const options = {
    getSubcommand: () => parsed.subcommand || null,
    getSubcommandGroup: () => parsed.group || null,
    getString: (name) => values[name] === undefined ? null : String(values[name]),
    getInteger: (name) => values[name] === undefined ? null : Number.parseInt(values[name], 10),
    getNumber: (name) => values[name] === undefined ? null : Number(values[name]),
    getBoolean: (name) => values[name] === undefined ? null : Boolean(values[name]),
    getUser: (name) => values[name] || null,
    getChannel: (name) => values[name] || null,
    getAttachment: (name) => values[name] || null,
    getRole: (name) => values[name] || null,
  };
  const cleanPayload = (payload) => {
    if (typeof payload === "string") return payload;
    const copy = { ...payload };
    delete copy.ephemeral;
    delete copy.fetchReply;
    return copy;
  };

  return {
    guild: message.guild,
    guildId: message.guild.id,
    channel: message.channel,
    channelId: message.channel.id,
    user: message.author,
    member: message.member,
    memberPermissions: message.member?.permissions,
    options,
    reply: async (payload) => {
      responseMessage = await message.reply(cleanPayload(payload));
      return responseMessage;
    },
    deferReply: async () => { deferred = true; },
    editReply: async (payload) => {
      if (responseMessage) return responseMessage.edit(cleanPayload(payload));
      responseMessage = await message.reply(cleanPayload(payload));
      deferred = false;
      return responseMessage;
    },
    followUp: async (payload) => message.reply(cleanPayload(payload)),
    get deferred() { return deferred; },
    get replied() { return Boolean(responseMessage); },
  };
}

module.exports = { parsePrefixArguments, createPrefixAdapter };
