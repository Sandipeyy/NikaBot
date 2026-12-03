'use strict';
const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('warnings').setDescription('List a member’s warnings.')
    .addUserOption(option => option.setName('user').setDescription('Member to inspect').setRequired(true)),
  guildOnly: true,
  async execute(ctx) {
    const actor = ctx.message ? ctx.message.member : await ctx.guild.members.fetch(ctx.user.id);
    if (!actor.permissions.has(PermissionFlagsBits.ModerateMembers)) return ctx.reply({ content: 'You need Moderate Members permission.', ephemeral: true });
    const target = ctx.interaction ? ctx.interaction.options.getUser('user') : await ctx.client.users.fetch((ctx.args[0] || '').replace(/[<@!>]/g, '')).catch(() => null);
    if (!target) return ctx.reply({ content: 'Provide a valid user mention or ID.', ephemeral: true });
    const rows = ctx.db.prepare('SELECT warning_id, moderator_id, reason, created_at FROM warnings WHERE guild_id = ? AND user_id = ? ORDER BY warning_id DESC LIMIT 10')
      .all(ctx.guild.id, target.id);
    const description = rows.length ? rows.map(row => '**#' + row.warning_id + '** · ' + (row.reason || 'No reason') + '\nBy <@' + row.moderator_id + '> · ' + row.created_at).join('\n\n') : 'No warnings found.';
    const embed = new EmbedBuilder().setColor(0x5865f2).setTitle('Warnings · ' + (target.tag || target.username)).setDescription(description);
    await ctx.reply({ embeds: [embed], ephemeral: Boolean(ctx.interaction) });
  },
};
