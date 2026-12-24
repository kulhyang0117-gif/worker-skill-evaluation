const nodemailer = require('nodemailer');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  // Manually parse body as UTF-8 Buffer to avoid encoding issues
  const rawBody = await new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', chunk => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });

  let name, team;
  try {
    const parsed = JSON.parse(rawBody);
    name = parsed.name;
    team = parsed.team;
  } catch (e) {
    return res.status(400).json({ error: 'invalid json' });
  }
  if (!name) return res.status(400).json({ error: 'name required' });

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT) || 587,
    secure: (parseInt(process.env.SMTP_PORT) === 465),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    tls: { rejectUnauthorized: false },
  });

  const subject = '\uc791\uc5c5\uc790 \uc219\ub828\ub3c4 \ud3c9\uac00 \ub300\uc2dc\ubcf4\ub4dc \uc2e0\uaddc\ud68c\uc6d0 \ub4f1\ub85d \uc54c\ub9bc';
  const teamStr = team || '';

  try {
    await transporter.sendMail({
      from: '\uc791\uc5c5\uc790 \ud3c9\uac00 \uc2dc\uc2a4\ud15c <' + process.env.SMTP_USER + '>',
      to: process.env.NOTIFY_EMAIL,
      subject: subject,
      text: teamStr + '\ud300 ' + name + '\ub2d8\uc774 \uc2e0\uaddc \ud68c\uc6d0\uac00\uc785 \uc2e0\uccad\uc774 \uc788\uc2b5\ub2c8\ub2e4.',
      html: '<html><head><meta charset="utf-8"></head><body><p><b>' + teamStr + '\ud300 ' + name + '\ub2d8</b>\uc774 \uc2e0\uaddc \ud68c\uc6d0\uac00\uc785 \uc2e0\uccad\uc774 \uc788\uc2b5\ub2c8\ub2e4.</p><p>\ub300\uc2dc\ubcf4\ub4dc\uc5d0 \uc811\uc18d\ud558\uc5ec \uc2b9\uc778\ud574 \uc8fc\uc138\uc694.</p></body></html>',
    });
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Email error:', e.message);
    res.status(500).json({ error: e.message });
  }
};

module.exports.config = {
  api: { bodyParser: false },
};
