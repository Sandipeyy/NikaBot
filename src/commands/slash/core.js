const { SlashCommandBuilder } = require('discord.js');
const store = require('../../core/database');
const { db } = store;
const pick = a => a[Math.floor(Math.random() * a.length)];
const bet = o => o.setName('bet').setDescription('Coins to bet').setMinValue(1).setRequired(true);

// error text if the bet is no good
const checkBet = (i, n) =>
  store.user(i.guildId, i.user.id).coins < n ? "You don't have enough coins." : null;

module.exports = [
  {
    data: new SlashCommandBuilder().setName('balance').setDescription('See your coins'),
    run: i => i.reply(`💰 You have **${store.user(i.guildId, i.user.id).coins}** coins.`),
  },
  {
    data: new SlashCommandBuilder()
      .setName('rps')
      .setDescription('Rock paper scissors')
      .addStringOption(o =>
        o
          .setName('move')
          .setDescription('Your move')
          .setRequired(true)
          .addChoices(
            { name: 'Rock', value: 'rock' },
            { name: 'Paper', value: 'paper' },
            { name: 'Scissors', value: 'scissors' },
          )),
    run: i => {
      const me = i.options.getString('move');
      const bot = pick(['rock', 'paper', 'scissors']);
      const beats = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
      i.reply(
        `I chose **${bot}**. ${me === bot ? "It's a tie!" : beats[me] === bot ? 'You win! 🎉' : 'I win! 😎'}`,
      );
    },
  },
  {
    data: new SlashCommandBuilder()
      .setName('8ball')
      .setDescription('Ask the magic 8-ball')
      .addStringOption(o =>
        o.setName('question').setDescription('Your question').setRequired(true)),
    run: i =>
      i.reply(
        `🎱 ${pick(['Yes.', 'No.', 'Maybe.', 'Definitely!', 'Ask again later.', 'Very doubtful.', 'Without a doubt.'])}`,
      ),
  },

];
