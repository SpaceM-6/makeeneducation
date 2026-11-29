// بوت مكين على تليجرام (@makeen_edu_bot) — دالة Supabase Edge باسم makeen-bot (Verify JWT: off)
// لا تحتاج رمز البوت: ترد على تليجرام في جواب الطلب نفسه (Webhook reply)، فلا يُحفظ أي سرّ هنا.
const SITE = 'https://makeeneducation.com';
const MAIN = 'https://maimoonah.com';
const WA = 'https://wa.me/201013356935';
const CH = 'https://t.me/Makeen_Edu';
const PROGRAMS: [number, string][] = [
  [1, '📖 الحفظ والمراجعة والسرد'],
  [3, '🎧 تصحيح التلاوة المتقدم'],
  [4, '📜 الإجازة في قراءة أو القراءات العشر'],
  [2, '✨ التفسير الشامل'],
  [10, '👩‍🏫 إعداد معلمات القرآن'],
  [11, '🏆 الإعداد للمسابقات القرآنية'],
  [6, '🔤 الإعجاز اللغوي والصوتي'],
  [7, '🤍 أسماء الله الحسنى وصفاته'],
  [8, '🤲 فقه الدعاء'],
  [9, '📚 اشرح لي كتاب'],
  [12, '🖋️ اللغة العربية'],
  [14, '🔎 مصطلح الحديث'],
  [15, '📗 شروحات الحديث'],
  [16, '🏛️ تاريخ الفقه الإسلامي'],
  [17, '⚖️ أصول الفقه'],
  [18, '🕌 فقه المسلم'],
  [19, '📝 البحوث الشرعية'],
];
const btn = (text: string, url: string) => ({ text, url });
function programsKeyboard() {
  const rows: unknown[][] = [];
  for (let i = 0; i < PROGRAMS.length; i += 2) {
    rows.push(PROGRAMS.slice(i, i + 2).map(([id, t]) => btn(t, `${SITE}/programs.html#program-${id}`)));
  }
  rows.push([btn('💬 التسجيل والاستفسار عبر واتساب', WA)]);
  rows.push([btn('📣 قناة مكين', CH), btn('🌐 موقع مكين', SITE)]);
  rows.push([btn('🌐 منصة ميمونة', MAIN)]);
  return { inline_keyboard: rows };
}
const WELCOME = `أهلًا بك في مكين 🌿

مكين للاستشارات والتدريب والتعليم: برامج القرآن الكريم (الحفظ والمراجعة، وتصحيح التلاوة، والإجازات بالسند المتصل)، وبرامج العلوم الشرعية، واحتضان المهارات، في حلقات فردية مع معلمين ومعلمات متقنين.

اختر/ي البرنامج الذي يهمك لتقرأ/ي تفاصيله، أو راسلنا على واتساب للتسجيل والاستفسار 👇

🌐 makeeneducation.com
🌐 maimoonah.com`;
const OTHER = `شكرًا لرسالتك 🌿
للتسجيل والاستفسار راسلنا على واتساب مكين، وسنرد عليك في أقرب وقت.
ويمكنك تصفح البرامج من الأزرار 👇`;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('ok');
  let u: any = {};
  try { u = await req.json(); } catch { return new Response('ok'); }
  const m = u.message;
  if (!m || !m.chat || m.chat.type !== 'private') return new Response('ok');
  const text = String(m.text || '');
  const reply = {
    method: 'sendMessage',
    chat_id: m.chat.id,
    text: /^\/(start|programs|help)/.test(text) ? WELCOME : OTHER,
    disable_web_page_preview: true,
    reply_markup: programsKeyboard(),
  };
  return new Response(JSON.stringify(reply), { headers: { 'Content-Type': 'application/json' } });
});
