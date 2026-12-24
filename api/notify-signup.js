const nodemailer = require('nodemailer');

module.exports = async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).end();

  const { name, team } = req.body || {};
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

  // Korean strings as unicode escapes to avoid file encoding issues
  // \uc791\uc5c5\uc790 \ud3c9\uac00 \uc2dc\uc2a4\ud15c = 작업자 평가 시스템
  // subject = 작업자 숙련도 평가 대시보드 신규회원 등록 알림
  const subject = '\uc791\uc5c5\uc790 \uc219\ub828\ub3c4 \ud3c9\uac00 \ub300\uc2dc\ubcf4\ub4dc \uc2e0\uaddc\ud68c\uc6d0 \ub4f1\ub85d \uc54c\ub9bc';
  const bodyText = (team || '') + '\ud300 ' + name + '\ub2d8\uc774 \uc2e0\uaddc \ud68c\uc6d0\uac00\uc785 \uc2e0\uccad\uc774 \uc788\uc2b5\ub2c8\ub2e4.';
  const bodyHtml = '<meta charset="UTF-8"><p><b>' + (team || '') + '\ud300 ' + name + '\ub2d8</b>\uc774 \uc2e0\uaddc \ud68c\uc6d0\uac00\uc785 \uc2e0\uccad\uc774 \uc788\uc2b5\ub2c8\ub2e4.</p><p>\ub300\uc2dc\ubcf4\ub4dc\uc5d0 \uc811\uc18d\ud558\uc5ec \uc2b9\uc778\ud574 \uc8fc\uc138\uc694.</p>';

  try {
    await transporter.sendMail({
      from: '\uc791\uc5c5\uc790 \ud3c9\uac00 \uc2dc\uc2a4\ud15c <' + process.env.SMTP_USER + '>',
      to: process.env.NOTIFY_EMAIL,
      subject: subject,
      text: bodyText,
      html: bodyHtml,
    });
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Email error:', e.message);
    res.status(500).json({ error: e.message });
  }
};
