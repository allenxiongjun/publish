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

  document.addEventListener("click", (event) => {
    const button = event.target.closest(".video-facade[data-video-src]");
    if (!button) return;
    event.preventDefault();
    event.stopPropagation();
    const slot = button.closest(".video-slot");
    if (!slot || slot.dataset.activated) return;
    slot.dataset.activated = "1";
    const src = button.dataset.videoSrc || "";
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
      const subject = encodeURIComponent("工作室项目沟通 · " + name);
      const body = encodeURIComponent(message + "\n\n回复邮箱：" + reply);
      location.href = "mailto:" + email + "?subject=" + subject + "&body=" + body;
    });
  }
})();
