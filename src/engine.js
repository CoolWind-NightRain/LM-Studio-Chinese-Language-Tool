/*!
 * LM Studio 简体中文补充词表 + 运行时翻译引擎
 * 由 tool/build.mjs 从 tool/dict/*.json 生成，请勿手工编辑本文件。
 */
(function () {
  'use strict';
  if (window.__LMS_ZH_CN__) return;
  window.__LMS_ZH_CN__ = { version: '__VERSION__', entries: 0, translated: 0 };

  var DICT = __DICT__;
  var POLISH = __POLISH__;
  var PATTERNS = __PATTERNS__;
  window.__LMS_ZH_CN__.entries = Object.keys(DICT).length + PATTERNS.length;

  var SKIP_SELECTOR = [
    'pre', 'code', 'kbd', 'samp', 'textarea', 'script', 'style', 'svg', 'canvas',
    '[contenteditable="true"]', '[contenteditable=""]',
    '.monaco-editor', '.cm-editor', '.CodeMirror',
    '[data-zh-skip]'
  ].join(',');

  var hasOwn = Object.prototype.hasOwnProperty;
  var patCache = null;

  function compilePatterns() {
    if (patCache) return patCache;
    patCache = [];
    for (var i = 0; i < PATTERNS.length; i++) {
      var p = PATTERNS[i];
      try {
        patCache.push([new RegExp(p[0], p[1] || ''), p[2]]);
      } catch (e) { /* ignore broken pattern */ }
    }
    return patCache;
  }

  function lookup(s) {
    if (hasOwn.call(DICT, s)) return DICT[s];
    if (hasOwn.call(POLISH, s)) return POLISH[s];
    if (s.length > 120) return null;
    var ps = compilePatterns();
    for (var i = 0; i < ps.length; i++) {
      if (ps[i][0].test(s)) {
        ps[i][0].lastIndex = 0;
        return s.replace(ps[i][0], ps[i][1]);
      }
    }
    return null;
  }

  var TRIM = /^([\s\u00a0]*)([\s\S]*?)([\s\u00a0]*)$/;
  // 有些不换行/零宽字符会让精确匹配失效（例如 "Release\u00a0notes"）
  var INVIS = /[\u00a0\u2000-\u200f\u2028\u2029\u202f\u205f\u3000\ufeff]/g;

  function normalizeKey(s) {
    return s.replace(INVIS, ' ').replace(/[ \t]{2,}/g, ' ');
  }

  function translateString(raw) {
    if (!raw || raw.length > 400) return null;
    if (!/[A-Za-z]/.test(raw)) return null;
    var m = TRIM.exec(raw);
    var core = m[2];
    if (!core) return null;
    var out = lookup(core);
    if (out == null) {
      var alt = normalizeKey(core);
      if (alt !== core) out = lookup(alt);
    }
    if (out == null || out === core) return null;
    return m[1] + out + m[3];
  }

  function isSkipped(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    if (!el || el.nodeType !== 1) return false;
    try {
      if (el.closest && el.closest(SKIP_SELECTOR)) return true;
      if (el.closest && el.closest('[data-zh-skip]')) return true;
    } catch (e) { /* ignore */ }
    return false;
  }

  var pending = [];
  var scheduled = false;

  function flush() {
    scheduled = false;
    var list = pending;
    pending = [];
    for (var i = 0; i < list.length; i++) {
      try { translateNode(list[i]); } catch (e) { /* ignore */ }
      try {
        if (list[i] && list[i].nodeType === 1) scheduleLeafSweep(list[i]);
      } catch (e) { /* ignore */ }
    }
  }

  // 叶子元素补偿扫描：合并多次 DOM 变更，最多每 120ms 扫一次，避免频繁遍历大子树。
  var leafRoots = [];
  var leafTimer = 0;
  function scheduleLeafSweep(root) {
    if (!root || (root.nodeType !== 1 && root.nodeType !== 9)) return;
    leafRoots.push(root);
    if (leafRoots.length > 8) leafRoots = [document.body || document.documentElement];
    if (leafTimer) return;
    leafTimer = setTimeout(function () {
      leafTimer = 0;
      var roots = leafRoots;
      leafRoots = [];
      for (var i = 0; i < roots.length; i++) {
        try { translateLeaves(roots[i]); } catch (e) { /* ignore */ }
      }
    }, 120);
  }

  function schedule(node) {
    pending.push(node);
    if (pending.length > 400) { flush(); return; }
    if (!scheduled) {
      scheduled = true;
      if (typeof queueMicrotask === 'function') queueMicrotask(flush);
      else Promise.resolve().then(flush);
    }
  }

  var ATTRS = ['placeholder', 'data-placeholder', 'title', 'aria-label', 'alt'];

  function translateAttr(el, name) {
    if (!el.getAttribute) return;
    var v = el.getAttribute(name);
    if (!v) return;
    var out = translateString(v);
    if (out != null) {
      el.setAttribute(name, out);
      window.__LMS_ZH_CN__.translated++;
    }
  }

  function translateAttrsIn(root) {
    if (!root.querySelectorAll) return;
    for (var a = 0; a < ATTRS.length; a++) {
      var sel = '[' + ATTRS[a] + ']';
      var el = root.matches && root.matches(sel) ? root : null;
      if (el) translateAttr(el, ATTRS[a]);
      var list = root.querySelectorAll(sel);
      for (var i = 0; i < list.length; i++) translateAttr(list[i], ATTRS[a]);
    }
  }

  var TEXT_LIMIT = 500;

  // 元素级兜底：有些文案被 React 拆成多个相邻文本节点（如 "2 GPUs" + " detected" + " with CUDA"），
  // 文本节点逐个匹配会全部落空。这里对「没有元素子节点」的叶子元素按整段 textContent 再匹配一次。
  function translateLeafElement(el) {
    if (!el || el.nodeType !== 1) return;
    if (el.childElementCount !== 0) return;
    if (isSkipped(el)) return;
    var txt = el.textContent;
    if (!txt || txt.length > 200) return;
    var out = translateString(txt);
    if (out != null && out !== txt) {
      el.textContent = out;
      window.__LMS_ZH_CN__.translated++;
    }
  }

  function translateLeaves(root) {
    if (!root || root.nodeType !== 1) return;
    try {
      if (root.childElementCount === 0) translateLeafElement(root);
      var all = root.querySelectorAll('p,span,div,label,li,td,th,dd,dt,h1,h2,h3,h4,h5,h6,a,em,strong,small');
      for (var i = 0; i < all.length && i < 6000; i++) translateLeafElement(all[i]);
    } catch (e) { /* ignore */ }
  }

  function translateNode(node) {
    if (!node) return;
    if (node.nodeType === 3) {
      var v = node.nodeValue;
      if (!v || v.length > TEXT_LIMIT) return;
      if (isSkipped(node)) return;
      var out = translateString(v);
      if (out != null && out !== v) {
        node.nodeValue = out;
        window.__LMS_ZH_CN__.translated++;
      }
      return;
    }
    if (node.nodeType !== 1) return;
    if (isSkipped(node)) return;
    translateAttrsIn(node);
    var walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        return isSkipped(n) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    }, false);
    var n, guard = 0;
    while ((n = walker.nextNode()) && guard < 4000) {
      guard++;
      var s = n.nodeValue;
      if (!s || s.length > TEXT_LIMIT) continue;
      var t = translateString(s);
      if (t != null && t !== s) {
        n.nodeValue = t;
        window.__LMS_ZH_CN__.translated++;
      }
    }
  }

  // 窗口标题（<title> 位于 head，主遍历不覆盖）
  function translateDocTitle() {
    var t = document.title;
    if (!t || t.length > 200) return;
    var out = translateString(t);
    if (out != null && out !== t) document.title = out;
  }

  var started = false;

  function start() {
    if (started) return;
    if (!document.documentElement) return;
    started = true;
    translateNode(document.body || document.documentElement);
    translateLeaves(document.body || document.documentElement);
    translateDocTitle();
    var titleEl = document.querySelector('title');
    if (titleEl) {
      new MutationObserver(translateDocTitle).observe(titleEl, { childList: true, characterData: true, subtree: true });
    }

    var mo = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var r = records[i];
        if (r.type === 'characterData') {
          schedule(r.target);
        } else if (r.type === 'childList') {
          for (var j = 0; j < r.addedNodes.length; j++) {
            var node = r.addedNodes[j];
            if (node.nodeType === 1 || node.nodeType === 3) schedule(node);
          }
        } else if (r.type === 'attributes' && r.attributeName) {
          var el = r.target;
          if (el && el.getAttribute) translateAttr(el, r.attributeName);
        }
      }
    });
    mo.observe(document.documentElement, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ATTRS
    });

    // 兜底：某些面板在 Web Worker / 定时器里延迟渲染；叶子元素补偿需要长期低频率扫描
    var fastRounds = 0;
    var timer = setInterval(function () {
      if (document.visibilityState === 'hidden') return;
      fastRounds++;
      try { translateNode(document.body || document.documentElement); } catch (e) { }
      try { translateLeaves(document.body || document.documentElement); } catch (e) { }
      translateDocTitle();
      if (fastRounds <= 20) return;
      clearInterval(timer);
      // 之后改为每 2 秒一次的轻量补偿扫描（只做叶子元素 + 标题）
      setInterval(function () {
        if (document.visibilityState === 'hidden') return;
        try { translateLeaves(document.body || document.documentElement); } catch (e) { }
        translateDocTitle();
      }, 2000);
    }, 1000);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start, { once: true });
  } else {
    start();
  }
})();
