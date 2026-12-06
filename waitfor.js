// content.js
function waitFor(getEl, timeout = 5000) {
  return new Promise((resolve, reject) => {
    const found = getEl();
    if (found) return resolve(found);
    const mo = new MutationObserver(() => {
      const el = getEl();
      if (el) { mo.disconnect(); clearTimeout(t); resolve(el); }
    });
    mo.observe(document.documentElement, {
      childList: true, subtree: true, attributes: true
    });
    const t = setTimeout(() => { mo.disconnect(); reject(new Error('timeout')); }, timeout);
  });
}

// 按实际页面改选择器
const findDialog = () =>
  [...document.querySelectorAll('dialog[open], [role="dialog"], .modal.show, .ui-dialog')]
    .find(el => el.offsetParent !== null || el.tagName === 'DIALOG');

document.addEventListener('click', async (e) => {
  const a = e.target.closest('a');
  if (!a) return;                       // 不要 preventDefault，让页面正常处理
  try {
    const dlg = await waitFor(findDialog);
    const data = {};
    dlg.querySelectorAll('input, select, textarea').forEach(el => {
      const key = el.name || el.id;
      if (!key) return;
      data[key] = (el.type === 'checkbox' || el.type === 'radio') ? el.checked : el.value;
    });
    console.log('dialog 的值:', data);
  } catch {}
}, true);