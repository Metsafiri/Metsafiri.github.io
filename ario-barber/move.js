// The move from GitHub to ario-barber.ir. Loaded first in both apps; does nothing on any other address.
(function () {
  var NEW = "https://ario-barber.ir/", OLD = "https://metsafiri.github.io", KEY = "ario-move";
  var host = location.hostname, barber = /\/barber\//.test(location.pathname);

  if (/(^|\.)ario-barber\.ir$/.test(host)) {
    // One address only: sign-ins and notifications belong to an exact address.
    if (location.protocol !== "https:" || host !== "ario-barber.ir") { window.ARIO_MOVED = true; location.replace(NEW.slice(0, -1) + location.pathname + location.search + location.hash); return; }
    // A customer arriving from the old address brings a one-time key to their account; store.js uses it.
    var m = /^#move=([\w.-]+)$/.exec(location.hash);
    if (m) {
      history.replaceState(null, "", location.pathname + location.search);
      // only from the old address, so nobody can send a link that signs a customer in to another account
      if (document.referrer.indexOf(OLD + "/") === 0) try { localStorage.setItem(KEY, m[1]); } catch (e) {}
    }
    return;
  }
  if (location.origin !== OLD) return;

  // ---- The old address: say so, then go to the new one ----
  window.ARIO_MOVED = true; // store.js and ARIO_BOOT see this: the old app must not start, it would use up the one-time key
  var get = function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } };
  var target = function () {
    var key = "";
    if (!barber) try { key = JSON.parse(get("ario-customer-auth")).refresh_token || ""; } catch (e) {}
    return NEW + (barber ? "barber/" : "") + location.search + (/^[\w.-]+$/.test(key) ? "#move=" + key : "");
  };
  addEventListener("DOMContentLoaded", function () {
  document.body.innerHTML = '<div dir="rtl" style="position:fixed;inset:0;display:grid;place-content:center;justify-items:center;gap:16px;padding:24px;background:#141414;color:#fff;text-align:center;font:18px/1.8 Vazirmatn,Tahoma,sans-serif">'
    + '<b style="font-size:22px">آرایشگاه آریو به نشانی جدید رفت</b><span dir="ltr" style="font-size:20px">ario-barber.ir</span><span id="mv-t" role="status">در حال انتقال…</span>'
    + '<button id="mv-b" hidden style="min-height:50px;padding:0 28px;border:0;border-radius:25px;background:#d7263d;color:#fff;font:inherit;font-weight:700">رفتن به نشانی جدید</button></div>';
  var text = document.getElementById("mv-t"), button = document.getElementById("mv-b");
  var limit = function (p, ms) { return Promise.race([p, new Promise(function (_, no) { setTimeout(function () { no(new Error("slow")); }, ms); })]); };
  // Stop the old address's notifications, or the phone would ring twice once they are on at the new one.
  // Both apps share them, so the customer page leaves them alone on the barber's phone.
  var quiet = function () {
    if (!("serviceWorker" in navigator) || (!barber && get("ario-barber-auth"))) return Promise.resolve();
    return navigator.serviceWorker.getRegistration().then(function (r) { return r && r.pushManager && r.pushManager.getSubscription(); }).then(function (s) { return s && s.unsubscribe(); });
  };
  var go = function () {
    button.hidden = true; text.textContent = "در حال انتقال…";
    // no internet: stay here with a button, not on the browser's error page
    limit(fetch(NEW + "manifest.json", { mode: "no-cors", cache: "no-store" }), 10000)
      .then(function () { return limit(quiet(), 2000).catch(function () {}); })
      .then(function () { location.replace(target()); })
      .catch(function () { text.textContent = "اتصال برقرار نشد. اینترنت را بررسی کنید و دوباره تلاش کنید."; button.hidden = false; });
  };
  button.onclick = go; go();
  });
})();
