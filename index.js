// Discord Çoklu Oyun Hesap Botu
// discord.js v14

require('dotenv').config();
const { Client, GatewayIntentBits, Partials } = require('discord.js');
const fs = require('fs');

// ===== AYARLAR =====
const PREFIX = '!';
const TOKEN = process.env.BOT_TOKEN;

// TOKEN KONTROLÜ
if (!TOKEN) {
  console.error('❌ BOT_TOKEN bulunamadı (.env dosyasını kontrol et)');
  process.exit(1);
}

// ===== OYUNLAR =====
const games = {
  sonoyuncu: 'sonoyuncu.txt',
  craftrise: 'craftrise.txt',
  pubgmobile: 'pubgmobile.txt',
  pes: 'pes.txt',
  brawlstars: 'brawlstars.txt'
};

// ===== TXT DOSYALARINI OLUŞTUR =====
for (const file of Object.values(games)) {
  if (!fs.existsSync(file)) {
    fs.writeFileSync(file, '', 'utf8');
  }
}

// ===== CLIENT =====
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
    GatewayIntentBits.DirectMessages
  ],
  partials: [Partials.Channel]
});

// ===== BOT HAZIR =====
client.once('ready', () => {
  console.log(`✅ Bot giriş yaptı: ${client.user.tag}`);
});

// ===== MESAJLAR =====
client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (!message.content.startsWith(PREFIX)) return;

  const args = message.content.slice(PREFIX.length).trim().split(/\s+/);
  const command = args.shift().toLowerCase();

  // !stok
  if (command === 'stok') {
    let mesaj = '📦 **Stok Durumu**\n';

    for (const [game, file] of Object.entries(games)) {
      const data = fs.readFileSync(file, 'utf8');
      const count = data
        .split('\n')
        .filter(line => line.trim().length > 0)
        .length;

      mesaj += `• **${game.toUpperCase()}**: ${count} hesap\n`;
    }

    return message.channel.send(mesaj);
  }

  // !oyun hesap
  if (games[command] && args[0] === 'hesap') {
    const file = games[command];
    const data = fs.readFileSync(file, 'utf8');
    const accounts = data.split('\n').filter(line => line.trim());

    if (accounts.length === 0) {
      return message.channel.send(`❌ **${command.toUpperCase()}** için stok yok.`);
    }

    const account = accounts.shift();
    fs.writeFileSync(file, accounts.join('\n'), 'utf8');

    try {
      await message.author.send(
        `🎮 **${command.toUpperCase()} Hesabın**\n\`\`\`${account}\`\`\``
      );
      message.channel.send('✅ Hesap DM’den gönderildi.');
    } catch (err) {
      message.channel.send('❌ DM kapalı olduğu için hesap gönderilemedi.');
    }
  }
});

// ===== BOT GİRİŞ =====
client.login(TOKEN);

