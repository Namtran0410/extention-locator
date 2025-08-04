function getBestLocator(el) {
  if (el.dataset && el.dataset.testid) {
    return `getByTestId('${el.dataset.testid}')`;
  }
  if (el.getAttribute('placeholder')) {
    return `getByPlaceholder('${el.getAttribute('placeholder')}')`;
  }
  if (el.innerText && el.innerText.trim().length > 0 && el.innerText.length < 100) {
    return `getByText('${el.innerText.trim()}')`;
  }
  if (el.getAttribute('aria-label')) {
    return `getByAriaLabel('${el.getAttribute('aria-label')}')`;
  }
  if (el.getAttribute('alt')) {
    return `getByAlt('${el.getAttribute('alt')}')`;
  }
  if (el.getAttribute('title')) {
    return `getByTitle('${el.getAttribute('title')}')`;
  }
  if (el.getAttribute('role')) {
    return `getByRole('${el.getAttribute('role')}')`;
  }

  const tag = el.tagName.toLowerCase();
  const all = Array.from(document.querySelectorAll(tag));
  const index = all.indexOf(el);
  return `getByContext().locator('${tag} >> nth=${index}')`;
}

let lastBox = null;
let currentLocator = null;

// ✅ Highlight và hiển thị locator khi hover
document.addEventListener('mouseover', function (e) {
  chrome.storage.sync.get('xpathEnabled', ({ xpathEnabled }) => {
    if (!xpathEnabled) return;

    // ✅ Chỉ highlight khi đang bật
    e.target.style.outline = '2px solid red';

    const locator = getBestLocator(e.target);
    currentLocator = locator;
    console.log('Hover Locator:', locator);

    if (lastBox) lastBox.remove();

    const box = document.createElement('div');
    box.innerText = locator;
    box.style = `
      position: fixed;
      top: 10px;
      left: 10px;
      background: #111;
      color: #0f0;
      padding: 8px;
      z-index: 9999;
      font-size: 12px;
      font-family: monospace;
      border-radius: 4px;
    `;
    document.body.appendChild(box);
    lastBox = box;
  });
}, true);


document.addEventListener('mouseout', function (e) {
  e.target.style.outline = '';
});

// ✅ Copy vào clipboard khi nhấn Ctrl + C (hoặc Cmd + C trên Mac)
document.addEventListener('keydown', function (e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
    if (currentLocator) {
      navigator.clipboard.writeText(currentLocator)
        .then(() => console.log('Copied:', currentLocator))
        .catch(err => console.error('Clipboard error:', err));
    }
  }
});
