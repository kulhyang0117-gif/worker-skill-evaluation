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

  try {
    await transporter.sendMail({
      from: `=?UTF-8?B?${Buffer.from('작업자 평가 시스템').toString('base64')}?= <${process.env.SMTP_USER}>`,
      to: process.env.NOTIFY_EMAIL,
      subject: `=?UTF-8?B?${Buffer.from('작업자 숙련도 평가 대시보드 신규회원 등록 알림').toString('base64')}?=`,
      text: `${team || ''}팀 ${name}님이 신규 회원가입 신청이 있습니다.`,
      html: `<meta charset="UTF-8"><p><b>${team || ''}팀 ${name}님</b>이 신규 회원가입 신청이 있습니다.</p><p>대시보드에 접속하여 승인해 주세요.</p>`,
      encoding: 'base64',
    });
    res.status(200).json({ ok: true });
  } catch (e) {
    console.error('Email error:', e.message);
    res.status(500).json({ error: e.message });
  }
};
