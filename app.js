/* ==========================================================================
   كارت أعمال رقمي — JavaScript عادي، من غير أي مكتبة خارجية
   كل البيانات بتيجي من data/card.json
   ========================================================================== */
(function () {
  "use strict";

  var ICONS = {
    instagram: "i-ig",
    facebook: "i-fb",
    tiktok: "i-tt",
    linkedin: "i-in",
    x: "i-x",
    twitter: "i-x",
    telegram: "i-tg",
    whatsapp: "i-wa",
    website: "i-link",
    link: "i-link"
  };

  var el = function (id) { return document.getElementById(id); };
  var toastEl = el("toast");
  var toastTimer = 0;

  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.hidden = false;
    requestAnimationFrame(function () { toastEl.classList.add("show"); });
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      toastEl.classList.remove("show");
      setTimeout(function () { toastEl.hidden = true; }, 320);
    }, 2600);
  }

  /* ---------- معاينة رسالة واتساب (نسخة تجريبية) ---------- */
  /* الرقم في الملفات placeholder، فبدل ما نفتح واتساب على رقم وهمي بنعرض الرسالة */
  function demoPreview(text, note, title) {
    var old = document.getElementById("demoPreview");
    if (old && old.parentNode) old.parentNode.removeChild(old);

    var wrap = document.createElement("div");
    wrap.id = "demoPreview";
    wrap.setAttribute("role", "dialog");
    wrap.setAttribute("aria-modal", "true");
    wrap.setAttribute("aria-label", title || "معاينة رسالة واتساب");
    wrap.style.cssText = "position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(8,7,6,.74)";

    var box = document.createElement("div");
    box.style.cssText = "width:100%;max-width:420px;max-height:85vh;overflow:auto;background:#151311;color:#f5efe4;border:1px solid rgba(233,185,94,.38);border-radius:18px;padding:16px;box-shadow:0 22px 60px rgba(0,0,0,.55);font-family:inherit;direction:rtl;text-align:right";

    var head = document.createElement("div");
    head.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:10px";
    var h = document.createElement("b");
    h.style.cssText = "font-size:15px";
    h.textContent = title || "معاينة رسالة واتساب";
    var x = document.createElement("button");
    x.type = "button";
    x.setAttribute("aria-label", "قفل");
    x.style.cssText = "background:none;border:0;color:#e9b95e;font:inherit;font-size:22px;line-height:1;cursor:pointer;padding:0 2px";
    x.textContent = "\u00d7";
    x.addEventListener("click", close);
    head.appendChild(h);
    head.appendChild(x);

    var tag = document.createElement("div");
    tag.style.cssText = "font-size:11.5px;font-weight:800;letter-spacing:.3px;color:#e9b95e;margin-bottom:8px";
    tag.textContent = "نسخة تجريبية — مفيش رسالة بتتبعت";

    var pre = document.createElement("div");
    pre.style.cssText = "white-space:pre-wrap;word-break:break-word;background:#0e0d0c;border:1px solid rgba(255,255,255,.09);border-radius:12px;padding:12px;font-size:13.5px;line-height:1.9";
    pre.textContent = text || "";

    var p = document.createElement("p");
    p.style.cssText = "margin:12px 0 0;font-size:12.5px;line-height:1.8;color:#c8bfb1";
    p.textContent = note || "دي معاينة الرسالة اللي بتتبعت. في النسخة الحقيقية الرسالة بتوصل لرقم المحل على واتساب مباشرة — الرقم هنا placeholder مش متظبط.";

    var ok = document.createElement("button");
    ok.type = "button";
    ok.style.cssText = "width:100%;margin-top:14px;padding:12px;border-radius:12px;border:1px solid rgba(233,185,94,.45);background:rgba(233,185,94,.14);color:#e9b95e;font:inherit;font-weight:700;cursor:pointer";
    ok.textContent = "تمام";
    ok.addEventListener("click", close);

    box.appendChild(head);
    box.appendChild(tag);
    box.appendChild(pre);
    box.appendChild(p);
    box.appendChild(ok);
    wrap.appendChild(box);
    document.body.appendChild(wrap);
    wrap.addEventListener("click", function (e) { if (e.target === wrap) close(); });
    document.addEventListener("keydown", onKey);
    try { ok.focus({ preventScroll: true }); } catch (e) {}

    function close() {
      document.removeEventListener("keydown", onKey);
      if (wrap.parentNode) wrap.parentNode.removeChild(wrap);
    }
    function onKey(e) { if (e.key === "Escape") close(); }
  }

  function buzz(ms) {
    if (navigator.vibrate) { try { navigator.vibrate(ms || 12); } catch (e) {} }
  }

  function icon(id, cls) {
    return '<svg class="i ' + (cls || "") + '" aria-hidden="true"><use href="#' + id + '"/></svg>';
  }

  /* ---------------------------- vCard ---------------------------- */
  function vEsc(v) {
    return String(v == null ? "" : v)
      .replace(/\\/g, "\\\\")
      .replace(/\r?\n/g, "\\n")
      .replace(/,/g, "\\,")
      .replace(/;/g, "\\;");
  }

  function buildVCard(d) {
    /* في النسخة التجريبية بنحط «(تجريبي)» جنب الاسم عشان أي حد يحفظ الكونتاكت يعرف */
    var demo = d.demo !== false;
    var note = [d.bio, (d.services || []).join(" · "), demo ? "نسخة تجريبية: البيانات والرقم وهميين" : ""].filter(Boolean).join(" | ");
    var lines = [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:" + vEsc(d.lastName) + ";" + vEsc(d.firstName) + ";;;",
      "FN:" + vEsc((d.name || "") + (demo ? " (تجريبي)" : "")),
      d.org ? "ORG:" + vEsc(d.org) : "",
      d.title ? "TITLE:" + vEsc(d.title) : "",
      d.phone ? "TEL;TYPE=CELL,VOICE:" + vEsc(d.phone) : "",
      d.email ? "EMAIL;TYPE=INTERNET:" + vEsc(d.email) : "",
      d.siteUrl ? "URL:" + vEsc(d.siteUrl) : "",
      d.address ? "ADR;TYPE=WORK:;;" + vEsc(d.address) + ";;;;" : "",
      note ? "NOTE:" + vEsc(note) : "",
      "REV:" + new Date().toISOString().replace(/\.\d+Z$/, "Z"),
      "END:VCARD"
    ].filter(Boolean);
    return lines.join("\r\n") + "\r\n";
  }

  function fileName(d) {
    var base = (d.name || "contact").replace(/[\s\u200f\u200e]+/g, "-").replace(/[\\/:*?"<>|]/g, "");
    return (base || "contact") + ".vcf";
  }

  function downloadVCard(d, btn) {
    var text = buildVCard(d);
    var blob = new Blob([text], { type: "text/vcard;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = fileName(d);
    a.rel = "noopener";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);

    buzz(14);
    if (btn) {
      var label = btn.querySelector("span");
      var use = btn.querySelector("svg use");
      var old = label ? label.textContent : "";
      btn.classList.add("done");
      if (use) use.setAttribute("href", "#i-check");
      if (label) label.textContent = "تم الحفظ";
      setTimeout(function () {
        btn.classList.remove("done");
        if (use) use.setAttribute("href", "#i-save");
        if (label) label.textContent = old;
      }, 2400);
    }
    toast(d.demo !== false ? "الكارت اتحمّل (نسخة تجريبية) — افتح الملف وضيفه لجهات اتصالك" : "الكارت اتحمّل — افتح الملف وضيفه لجهات اتصالك");
  }

  /* ---------------------------- مشاركة ---------------------------- */
  function copyText(txt) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(txt).catch(function () { return legacyCopy(txt); });
    }
    return Promise.resolve(legacyCopy(txt));
  }

  function legacyCopy(txt) {
    var ta = document.createElement("textarea");
    ta.value = txt;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch (e) {}
    ta.remove();
  }

  function shareCard(d) {
    var url = location.href;
    var payload = {
      title: d.name,
      text: d.name + (d.title ? " — " + d.title : ""),
      url: url
    };
    buzz(10);
    if (navigator.share) {
      navigator.share(payload).catch(function (err) {
        if (err && err.name === "AbortError") return;
        copyText(url).then(function () { toast("اتنسخ لينك الكارت"); });
      });
      return;
    }
    copyText(url).then(function () { toast("اتنسخ لينك الكارت"); });
  }

  /* ---------------------------- الرسم ---------------------------- */
  function digits(v) { return String(v || "").replace(/[^\d+]/g, ""); }

  function render(d) {
    var name = d.name || "الكارت";

    document.title = "نسخة تجريبية · " + name + " · كارت أعمال";
    var desc = document.querySelector('meta[name="description"]');
    if (desc) desc.setAttribute("content", "نسخة تجريبية — بيانات وهمية. " + [d.title, d.org, d.bio].filter(Boolean).join(" — "));
    var ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute("content", "نسخة تجريبية · " + name + " · كارت أعمال");

    el("name").textContent = name;
    el("title").textContent = d.title || "";
    el("org").textContent = d.org || "";
    el("bio").textContent = d.bio || "";

    /* الصورة أو الحروف الأولى */
    var initials = el("initials");
    initials.textContent = d.initials || "";
    var photo = el("photo");
    if (d.photo) {
      photo.alt = name;
      photo.onerror = function () { photo.hidden = true; };
      photo.onload = function () { photo.hidden = false; initials.style.visibility = "hidden"; };
      photo.src = d.photo;
    }

    /* الخدمات */
    var chips = el("chips");
    (d.services || []).forEach(function (s) {
      var li = document.createElement("li");
      li.textContent = s;
      chips.appendChild(li);
    });
    if (!chips.children.length) chips.hidden = true;

    /* أزرار التواصل */
    var wa = digits(d.whatsapp || d.phone);
    var aWa = el("aWa");
    if (wa) {
      /* نسخة تجريبية: زرار واتساب بيعرض معاينة الرسالة، مش بيفتح واتساب على رقم placeholder */
      aWa.href = "#";
      aWa.addEventListener("click", function (e) {
        e.preventDefault();
        demoPreview(d.whatsappMessage || "أهلاً 👋", "في النسخة الحقيقية الرسالة دي بتوصل لرقم صاحب الكارت على واتساب. النسخة دي تجريبية والرقم placeholder، فمفيش رسالة بتتبعت.");
      });
    } else { aWa.hidden = true; }

    var aCall = el("aCall");
    if (d.phone) {
      /* نسخة تجريبية: مفيش اتصال على رقم placeholder */
      aCall.href = "#";
      aCall.addEventListener("click", function (e) {
        e.preventDefault();
        demoPreview("الاتصال على: " + digits(d.phone),
          "ده رقم تجريبي مش بتاع حد، ومفيش اتصال بيتعمل. الرقم الحقيقي بيتحط في data/card.json → phone، والزرار في النسخة الحقيقية بيفتح الاتصال على طول.",
          "معاينة زرار الاتصال");
      });
    } else { aCall.hidden = true; }

    var aMail = el("aMail");
    if (d.email) {
      /* نسخة تجريبية: مفيش بريد على عنوان example.com */
      aMail.href = "#";
      aMail.addEventListener("click", function (e) {
        e.preventDefault();
        demoPreview("إلى: " + d.email + (d.emailSubject ? "\nالموضوع: " + d.emailSubject : ""),
          "ده بريد تجريبي (example.com)، ومفيش رسالة بتتبعت. البريد الحقيقي بيتحط في data/card.json → email، والزرار في النسخة الحقيقية بيفتح تطبيق البريد برسالة جاهزة.",
          "معاينة زرار البريد");
      });
    } else { aMail.hidden = true; }

    /* السوشيال */
    var social = el("social");
    (d.links || []).forEach(function (l) {
      if (!l || !l.url) return;
      var li = document.createElement("li");
      var a = document.createElement("a");
      a.href = l.url;
      a.target = "_blank";
      a.rel = "noopener";
      a.innerHTML = icon(ICONS[String(l.type || "").toLowerCase()] || "i-link");
      var span = document.createElement("span");
      span.textContent = l.label || l.type || "لينك";
      a.appendChild(span);
      li.appendChild(a);
      social.appendChild(li);
    });
    if (!social.children.length) social.hidden = true;

    /* العنوان والمواعيد */
    var info = el("info");
    if (d.address) {
      var li1 = document.createElement("li");
      var addrHtml = icon("i-pin") + '<span class="v">' + escapeHtml(d.address) + "</span>";
      if (d.mapUrl) {
        li1.innerHTML = '<a href="' + d.mapUrl + '" target="_blank" rel="noopener" style="display:flex;align-items:center;gap:10px;width:100%">' +
          addrHtml + icon("i-link", "chev") + "</a>";
      } else {
        li1.innerHTML = addrHtml;
      }
      info.appendChild(li1);
    }
    if (d.hours) {
      var li2 = document.createElement("li");
      li2.innerHTML = icon("i-clock") + '<span class="v">' + escapeHtml(d.hours) + "</span>";
      info.appendChild(li2);
    }
    if (!info.children.length) info.hidden = true;

    /* الفوتر */
    el("foot").innerHTML = "<b>" + escapeHtml(name) + "</b> · كارت رقمي بيتفتح من غير تطبيق";

    /* حركات الدخول */
    var order = 0;
    Array.prototype.forEach.call(
      document.querySelectorAll(".actions, .cta-row, .social, .info, .chips, .bio, .role, .org"),
      function (node) {
        if (node.hidden) return;
        node.classList.add("rise");
        node.style.setProperty("--i", order++);
      }
    );
    requestAnimationFrame(function () {
      el("card").classList.add("in");
      Array.prototype.forEach.call(document.querySelectorAll(".rise"), function (n) { n.classList.add("in"); });
    });
  }

  function escapeHtml(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* ---------------------------- التشغيل ---------------------------- */
  function fail() {
    var main = el("card");
    if (main) main.hidden = true;
    var p = document.createElement("p");
    p.className = "load-error";
    p.textContent = "الكارت مش راضي يفتح. اتأكد من اتصالك وجرّب تحديث الصفحة.";
    document.querySelector(".wrap").appendChild(p);
  }

  function start() {
    var pending = window.__card || fetch("data/card.json").then(function (r) {
      if (!r.ok) throw new Error("card.json: " + r.status);
      return r.json();
    });

    pending.then(function (d) {
      render(d);
      el("save").addEventListener("click", function () { downloadVCard(d, el("save")); });
      el("share").addEventListener("click", function () { shareCard(d); });
    }).catch(fail);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start);
  } else {
    start();
  }
})();
