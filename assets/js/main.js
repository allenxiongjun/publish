(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const root = document.documentElement;
  root.dataset.theme = "light";

  const toast = $(".toast");
  let toastTimer = 0;
  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("show");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove("show"), 2800);
  };

  const drawer = $(".drawer");
  const burger = $(".burger");
  const setMenu = (open) => {
    if (!drawer || !burger) return;
    drawer.classList.toggle("open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
    document.body.style.overflow = open ? "hidden" : "";
  };
  burger?.addEventListener("click", () => setMenu(!drawer.classList.contains("open")));
  drawer?.addEventListener("click", (event) => {
    if (event.target.closest("a")) setMenu(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
  });

  const currentFile = location.pathname.split("/").pop() || "index.html";
  $$(".nav-links a, .drawer a").forEach((link) => {
    if (link.getAttribute("href") === currentFile) link.classList.add("active");
  });

  const toTop = $(".to-top");
  toTop?.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
  const updateTopButton = () => toTop?.classList.toggle("show", window.scrollY > 620);
  window.addEventListener("scroll", updateTopButton, { passive: true });
  updateTopButton();

  const filterButtons = $$(".filters [data-filter]");
  const workCards = $$(".work");
  const updateFilters = () => {
    const categories = new Set();
    workCards.forEach((card) => {
      (card.dataset.cats || card.dataset.cat || "").split(/\s+/).filter(Boolean).forEach((cat) => categories.add(cat));
    });
    filterButtons.forEach((button) => {
      if (button.dataset.filter !== "all") button.hidden = !categories.has(button.dataset.filter);
    });
  };
  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const category = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.toggle("on", item === button));
      workCards.forEach((card) => {
        const cats = (card.dataset.cats || card.dataset.cat || "").split(/\s+/).filter(Boolean);
        card.hidden = category !== "all" && !cats.includes(category);
      });
    });
  });
  updateFilters();

  document.addEventListener("click", (event) => {
    const body = event.target.closest(".work[data-href] .work-body");
    if (body) {
      const href = body.closest(".work")?.getAttribute("data-href");
      if (href) location.href = href;
    }
  });

  let mobilePlaying = null;
  function biliWatchURL(source) {
    try {
      const u = new URL(source, location.href);
      if (u.hostname !== "player.bilibili.com") return "";
      const bv = u.searchParams.get("bvid"), aid = u.searchParams.get("aid");
      const id = bv && /^BV[A-Za-z0-9]+$/.test(bv) ? bv : aid && /^[0-9]+$/.test(aid) ? "av" + aid : "";
      if (!id) return "";
      const page=u.searchParams.get("p");
      return "https://www.bilibili.com/video/" + id + (page && /^[0-9]+$/.test(page) && page!=="1" ? "?p="+page : "");
    } catch { return ""; }
  }
  function mobileBiliPlayer(button, slot, source, watch) {
    if (mobilePlaying) mobilePlaying();
    const u = new URL(source, location.href);
    u.protocol="https:"; u.searchParams.set("autoplay","1"); u.searchParams.set("t","0");
    const frame=document.createElement("iframe");
    frame.title=button.getAttribute("aria-label")||"作品视频";
    frame.allow="autoplay; fullscreen; picture-in-picture";
    frame.allowFullscreen=true; frame.referrerPolicy="strict-origin-when-cross-origin";
    frame.style.cssText="position:absolute;inset:0;width:100%;height:100%;border:0;visibility:hidden;z-index:3";
    const status=document.createElement("div");status.setAttribute("role","status");status.textContent="正在加载视频…";
    status.style.cssText="position:absolute;left:8px;bottom:8px;right:8px;padding:6px 9px;border-radius:6px;background:#171629e8;color:#fff;font-size:12px;z-index:5;pointer-events:none";
    const fallback=document.createElement("a");fallback.href=watch;fallback.target="_self";fallback.rel="noopener";fallback.textContent="B 站播放 ↗";
    fallback.style.cssText="position:absolute;right:8px;top:8px;min-height:38px;display:inline-flex;align-items:center;padding:5px 9px;border-radius:7px;background:#171629e8;border:1px solid #ffffff80;color:#fff;font-size:12px;z-index:6;text-decoration:none";
    fallback.addEventListener("click",e=>e.stopPropagation());
    const old=button.getAttribute("style");button.disabled=true;button.style.pointerEvents="none";
    let timer=setTimeout(()=>{status.textContent="加载较慢，可点右上角 B 站播放。"},7000);
    frame.addEventListener("load",()=>{clearTimeout(timer);frame.style.visibility="visible";status.hidden=true});
    frame.addEventListener("error",()=>{clearTimeout(timer);frame.style.visibility="hidden";status.hidden=false;status.textContent="内嵌播放失败，请点右上角 B 站播放。"});
    mobilePlaying=()=>{clearTimeout(timer);frame.remove();status.remove();fallback.remove();button.disabled=false;if(old===null)button.removeAttribute("style");else button.setAttribute("style",old);delete slot.dataset.activated;mobilePlaying=null};
    slot.append(frame,status,fallback);frame.src=u.href;
  }
  document.addEventListener("click", (event) => {
    const button = event.target.closest(".video-facade[data-video-src]");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const slot = button.closest(".video-slot");
    if (!slot || slot.dataset.activated) return;
    slot.dataset.activated = "1";
    const src = button.dataset.videoSrc || "";
    const watch=biliWatchURL(src);
    if (watch && matchMedia("(max-width: 768px), (pointer: coarse)").matches) { mobileBiliPlayer(button,slot,src,watch); return; }
    if (/douyin\.com|channels\.weixin\.qq\.com|weixin\.qq\.com|wxv/i.test(src)) {
      const link = document.createElement("a");
      link.className = "ext-watch";
      link.href = src;
      link.target = "_blank";
      link.rel = "noopener";
      link.textContent = "前往平台观看";
      button.remove();
      slot.appendChild(link);
      return;
    }
    if (/\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(src)) {
      const video = document.createElement("video");
      video.src = src;
      video.controls = true;
      video.autoplay = true;
      video.playsInline = true;
      button.remove();
      slot.appendChild(video);
      return;
    }
    const iframe = document.createElement("iframe");
    iframe.src = src + (src.includes("?") ? "&" : "?") + "autoplay=1&high_quality=1&danmaku=0";
    iframe.title = button.getAttribute("aria-label") || "项目视频";
    iframe.allow = "fullscreen; autoplay; encrypted-media; picture-in-picture";
    iframe.allowFullscreen = true;
    button.remove();
    slot.appendChild(iframe);
  });

  const modal = $("#qr-modal");
  if (modal) {
    const image = $(".qr-img img", modal);
    const qrUrl = window.SITE_CONTENT?.contact?.wechatQr;
    if (image && qrUrl) image.src = qrUrl;
    const setModal = (open) => {
      modal.classList.toggle("open", open);
      modal.setAttribute("aria-hidden", String(!open));
      document.body.style.overflow = open ? "hidden" : "";
    };
    $("#wechat-btn")?.addEventListener("click", () => setModal(true));
    $$("[data-qr-close]", modal).forEach((control) => control.addEventListener("click", () => setModal(false)));
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("open")) setModal(false);
    });
  }

  const form = $("#contact-form");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const email = window.SITE_CONTENT?.contact?.email;
      if (!email) {
        showToast("联系邮箱尚未配置");
        return;
      }
      const data = new FormData(form);
      const name = String(data.get("name") || "").trim();
      const reply = String(data.get("email") || "").trim();
      const message = String(data.get("message") || "").trim();
      const subject = encodeURIComponent("项目沟通 · " + name);
      const body = encodeURIComponent(message + "\n\n回复邮箱：" + reply);
      location.href = "mailto:" + email + "?subject=" + subject + "&body=" + body;
    });
  }
})();
