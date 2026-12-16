/*
 * 共有カレンダーの通知を受け取って表示する係（service worker）。2026-12-16作成。
 * 画面を閉じていても、送信係（05_ツール/cf_共有カレンダー通知）から届いた通知をスマホに出す。
 * ページの保存（オフライン用の控え）はしない。予定はいつもGoogleから読む。
 */
self.addEventListener('install', function (e) { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.clients.claim()); });

self.addEventListener('push', function (e) {
  var d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = {}; }
  // 届いたら必ず1件表示する（表示しないと、iPhoneは通知の登録を取り消すことがある）
  e.waitUntil(self.registration.showNotification(String(d.title || '共有カレンダー'), {
    body: String(d.body || '予定が更新されました。'),
    icon: 'icon-192.png',
    badge: 'icon-192.png',
    lang: 'ja',
  }));
});

// 通知を押したら、開いている画面があればそれを前に出し、なければ開く。合言葉は端末が覚えているものを使う
self.addEventListener('notificationclick', function (e) {
  e.notification.close();
  var scope = self.registration.scope;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      if (list[i].url.indexOf(scope) === 0 && 'focus' in list[i]) return list[i].focus();
    }
    return self.clients.openWindow(scope);
  }));
});
