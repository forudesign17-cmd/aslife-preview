// 連絡先はここだけで管理する。空の間は「準備中」になる。
// tel は電話番号、line は公式LINEのURL、mail はメールアドレス。
const CONTACT = {
  tel: "",
  line: "",
  mail: "",
};

const LINKS = {
  tel: { href: (v) => "tel:" + v.replace(/[^\d+]/g, ""), event: "click_phone" },
  line: { href: (v) => v, event: "click_sns" },
  mail: { href: (v) => "mailto:" + v, event: "click_email" },
};

document.querySelectorAll("[data-contact]").forEach((link) => {
  const kind = link.dataset.contact;
  const value = CONTACT[kind];
  if (!value) {
    link.setAttribute("aria-disabled", "true");
    link.insertAdjacentHTML("beforeend", " <small>準備中</small>");
    return;
  }
  link.href = LINKS[kind].href(value);
  // GA4 を入れたあとに計測される
  link.addEventListener("click", () => window.gtag?.("event", LINKS[kind].event));
});

// ここから動き。OSで「視差効果を減らす」を選んでいる人には動かさない。
const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// スクロールして画面に入ったら現れる。JavaScriptが動かないときは最初から表示される。
if (!calm && "IntersectionObserver" in window) {
  const watcher = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e) => {
      e.target.classList.add("in");
      watcher.unobserve(e.target);
    });
  }, { rootMargin: "0px 0px -10% 0px" });

  document
    .querySelectorAll(".title, .numbered li, .icons li, .badge, .news li, .blog li, .steps li, .job, .people li, .grid li")
    .forEach((el) => {
      // 同じ並びの中では少しずつ遅らせる
      el.style.setProperty("--wait", `${([...el.parentElement.children].indexOf(el) % 7) * 90}ms`);
      el.classList.add("reveal");
      watcher.observe(el);
    });
}

// 施工事例は少しずつ自動で送る。触っている間と「止める」を押したあとは動かない。
const slider = document.querySelector(".slider");
if (slider && !calm) {
  let stopped = false;
  let held = false;
  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "slide-toggle";
  toggle.textContent = "自動送りを止める";
  toggle.addEventListener("click", () => {
    stopped = !stopped;
    toggle.textContent = stopped ? "自動送りを再開" : "自動送りを止める";
  });
  slider.after(toggle);

  ["pointerenter", "focusin", "touchstart"].forEach((n) => slider.addEventListener(n, () => (held = true), { passive: true }));
  ["pointerleave", "focusout", "touchend"].forEach((n) => slider.addEventListener(n, () => (held = false), { passive: true }));

  setInterval(() => {
    if (stopped || held || document.hidden) return;
    const box = slider.getBoundingClientRect();
    if (box.bottom < 0 || box.top > window.innerHeight) return;
    const step = slider.firstElementChild.getBoundingClientRect().width + 24;
    const atEnd = slider.scrollLeft + slider.clientWidth >= slider.scrollWidth - 4;
    slider.scrollTo({ left: atEnd ? 0 : slider.scrollLeft + step, behavior: "smooth" });
  }, 3200);
}
