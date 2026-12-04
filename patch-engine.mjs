import fs from "node:fs";
const p = "src/engine.js";
let src = fs.readFileSync(p, "utf8");

const fn = `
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

  function translateNode(node) {`;

src = src.replace('\n  function translateNode(node) {', fn);

src = src.replace(
  '    translateNode(document.body || document.documentElement);\n    translateDocTitle();\n    var titleEl',
  '    translateNode(document.body || document.documentElement);\n    translateLeaves(document.body || document.documentElement);\n    translateDocTitle();\n    var titleEl'
);

src = src.replace(
  "      try { translateNode(document.body || document.documentElement); } catch (e) { }",
  "      try { translateNode(document.body || document.documentElement); } catch (e) { }\n      try { translateLeaves(document.body || document.documentElement); } catch (e) { }"
);

fs.writeFileSync(p, src, "utf8");
console.log("leaf pass inserted:", src.includes("translateLeaves"));
