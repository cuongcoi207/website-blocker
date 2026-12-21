const domainInput = document.getElementById('domainInput');
const minutesInput = document.getElementById('minutesInput');
const addBtn = document.getElementById('addBtn');
const siteList = document.getElementById('siteList');

function normalizeDomain(input) {
  let domain = input.trim().toLowerCase();
  domain = domain.replace(/^(https?:\/\/)?(www\.)?/, '');
  domain = domain.split('/')[0];
  return domain;
}

function formatTime(seconds) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}p ${s}s`;
}

async function renderList() {
  const data = await chrome.storage.local.get(['limits', 'usage']);
  const limits = data.limits || {};
  const usage = data.usage || {};

  siteList.innerHTML = '';

  const domains = Object.keys(limits);
  if (domains.length === 0) {
    siteList.innerHTML = '<li style="color:#888; justify-content:center;">Chưa có website nào bị giới hạn.</li>';
    return;
  }

  domains.forEach((domain) => {
    const limitMinutes = limits[domain];
    const limitSeconds = limitMinutes * 60;
    const usedSeconds = usage[domain] || 0;
    const remainingSeconds = Math.max(0, limitSeconds - usedSeconds);

    const li = document.createElement('li');
    li.innerHTML = `
      <div class="info">
        <span class="domain-name">${domain}</span>
        <span class="time-left ${remainingSeconds === 0 ? 'expired' : ''}">
          ${remainingSeconds === 0 
            ? `Đã hết giờ (${limitMinutes} phút/ngày)` 
            : `Còn lại: ${formatTime(remainingSeconds)} / ${limitMinutes} phút`}
        </span>
      </div>
      <button class="delete-btn" data-domain="${domain}">Xóa</button>
    `;
    siteList.appendChild(li);
  });

  document.querySelectorAll('.delete-btn').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      const domainToRemove = e.target.getAttribute('data-domain');
      const currentData = await chrome.storage.local.get(['limits']);
      const currentLimits = currentData.limits || {};
      delete currentLimits[domainToRemove];
      await chrome.storage.local.set({ limits: currentLimits });
      renderList();
    });
  });
}

addBtn.addEventListener('click', async () => {
  const rawDomain = domainInput.value;
  const minutes = parseInt(minutesInput.value, 10);

  if (!rawDomain || isNaN(minutes) || minutes <= 0) {
    alert('Vui lòng nhập domain hợp lệ và số phút lớn hơn 0.');
    return;
  }

  const domain = normalizeDomain(rawDomain);
  const data = await chrome.storage.local.get(['limits']);
  const limits = data.limits || {};
  limits[domain] = minutes;

  await chrome.storage.local.set({ limits });
  domainInput.value = '';
  minutesInput.value = '';
  renderList();
});

// Cập nhật giao diện mỗi giây khi popup đang mở
renderList();
setInterval(renderList, 1000);