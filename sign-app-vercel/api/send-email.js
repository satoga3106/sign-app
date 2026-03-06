export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method Not Allowed' });
  }

  try {
    const { pdf_base64 } = req.body;
    if (!pdf_base64) {
      return res.status(400).json({ error: 'Missing pdf_base64' });
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'onboarding@resend.dev',
        to: ['ltdact001@herb.ocn.ne.jp'],
        subject: '【署名済みPDF】署名ドキュメント',
        html: '<p>署名済みPDFをお送りします。</p><p>添付のPDFファイルをご確認ください。</p>',
        attachments: [
          {
            filename: 'signature.pdf',
            content: pdf_base64,
          }
        ]
      }),
    });

    const text = await response.text();
    let data = {};
    try { data = JSON.parse(text); } catch(e) { data = { raw: text }; }

    if (!response.ok) {
      return res.status(500).json({ error: data.message || data.name || text });
    }

    return res.status(200).json({ success: true });

  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
}
