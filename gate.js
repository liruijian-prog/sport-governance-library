/* 文献库访问门禁：浏览索引不受限，打开原文/精读/附表前校验访问密码。
 * 密码以 SHA-256 哈希存放，页面源码不含明文。 */
(function () {
  var PWD_HASH = '8d969eef6ecad3c29a3a629280e686cf0c3f5d5a86aff3ca12020c923adc6c92';
  var NOTICE = '本库收录文献仅供个人学术研究与教学参考使用，不得用于商业用途、公开传播或转载；文献版权归原作者及出版方所有。进入即表示知悉上述用途限定。';
  var KEY = 'lib_governance_auth';

  function unlocked() {
    try { return localStorage.getItem(KEY) === '1'; } catch (e) { return false; }
  }
  function unlock() {
    try { localStorage.setItem(KEY, '1'); } catch (e) {}
  }
  function sha256(s) {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))
      .then(function (buf) {
        return Array.from(new Uint8Array(buf)).map(function (x) {
          return x.toString(16).padStart(2, '0');
        }).join('');
      });
  }

  var modal = null, pending = null;

  function close() {
    if (modal) { modal.remove(); modal = null; }
  }

  function build() {
    modal = document.createElement('div');
    modal.style.cssText = 'position:fixed;inset:0;background:rgba(30,26,20,.55);display:flex;align-items:center;justify-content:center;z-index:9999;padding:20px';
    modal.innerHTML =
      '<div style="background:#fff;max-width:420px;width:100%;border:1px solid #e3e0da;border-radius:10px;padding:26px 24px;font-family:-apple-system,\'PingFang SC\',\'Songti SC\',serif;box-shadow:0 12px 40px rgba(0,0,0,.18)">' +
      '<h3 style="margin:0 0 12px;font-size:17px;color:#1a1a1a">访问受限</h3>' +
      '<p style="font-size:13.5px;line-height:1.75;color:#5a5a5a;margin:0 0 14px">' + NOTICE + '</p>' +
      '<input id="gate-pwd" type="password" placeholder="请输入访问密码" autocomplete="off" style="width:100%;padding:9px 12px;border:1px solid #e3e0da;border-radius:6px;font-size:14px;box-sizing:border-box" />' +
      '<p id="gate-err" style="color:#a33;font-size:12.5px;margin:8px 0 0;min-height:18px"></p>' +
      '<div style="display:flex;gap:10px;justify-content:flex-end;margin-top:6px">' +
      '<button id="gate-cancel" style="border:1px solid #e3e0da;background:#fff;padding:7px 16px;border-radius:6px;font-size:13px;cursor:pointer;color:#5a5a5a">取消</button>' +
      '<button id="gate-ok" style="border:none;background:#7a3b2e;color:#fff;padding:7px 16px;border-radius:6px;font-size:13px;cursor:pointer">进入</button>' +
      '</div></div>';
    document.body.appendChild(modal);
    var pwd = modal.querySelector('#gate-pwd');
    var err = modal.querySelector('#gate-err');
    modal.querySelector('#gate-cancel').onclick = close;
    modal.querySelector('#gate-ok').onclick = submit;
    pwd.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    setTimeout(function () { pwd.focus(); }, 50);
  }

  function submit() {
    var v = document.getElementById('gate-pwd').value;
    sha256(v).then(function (h) {
      if (h === PWD_HASH) {
        unlock(); close();
        var fn = pending; pending = null;
        if (fn) fn();
      } else {
        document.getElementById('gate-err').textContent = '密码不正确，请重试';
        document.getElementById('gate-pwd').select();
      }
    });
  }

  function openGate(after) {
    if (!modal) build();
    pending = after;
  }

  /* 索引页：拦截原文、精读、附表链接，未解锁时弹门禁，解锁后新开页面。 */
  function guardLinks(selector) {
    document.addEventListener('click', function (e) {
      var a = e.target.closest(selector);
      if (!a) return;
      if (unlocked()) return;
      e.preventDefault();
      var href = a.href;
      openGate(function () { window.open(href, '_blank'); });
    });
  }

  /* 阅读页：渲染前先过门禁。 */
  function requireGate(after) {
    if (unlocked()) { after(); return; }
    openGate(after);
  }

  window.Gate = { guardLinks: guardLinks, requireGate: requireGate };
})();
