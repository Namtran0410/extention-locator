function getBestLocator(el) {
  if (!el) return null;

  let base = '';
  const frame = el.ownerDocument?.defaultView?.frameElement;
  if (frame) {
    const src = frame.getAttribute('src') || '[inline iframe]';
    base = `[${src}] >> `;
  }

  if (el.dataset && el.dataset.testid) {
    return base + `getByTestId('${el.dataset.testid}')`;
  }
  if (el.getAttribute('placeholder')) {
    return base + `getByPlaceholder('${el.getAttribute('placeholder')}')`;
  }
  if (el.innerText && el.innerText.trim().length > 0 && el.innerText.length < 100) {
    return base + `getByText('${el.innerText.trim()}')`;
  }
  if (el.getAttribute('aria-label')) {
    return base + `getByAriaLabel('${el.getAttribute('aria-label')}')`;
  }
  if (el.getAttribute('alt')) {
    return base + `getByAlt('${el.getAttribute('alt')}')`;
  }
  if (el.getAttribute('title')) {
    return base + `getByTitle('${el.getAttribute('title')}')`;
  }
  if (el.getAttribute('role')) {
    return base + `getByRole('${el.getAttribute('role')}')`;
  }

  const tag = el.tagName.toLowerCase();
  const all = Array.from(el.ownerDocument.querySelectorAll(tag));
  const index = all.indexOf(el);
  return base + `getByContext().locator('${tag} >> nth=${index}')`;
}

let lastBox = null;
let currentLocator = null;

function handleMouseOver(e) {
  chrome.storage.sync.get('xpathEnabled', ({ xpathEnabled }) => {
    if (!xpathEnabled) return;

    const el = e.target;
    el.style.outline = '2px solid red';

    const locator = getBestLocator(el);
    currentLocator = locator;
    console.log('Hover Locator:', locator);

    if (lastBox) lastBox.remove();

    const box = el.ownerDocument.createElement('div');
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
    el.ownerDocument.body.appendChild(box);
    lastBox = box;

    setTimeout(() => {
      if (lastBox === box) {
        lastBox.remove();
        lastBox = null;
      }
    }, 3000);
  });
}

function handleMouseOut(e) {
  chrome.storage.sync.get('xpathEnabled', ({ xpathEnabled }) => {
    if (!xpathEnabled) return;
    e.target.style.outline = '';
  });
}

function handleKeydown(e) {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
    if (currentLocator) {
      navigator.clipboard.writeText(currentLocator)
        .then(() => console.log('Copied:', currentLocator))
        .catch(err => console.error('Clipboard error:', err));
    }
  }
}

function attachListenersTo(doc) {
  doc.addEventListener('mouseover', handleMouseOver, true);
  doc.addEventListener('mouseout', handleMouseOut, true);
  doc.addEventListener('keydown', handleKeydown, true);
}

function setupAllFrames() {
  // Gắn cho trang chính
  attachListenersTo(document);

  // Gắn cho tất cả iframe same-origin
  const iframes = document.querySelectorAll('iframe');
  for (const iframe of iframes) {
    try {
      const iframeDoc = iframe.contentDocument || iframe.contentWindow.document;
      attachListenersTo(iframeDoc);
    } catch (err) {
      console.warn('⚠️ Không thể truy cập iframe khác origin:', iframe.src);
    }
  }
}

// Đợi toàn bộ DOM + iframe load xong
window.addEventListener('load', () => {
  setTimeout(setupAllFrames, 300); // delay nhẹ để đảm bảo iframe ready
});
