const validateCommands = require('../src/utils/validate-commands');

const command = name => ({
  data: { toJSON: () => ({ name }) },
  run() {},
});

const assert = (condition, message) => {
  if (!condition) throw new Error(message);
};

assert(validateCommands([command('ping')], { p: 'ping' }), 'Valid registry should pass.');

for (const [label, commands, aliases, expected] of [
  ['duplicate names', [command('ping'), command('ping')], {}, /Duplicate slash command/],
  ['missing handler', [{ data: { toJSON: () => ({ name: 'ping' }) } }], {}, /no run handler/],
  ['missing alias target', [command('ping')], { p: 'pong' }, /points to missing slash command/],
  ['over limit', Array.from({ length: 101 }, (_, i) => command('cmd' + i)), {}, /at most 100/],
]) {
  let thrown;
  try {
    validateCommands(commands, aliases);
  } catch (error) {
    thrown = error;
  }
  assert(thrown && expected.test(thrown.message), `Expected validation failure for ${label}.`);
}

console.log('Command registry tests passed.');
