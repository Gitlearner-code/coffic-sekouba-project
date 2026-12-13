(function () {
  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector("#site-nav");
  var progress = document.querySelector(".progress");
  var mobileBar = document.querySelector(".mobile-cta");
  var status = document.querySelector("#share-status");

  function campaignMessage() {
    var base =
      "Je soutiens Sékouba Condé pour la présidence du COFFIC. Ensemble, innovons et marquons notre génération : une fin de cycle où chaque classe a une voix, et où l’argent est géré au grand jour.";
    var shareable = location.protocol === "http:" || location.protocol === "https:";
    if (!shareable) return base;
    var url = location.href.split("#")[0];
    return base + " Découvre son projet : " + url;
  }

  function setStatus(text) {
    if (!status) return;
    status.textContent = text;
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () {
        return true;
      }).catch(function () {
        return fallbackCopy(text);
      });
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    var area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.top = "0";
    area.style.left = "-9999px";
    document.body.appendChild(area);
    area.select();
    var ok = false;
    try {
      ok = document.execCommand("copy");
    } catch (err) {
      ok = false;
    }
    area.remove();
    return ok;
  }

  function openWhatsApp() {
    var url = "https://wa.me/?text=" + encodeURIComponent(campaignMessage());
    var popup = window.open(url, "_blank", "noopener,noreferrer");
    if (!popup) location.href = url;
    setStatus("WhatsApp s’ouvre avec un message prêt à envoyer à votre classe.");
  }

  document.querySelectorAll("[data-share]").forEach(function (button) {
    button.addEventListener("click", function () {
      var kind = button.getAttribute("data-share");
      if (kind === "whatsapp") {
        openWhatsApp();
        return;
      }
      var original = button.textContent;
      copyText(campaignMessage()).then(function (ok) {
        if (!ok) {
          setStatus(campaignMessage());
          return;
        }
        button.textContent = "Message copié";
        setStatus("Message copié. Collez-le dans le groupe de votre classe.");
        window.setTimeout(function () {
          button.textContent = original;
        }, 2200);
      });
    });
  });

  function closeNav() {
    document.body.classList.remove("nav-open");
    if (!toggle) return;
    toggle.setAttribute("aria-expanded", "false");
    toggle.setAttribute("aria-label", "Ouvrir le menu");
  }

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = document.body.classList.toggle("nav-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Fermer le menu" : "Ouvrir le menu");
      if (open) {
        var first = nav.querySelector("a");
        if (first) first.focus();
      }
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  var links = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
  var sections = links
    .map(function (link) {
      var href = link.getAttribute("href") || "";
      if (href.charAt(0) !== "#") return null;
      return document.querySelector(href);
    })
    .filter(Boolean);

  function onScroll() {
    if (header) header.classList.toggle("is-stuck", window.scrollY > 8);
    if (progress) {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var ratio = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      progress.style.transform = "scaleX(" + ratio + ")";
    }
    if (!sections.length) return;
    var marker = window.scrollY + 160;
    var current = null;
    sections.forEach(function (section) {
      if (section.offsetTop <= marker) current = section;
    });
    links.forEach(function (link) {
      var href = link.getAttribute("href") || "";
      if (href.charAt(0) !== "#") return;
      var on = current && href === "#" + current.id;
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  if ("IntersectionObserver" in window) {
    var reveal = document.querySelectorAll(".reveal");
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.16, rootMargin: "0px 0px -8% 0px" }
    );
    reveal.forEach(function (el) {
      observer.observe(el);
    });

    var partager = document.querySelector("#partager");
    if (mobileBar && partager) {
      var barObserver = new IntersectionObserver(
        function (entries) {
          mobileBar.classList.toggle("is-hidden", entries[0].isIntersecting);
        },
        { threshold: 0.35 }
      );
      barObserver.observe(partager);
    }
  } else {
    document.querySelectorAll(".reveal").forEach(function (el) {
      el.classList.add("is-in");
    });
  }

  var faceDialog = document.querySelector("#face-dialog");
  if (faceDialog) {
    var faceImg = faceDialog.querySelector("img");
    var faceButtons = Array.prototype.slice.call(document.querySelectorAll(".face"));
    var faceIndex = 0;

    function showFace(index) {
      if (!faceButtons.length) return;
      faceIndex = (index + faceButtons.length) % faceButtons.length;
      var source = faceButtons[faceIndex].querySelector("img");
      if (!source) return;
      faceImg.src = source.currentSrc || source.src;
      faceImg.alt = source.alt || "";
      if (!faceDialog.open && typeof faceDialog.showModal === "function") faceDialog.showModal();
      faceDialog.focus();
    }

    faceButtons.forEach(function (button, index) {
      button.addEventListener("click", function () {
        showFace(index);
      });
    });
    faceDialog.querySelector("[data-face-close]").addEventListener("click", function () {
      faceDialog.close();
    });
    faceDialog.addEventListener("click", function (event) {
      if (event.target === faceDialog) faceDialog.close();
    });
    document.addEventListener("keydown", function (event) {
      if (!faceDialog.open) return;
      var next = event.key === "ArrowRight" || event.key === "PageDown" || event.key === "MediaTrackNext";
      var back = event.key === "Enter" || event.key === "ArrowLeft" || event.key === "PageUp" || event.key === "Backspace";
      if (!next && !back) return;
      event.preventDefault();
      showFace(faceIndex + (next ? 1 : -1));
    }, true);
  }
})();
