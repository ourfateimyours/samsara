/* 로그인한 회원의 현재 페이지에 안 읽은 문자 알림을 표시합니다. */
;(() => {
  const script = document.currentScript;
  if (!script || window.self !== window.top || /\/sms\.html$/i.test(location.pathname)) return;
  const inbox = new URL('../../sms.html', script.src);
  function start() {
    if (typeof App === 'undefined' || typeof Store === 'undefined' || !App.ready) return;
    Promise.resolve(App.ready).then(user => {
      if (!user || document.getElementById('sms-unread-notice')) return;
      const notice = document.createElement('aside');
      notice.id = 'sms-unread-notice';
      notice.setAttribute('aria-live', 'polite');
      notice.style.cssText = 'position:fixed;bottom:max(20px,env(safe-area-inset-bottom));right:16px;z-index:2147483600;max-width:calc(100vw - 32px)';
      const link = document.createElement('a');
      link.href = inbox.href;
      link.style.cssText = 'display:block;background:#252733;color:white;padding:12px 18px;border-radius:14px;box-shadow:0 3px 18px #0005;text-decoration:none;font:600 14px/1.4 sans-serif';
      notice.append(link);
      notice.hidden = true;
      document.body.append(notice);
      let pending = false;
      async function refresh() {
        if (pending || document.hidden) return;
        pending = true;
        try {
          let count;
          if (typeof Store.smsPeek === 'function') {
            try {
              const peek = await Store.smsPeek();
              if (Number.isInteger(peek?.n) && peek.n >= 0) count = peek.n;
            } catch (error) { console.warn('문자 목록에서 다시 확인합니다.', error); }
          }
          if (count === undefined) {
            const { threads } = await Store.smsList();
            count = threads.reduce((sum, thread) => sum + thread.msgs.filter(m => !m.mine && !m.read).length, 0);
          }
          const badge = document.getElementById('sms-count');
          if (badge) {
            badge.hidden = count === 0;
            badge.textContent = String(count);
            badge.closest('a').setAttribute('aria-label', count ? '문자함 · 안 읽은 문자 ' + count + '통' : '문자함 열기');
          }
          const label = '안 읽은 문자 ' + count + '통 · 문자함 열기';
          if (count > 0 && link.textContent !== label) link.textContent = label;
          notice.hidden = !(count > 0);
        } catch (error) {
          notice.hidden = true;
          console.warn('문자 알림을 확인하지 못했어요.', error);
        } finally {
          pending = false;
        }
      }
      refresh();
      setInterval(refresh, 10000);
      window.addEventListener('focus', refresh);
      document.addEventListener('visibilitychange', refresh);
      window.addEventListener('pageshow', refresh);
    }).catch(error => console.warn('문자 알림 초기화 실패', error));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
  else start();
})();
