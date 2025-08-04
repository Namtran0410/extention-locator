document.addEventListener('DOMContentLoaded', () => {
  const toggle = document.getElementById('toggle');

  chrome.storage.sync.get('xpathEnabled', ({ xpathEnabled }) => {
    toggle.checked = !!xpathEnabled;
  });

  toggle.addEventListener('change', () => {
    chrome.storage.sync.set({ xpathEnabled: toggle.checked });
  });
});
