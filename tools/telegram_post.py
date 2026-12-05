#!/usr/bin/env python3
"""ينشر على قناة تليجرام ما حان وقته من social/telegram/queue.json.
يحتاج المتغير MAKEEN_TELEGRAM_BOT_TOKEN (سرّ في إعدادات المستودع) ويُشغَّل من GitHub Actions."""
import json, os, sys, datetime, urllib.request, uuid

CHAT = os.environ.get('TELEGRAM_CHAT', '@Makeen_Edu')
TOKEN = os.environ.get('MAKEEN_TELEGRAM_BOT_TOKEN', '')
Q, S = 'social/telegram/queue.json', 'social/telegram/sent.json'

def call(method, fields, files=None):
    url = f'https://api.telegram.org/bot{TOKEN}/{method}'
    if files:  # روابط http تُرسل كما هي (تيليجرام يجلبها بنفسه)، والمسارات المحلية تُرفع ملفًا
        fields = dict(fields)
        for k, v in list(files.items()):
            if str(v).startswith(('http://', 'https://')):
                fields[k] = v; files.pop(k)
    if not files:
        req = urllib.request.Request(url, data=json.dumps(fields).encode(), headers={'Content-Type': 'application/json'})
    else:
        b = uuid.uuid4().hex; body = b''
        for k, v in fields.items():
            body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
        for k, path in files.items():
            body += f'--{b}\r\nContent-Disposition: form-data; name="{k}"; filename="{os.path.basename(path)}"\r\n\r\n'.encode() + open(path, 'rb').read() + b'\r\n'
        body += f'--{b}--\r\n'.encode()
        req = urllib.request.Request(url, data=body, headers={'Content-Type': f'multipart/form-data; boundary={b}'})
    with urllib.request.urlopen(req, timeout=300) as r:
        j = json.load(r)
    if not j.get('ok'): raise RuntimeError(j)
    return j

def with_site(body, limit, html=False):
    # قاعدة ثابتة: رابط مكين ورابط منصة ميمونة معًا في كل منشور على كل قناة
    links = [l for l in ('makeeneducation.com', 'maimoonah.com') if l not in body.lower()]
    if not links:
        return body[:limit]
    if html:
        suf = ''.join(f'\n🌐 <a href="https://{l}">{l}</a>' for l in links)
    else:
        suf = ''.join(f'\n🌐 {l}' for l in links)
    suf = '\n' + suf
    return body[:limit - len(suf)] + suf

D = 'social/telegram/delete.json'

def delete_pending():
    # حذف رسائل منشورة بطلب صاحبة القناة: [{"message_id": 33, "chat": "@Makeen_Edu", "done": false}]
    if not os.path.exists(D): return
    items = json.load(open(D, encoding='utf-8')); changed = False
    for it in items:
        if it.get('done'): continue
        try:
            call('deleteMessage', {'chat_id': it.get('chat', CHAT), 'message_id': it['message_id']})
            it['done'] = True; changed = True; print('deleted', it['message_id'])
        except Exception as e:
            print('DELETE FAILED', it['message_id'], e, file=sys.stderr)
    if changed: json.dump(items, open(D, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)

def main():
    if not TOKEN: print('no token; skipping'); return
    delete_pending()
    queue = json.load(open(Q, encoding='utf-8'))
    sent = json.load(open(S, encoding='utf-8')) if os.path.exists(S) else []
    now = datetime.datetime.now(datetime.timezone.utc); done = 0
    for it in queue:
        if datetime.datetime.fromisoformat(it['at']) > now: continue
        text = it.get('text', '')
        # القناة العامة دائمًا، وقنوات إضافية لكل منشور في "chats" (مثل متجر @maimoonah_store)
        for chat in [CHAT] + [c for c in it.get('chats', []) if c != CHAT]:
            key = it['id'] if chat == CHAT else it['id'] + '|' + chat
            if key in sent: continue
            try:
                if it.get('html'):
                    # إعلان طويل: الصورة أولًا، ثم النص كاملًا.
                    # قاعدة ثابتة: أزرار الشراء في قناة المتجر فقط؛ القناة الرئيسية تأخذ
                    # الإعلان وحده (main_html) مع رابط إحالة إلى قناة المتجر، بلا أزرار.
                    main = chat == CHAT
                    body = it.get('main_html', it['html']) if main else it['html']
                    if it.get('photo'):
                        call('sendPhoto', {'chat_id': chat, 'caption': it.get('caption', '')[:1024], 'parse_mode': 'HTML'}, {'photo': it['photo']})
                    data = {'chat_id': chat, 'text': with_site(body, 4096, True), 'parse_mode': 'HTML', 'disable_web_page_preview': True}
                    if not main and it.get('buttons'):
                        data['reply_markup'] = {'inline_keyboard': it['buttons']}
                    r = call('sendMessage', data)
                elif it.get('video'):
                    r = call('sendVideo', {'chat_id': chat, 'caption': with_site(text, 1024), 'supports_streaming': 'true'}, {'video': it['video']})
                elif it.get('photo'):
                    r = call('sendPhoto', {'chat_id': chat, 'caption': with_site(text, 1024)}, {'photo': it['photo']})
                else:
                    r = call('sendMessage', {'chat_id': chat, 'text': with_site(text, 4096)})
            except Exception as e:
                print('FAILED', key, e, file=sys.stderr); continue
            if it.get('pin') and chat == CHAT:
                try: call('pinChatMessage', {'chat_id': chat, 'message_id': r['result']['message_id'], 'disable_notification': True}); print('pinned', key)
                except Exception as e: print('PIN FAILED', key, e, file=sys.stderr)
            sent.append(key); done += 1; print('sent', key, 'message_id', r.get('result', {}).get('message_id'))
    json.dump(sent, open(S, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
    print('done', done)

if __name__ == '__main__':
    main()
