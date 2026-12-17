const editor = ace.edit("editor");
editor.session.setMode("ace/mode/json");
editor.setOptions({ useWorker: false, tabSize: 2 }); // 关掉内置检查

// 去掉注释和尾逗号。用空格替换，保持字符位置不变，报错位置才能对上
function stripJsonc(text) {
  let out = "", i = 0, inStr = false;
  while (i < text.length) {
    const c = text[i], n = text[i + 1];
    if (inStr) {
      out += c;
      if (c === "\\") { out += n ?? ""; i += 2; continue; }
      if (c === '"') inStr = false;
      i++;
    } else if (c === '"') {
      inStr = true; out += c; i++;
    } else if (c === "/" && n === "/") {
      while (i < text.length && text[i] !== "\n") { out += " "; i++; }
    } else if (c === "/" && n === "*") {
      while (i < text.length && !(text[i] === "*" && text[i + 1] === "/")) {
        out += text[i] === "\n" ? "\n" : " "; i++;
      }
      if (i < text.length) { out += "  "; i += 2; }
    } else {
      out += c; i++;
    }
  }
  return out.replace(/,(\s*[}\]])/g, (_, g) => " " + g); // 尾逗号
}

function lint() {
  const s = editor.session;
  try {
    JSON.parse(stripJsonc(s.getValue()));
    s.setAnnotations([]);
  } catch (e) {
    const m = /position (\d+)/.exec(e.message);
    const p = m ? s.doc.indexToPosition(+m[1]) : { row: 0, column: 0 };
    s.setAnnotations([{ row: p.row, column: p.column, text: e.message, type: "error" }]);
  }
}
editor.session.on("change", lint);
lint();