'use strict';
const { PermissionFlagsBits } = require('discord.js');

function getInput(ctx) {
  if (ctx.interaction) {
    return {
      user: ctx.interaction.options.getUser('target'),
      reason: ctx.interaction.options.getString('reason') || 'No reason provided',
    };
  }
  const raw = ctx.args[0] || '';
  const id = raw.replace(/[<@!>]/g, '');
  return {
    user: /^\d{5,25}$/.test(id) ? ctx.client.users.cache.get(id) || { id } : null,
    reason: ctx.args.slice(1).join(' ').trim() || 'No reason provided',
  };
}

async function runModeration(ctx, permission, botPermission, action) {
  if (!ctx.guild) return ctx.reply({ content: 'This command can only be used in a server.', ephemeral: true });
  const actor = ctx.message ? ctx.message.member : await ctx.guild.members.fetch(ctx.user.id);
  if (!actor.permissions.has(permission)) return ctx.reply({ content: 'You do not have permission to do that.', ephemeral: true });
  const bot = ctx.guild.members.me || await ctx.guild.members.fetch(ctx.client.user.id);
  if (!bot.permissions.has(botPermission)) return ctx.reply({ content: 'I am missing the required server permission.', ephemeral: true });
  const input = getInput(ctx);
  if (!input.user) return ctx.reply({ content: 'Provide a valid user mention or ID. Add a reason after it if needed.', ephemeral: true });
  if (input.user.id === ctx.user.id) return ctx.reply({ content: 'You cannot target yourself.', ephemeral: true });
  if (input.user.id === ctx.client.user.id) return ctx.reply({ content: 'I cannot target myself.', ephemeral: true });
  if (input.user.id === ctx.guild.ownerId) return ctx.reply({ content: 'The server owner cannot be targeted.', ephemeral: true });
  const target = await ctx.guild.members.fetch(input.user.id).catch(() => null);
  if (!target) return ctx.reply({ content: 'That user is not currently a member of this server.', ephemeral: true });
  if (target.id === bot.id || target.roles.highest.comparePositionTo(bot.roles.highest) >= 0) {
    return ctx.reply({ content: 'That member is above or equal to my highest role.', ephemeral: true });
  }
  if (actor.id !== ctx.guild.ownerId && target.roles.highest.comparePositionTo(actor.roles.highest) >= 0) {
    return ctx.reply({ content: 'You cannot moderate a member with an equal or higher role.', ephemeral: true });
  }
  return action({ target, reason: input.reason, actor, bot });
}

function recordCase(db, guildId, userId, moderatorId, action, reason) {
  const { createGuildRepository } = require('../../database/repositories/guild.repository');
  createGuildRepository(db).ensure(guildId);
  db.prepare('INSERT INTO moderation_cases (guild_id, user_id, moderator_id, action, reason) VALUES (?, ?, ?, ?, ?)')
    .run(guildId, userId, moderatorId, action, reason);
}
async function logModerationAction(ctx, { action, targetId, details = '' }) {
  const { recordAnalytics } = require('../../services/analytics.service');
  const { sendGuildLog } = require('../../services/logging.service');
  recordAnalytics(ctx.client, ctx.guild.id, 'moderation', action);
  const actor = ctx.user || ctx.message?.author;
  await sendGuildLog(ctx.client, ctx.guild.id, {
    title: 'Moderation action: ' + action,
    description: 'Completed by ' + (actor?.tag || actor?.id || 'unknown moderator') + ' (' + (actor?.id || 'unknown') + ').' + (targetId ? ' Target: ' + targetId + '.' : '') + (details ? ' Details: ' + String(details).slice(0, 800) : ''),
    color: 0xedaa45,
  });
}

function targetOption(option) { return option.setName('target').setDescription('Member to moderate').setRequired(true); }
function reasonOption(option) { return option.setName('reason').setDescription('Why this action is being taken').setMaxLength(500).setRequired(false); }
module.exports = { PermissionFlagsBits, runModeration, recordCase, logModerationAction, targetOption, reasonOption };
