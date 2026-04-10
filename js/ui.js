let toastTimer = null;

export function showToast(message, type = 'info') {
  let el = document.getElementById('__toast');
  if (!el) {
    el = document.createElement('div');
    el.id = '__toast';
    el.className = 'toast';
    document.body.appendChild(el);
  }
  el.textContent = message;
  el.className = `toast toast-${type} show`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 3500);
}

export function showModal({ title, message, onConfirm, onCancel, confirmText = '확인', cancelText = '취소', danger = false }) {
  let overlay = document.getElementById('__modal');
  if (!overlay) {
    overlay = document.createElement('div');
    overlay.id = '__modal';
    overlay.className = 'modal-overlay';
    overlay.innerHTML = `
      <div class="modal">
        <h3 class="modal-title"></h3>
        <p class="modal-message"></p>
        <div class="modal-actions">
          <button class="btn btn-secondary" id="__modal-cancel"></button>
          <button class="btn btn-primary" id="__modal-confirm"></button>
        </div>
      </div>`;
    document.body.appendChild(overlay);
  }
  overlay.querySelector('.modal-title').textContent = title;
  overlay.querySelector('.modal-message').textContent = message;
  const confirmBtn = overlay.querySelector('#__modal-confirm');
  const cancelBtn = overlay.querySelector('#__modal-cancel');
  confirmBtn.textContent = confirmText;
  cancelBtn.textContent = cancelText;
  confirmBtn.className = `btn ${danger ? 'btn-danger' : 'btn-primary'}`;
  overlay.classList.add('show');

  const close = () => overlay.classList.remove('show');
  confirmBtn.onclick = () => { close(); onConfirm?.(); };
  cancelBtn.onclick = () => { close(); onCancel?.(); };
  overlay.onclick = (e) => { if (e.target === overlay) { close(); onCancel?.(); } };
}

export function setLoading(btn, loading) {
  if (loading) {
    btn.dataset.orig = btn.textContent;
    btn.textContent = '처리중...';
    btn.disabled = true;
  } else {
    btn.textContent = btn.dataset.orig || btn.textContent;
    btn.disabled = false;
  }
}

export function formatDate(dateStr) {
  // "2026-04-09" → "2026년 4월 9일 (목)"
  const d = new Date(dateStr + 'T00:00:00');
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 (${days[d.getDay()]})`;
}

export function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function addDays(dateStr, n) {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
