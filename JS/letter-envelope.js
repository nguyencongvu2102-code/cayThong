(() => {
  const dialog = document.getElementById('letter-dialog');
  const envelope = dialog.querySelector('.sealed-envelope');
  const message = dialog.querySelector('.letter-message');
  const draftKey = 'christmas-letter-draft-ngoc-y-v2';
  try {
    const savedDraft = localStorage.getItem(draftKey);
    if (savedDraft !== null && savedDraft.trim()) message.value = savedDraft;
  } catch { /* Writing still works when browser storage is unavailable. */ }
  message.addEventListener('input', () => {
    try {
      localStorage.setItem(draftKey, message.value);
    } catch { /* Keep the current text even if the draft cannot be saved. */ }
  });
  envelope.addEventListener('click', () => {
    dialog.classList.add('letter-open');
    dialog.querySelector('.letter-close').focus();
  });
  // Reset for every gift, including when closed and reopened immediately.
  new MutationObserver(records => {
    if (records.some(record => record.attributeName === 'open')) {
      dialog.classList.remove('letter-open');
      if (dialog.open) envelope.focus({ preventScroll: true });
    }
  }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
})();
