const mineflayer = require('mineflayer');

const config = {
  host: process.env.MC_HOST || '148.113.0.7',
  port: Number(process.env.MC_PORT || 15945),
  username: process.env.BOT_USERNAME || 'NOT_ROSHAN',
  // Leave version unset so Mineflayer can detect the server protocol.
  auth: 'offline'
};

let bot;
let reconnectTimer;
let stopping = false;
let reconnectDelay = 5000;

function connect() {
  if (stopping) return;

  console.log(`[AFK] Connecting to ${config.host}:${config.port} as ${config.username}...`);

  bot = mineflayer.createBot(config);

  bot.once('login', () => {
    console.log('[AFK] Login successful.');
    reconnectDelay = 5000;
  });

  bot.once('spawn', () => {
    console.log('[AFK] Spawned in the world. Bot is online.');
  });

  bot.on('kicked', (reason) => {
    console.log('[AFK] Kicked by server:', reason);
  });

  bot.on('error', (err) => {
    console.log('[AFK] Connection error:', err.message);
  });

  bot.once('end', (reason) => {
    console.log(`[AFK] Disconnected: ${reason || 'connection ended'}`);
    scheduleReconnect();
  });
}

function scheduleReconnect() {
  if (stopping || reconnectTimer) return;

  console.log(`[AFK] Reconnecting in ${Math.round(reconnectDelay / 1000)} seconds...`);
  reconnectTimer = setTimeout(() => {
    reconnectTimer = null;
    connect();
  }, reconnectDelay);

  reconnectDelay = Math.min(reconnectDelay * 2, 60000);
}

function shutdown() {
  stopping = true;
  if (reconnectTimer) clearTimeout(reconnectTimer);
  console.log('\n[AFK] Shutting down...');
  if (bot) bot.quit('Bot process stopping');
  setTimeout(() => process.exit(0), 500);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

connect();
