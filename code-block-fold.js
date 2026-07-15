(function () {
  "use strict";

  var CONFIG = {
    collapseFromLines: 18
  };

  var STYLE_ID = "cbf-stylesheet";
  var scheduled = false;

  function installStyles() {
    if (document.getElementById(STYLE_ID)) return;
    var link = document.createElement("link");
    link.id = STYLE_ID;
    link.rel = "stylesheet";
    link.href = "./code-block-fold.css";
    document.head.appendChild(link);
  }

  function getWrapper(fence) {
    return fence.querySelector(":scope > .CodeMirror");
  }

  function getCodeMirror(fence) {
    var wrapper = getWrapper(fence);
    return wrapper && wrapper.CodeMirror;
  }

  function lineCount(fence) {
    var code = fence.querySelector(".CodeMirror-code");
    return code ? code.children.length : 0;
  }

  function enableLineNumbers(fence) {
    var cm = getCodeMirror(fence);
    if (!cm || typeof cm.setOption !== "function") return;
    if (!cm.getOption("lineNumbers")) cm.setOption("lineNumbers", true);
  }

  function setCollapsed(fence, collapsed) {
    fence.classList.toggle("cbf-collapsed", collapsed);
    fence.classList.toggle("cbf-expanded", !collapsed);

    var button = fence.querySelector(":scope > .cbf-header .cbf-toggle");
    if (button) {
      var title = collapsed ? "\u5c55\u5f00\u4ee3\u7801\u5757" : "\u6536\u8d77\u4ee3\u7801\u5757";
      button.title = title;
      button.setAttribute("aria-label", title);
      button.setAttribute("aria-expanded", String(!collapsed));
    }

    if (!collapsed) {
      window.requestAnimationFrame(function () {
        var cm = getCodeMirror(fence);
        if (cm && typeof cm.refresh === "function") cm.refresh();
      });
    }
  }

  function createHeader(fence) {
    var header = document.createElement("div");
    header.className = "cbf-header";
    header.setAttribute("data-cbf-ui", "header");
    header.setAttribute("contenteditable", "false");

    var button = document.createElement("button");
    button.type = "button";
    button.className = "cbf-toggle";
    button.innerHTML = '<span class="cbf-caret" aria-hidden="true"></span>';
    button.addEventListener("mousedown", function (event) {
      event.preventDefault();
      event.stopPropagation();
    });
    button.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      setCollapsed(fence, !fence.classList.contains("cbf-collapsed"));
    });

    var label = document.createElement("span");
    label.className = "cbf-title";
    label.textContent = "\u4ee3\u7801\u5757";
    label.addEventListener("mousedown", function (event) {
      event.preventDefault();
      event.stopPropagation();
    });
    label.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      setCollapsed(fence, !fence.classList.contains("cbf-collapsed"));
    });

    header.appendChild(button);
    header.appendChild(label);
    return header;
  }

  function enhance(fence) {
    if (fence.classList.contains("md-fences-advanced")) return;
    if (!getWrapper(fence) || !fence.querySelector(".CodeMirror-code")) return;

    enableLineNumbers(fence);
    if (fence.classList.contains("cbf-managed")) return;

    fence.querySelectorAll(":scope > [data-cbf-ui]").forEach(function (element) {
      element.remove();
    });
    fence.classList.remove("cbf-limited", "cbf-dragging");
    fence.style.removeProperty("--cbf-height");
    fence.classList.add("cbf-managed");
    fence.insertBefore(createHeader(fence), fence.firstChild);
    setCollapsed(fence, lineCount(fence) >= CONFIG.collapseFromLines);
  }

  function scan() {
    scheduled = false;
    var write = document.getElementById("write");
    if (!write) return;
    write.querySelectorAll("pre.md-fences").forEach(enhance);
  }

  function scheduleScan() {
    if (scheduled) return;
    scheduled = true;
    window.requestAnimationFrame(scan);
  }

  function observeEditor(write) {
    new MutationObserver(scheduleScan).observe(write, {
      childList: true,
      subtree: true,
      characterData: true
    });
    scheduleScan();
    window.setTimeout(scheduleScan, 500);
    window.setTimeout(scheduleScan, 1500);
  }

  function start() {
    installStyles();
    var write = document.getElementById("write");
    if (write) {
      observeEditor(write);
      return;
    }

    new MutationObserver(function (_, observer) {
      var editor = document.getElementById("write");
      if (!editor) return;
      observer.disconnect();
      observeEditor(editor);
    }).observe(document.documentElement, { childList: true, subtree: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
