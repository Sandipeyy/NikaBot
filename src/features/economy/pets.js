const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const store = require('../../core/database');
const { db } = store;

const TRAIN_COST = 100;
const TRAIN_COOLDOWN = 6 * 60 * 60 * 1000;
const MAX_LEVEL = 10;
const MAX_NAME = 24;
const levelOf = xp => Math.min(MAX_LEVEL, 1 + Math.floor(xp / 100));
const money = n => Number(n).toLocaleString('en-US');
const fail = content => ({ content, ephemeral: true });

function view(guild, user) {
  const pet = db.prepare('SELECT * FROM pets WHERE guild=? AND user=?').get(guild, user.id);
  if (!pet) return { content: \`🐾 **\${user.username}** has no companion yet. Use /pet adopt with an animal from your zoo.\` };
  const level = levelOf(pet.xp);
  const progress = level >= MAX_LEVEL ? 'MAX LEVEL' : \`\${pet.xp % 100}/100 XP to next level\`;
  return {
    embeds: [
      new EmbedBuilder()
        .setColor(0x5865f2)
        .setTitle(\`\${pet.animal} \${pet.name}\`)
        .setDescription(\`**Owner:** \${user.username}\\n**Level:** \${level}/\${MAX_LEVEL}\\n**Training:** \${progress}\`)
        .setFooter({ text: 'Adopted from your zoo collection' }),
    ],
  };
}

function adopt(guild, user, animal) {
  const tx = db.transaction(() => {
    const existing = db.prepare('SELECT animal FROM pets WHERE guild=? AND user=?').get(guild, user.id);
    if (existing) return { error: \`You already have \${existing.animal} as your companion. You can keep one companion at a time.\` };
    const owned = db.prepare('SELECT qty FROM zoo WHERE guild=? AND user=? AND animal=?').get(guild, user.id, animal);
    if (!owned || owned.qty < 1) return { error: 'You do not own that animal. Use /hunt and check /zoo first.' };
    const changed = db.prepare('UPDATE zoo SET qty=qty-1 WHERE guild=? AND user=? AND animal=? AND qty>0').run(guild, user.id, animal).changes;
    if (!changed) return { error: 'That animal is no longer available in your zoo. Try again.' };
    db.prepare('INSERT INTO pets(guild,user,animal,name,xp,last_train,created_at) VALUES(?,?,?,?,0,0,?)')
      .run(guild, user.id, animal, 'Buddy', Date.now());
    return { pet: animal };
  });
  const result = tx();
  if (result.error) return fail(result.error);
  return { content: \`🎉 \${result.pet} is now your companion! Rename it with /pet rename.\` };
}

function train(guild, user) {
  const tx = db.transaction(() => {
    const pet = db.prepare('SELECT * FROM pets WHERE guild=? AND user=?').get(guild, user.id);
    if (!pet) return { error: 'You need a companion first. Adopt one with /pet adopt.' };
    const level = levelOf(pet.xp);
    if (level >= MAX_LEVEL) return { error: 'Your companion has reached the maximum level.' };
    const now = Date.now();
    const remaining = pet.last_train + TRAIN_COOLDOWN - now;
    if (pet.last_train && remaining > 0) return { error: \`Your companion needs rest. Try again <t:\${Math.ceil((now + remaining) / 1000)}:R>.\` };
    const wallet = store.user(guild, user.id);
    if (wallet.coins < TRAIN_COST) return { error: \`Training costs \${money(TRAIN_COST)} coins. You have \${money(wallet.coins)}.\` };
    const paid = db.prepare('UPDATE users SET coins=coins-? WHERE guild=? AND user=? AND coins>=?')
      .run(TRAIN_COST, guild, user.id, TRAIN_COST).changes;
    if (!paid) return { error: 'Your balance changed. Please try again.' };
    const xp = Math.min((MAX_LEVEL - 1) * 100, pet.xp + 35);
    db.prepare('UPDATE pets SET xp=?,last_train=? WHERE guild=? AND user=?').run(xp, now, guild, user.id);
    return { oldLevel: level, level: levelOf(xp), xp };
  });
  const result = tx();
  if (result.error) return fail(result.error);
  const levelText = result.level > result.oldLevel ? \` 🎉 Level up! Your companion is now level **\${result.level}**.\` : '';
  return { content: \`🏋️ Training complete! Your companion gained **35 XP** for **\${money(TRAIN_COST)}** coins.\${levelText}\` };
}

function rename(guild, user, name) {
  const clean = String(name || '').trim().replace(/\\s+/g, ' ');
  if (clean.length < 2 || clean.length > MAX_NAME) return fail(\`Choose a name between 2 and \${MAX_NAME} characters.\`);
  if (/[\\r\\n<>@\\\\]/.test(clean)) return fail('That name contains characters that are not allowed.');
  const result = db.prepare('UPDATE pets SET name=? WHERE guild=? AND user=?').run(clean, guild, user.id);
  if (!result.changes) return fail('You do not have a companion yet. Use /pet adopt first.');
  return { content: \`✏️ Your companion is now named **\${clean}**.\` };
}

const commands = [
  {
    data: new SlashCommandBuilder()
      .setName('pet')
      .setDescription('Manage your animal companion')
      .addSubcommand(s => s.setName('view').setDescription('View your companion'))
      .addSubcommand(s =>
        s.setName('adopt')
          .setDescription('Adopt one animal from your zoo')
          .addStringOption(o => o.setName('animal').setDescription('Exact animal emoji from /zoo').setRequired(true)))
      .addSubcommand(s => s.setName('train').setDescription('Train your companion for XP (100 coins, 6-hour rest)'))
      .addSubcommand(s =>
        s.setName('rename')
          .setDescription('Give your companion a name')
          .addStringOption(o => o.setName('name').setDescription('2-24 characters').setRequired(true))),
    run: i => {
      const sub = i.options.getSubcommand();
      if (sub === 'view') return i.reply(view(i.guildId, i.user));
      if (sub === 'adopt') return i.reply(adopt(i.guildId, i.user, i.options.getString('animal').trim()));
      if (sub === 'train') return i.reply(train(i.guildId, i.user));
      if (sub === 'rename') return i.reply(rename(i.guildId, i.user, i.options.getString('name')));
    },
  },
];

module.exports = { commands, levelOf };
