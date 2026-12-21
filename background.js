// Lấy ngày hiện tại dạng YYYY-MM-DD
function getTodayString() {
  return new Date().toISOString().split('T')[0];
}

// Chuẩn hóa domain (loại bỏ http://, https://, www., path)
function normalizeDomain(input) {
  let domain = input.trim().toLowerCase();
  domain = domain.replace(/^(https?:\/\/)?(www\.)?/, '');
  domain = domain.split('/')[0];
  return domain;
}

// Khởi tạo dữ liệu mặc định khi cài đặt
chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(['limits', 'usage', 'lastDate'], (data) => {
    if (!data.limits) chrome.storage.local.set({ limits: {} });
    if (!data.usage) chrome.storage.local.set({ usage: {} });
    if (!data.lastDate) chrome.storage.local.set({ lastDate: getTodayString() });
  });
});

// Kiểm tra và reset dữ liệu khi sang ngày mới
async function checkNewDay() {
  const data = await chrome.storage.local.get(['lastDate']);
  const today = getTodayString();
  if (data.lastDate !== today) {
    await chrome.storage.local.set({ usage: {}, lastDate: today });
  }
}

// Chuyển hướng tab sang trang blocked.html nếu hết giờ
function blockTab(tabId, domain) {
  const blockedUrl = chrome.runtime.getURL(`blocked.html?domain=${encodeURIComponent(domain)}`);
  chrome.tabs.update(tabId, { url: blockedUrl });
}

// Gửi thông báo hệ thống
function notifyUser(domain) {
  chrome.notifications.create({
    type: 'basic',
    iconUrl: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">⏳</text></svg>',
    title: 'Đã hết thời gian!',
    message: `Bạn đã dùng hết thời gian cho phép của ${domain} trong hôm nay.`
  });
}

// Vòng lặp đếm thời gian mỗi 1 giây
setInterval(async () => {
  await checkNewDay();

  // Lấy tab đang active ở cửa sổ hiện tại
  const [tab] = await chrome.tabs.query({ active: true, lastFocusedWindow: true });
  if (!tab || !tab.url || tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://')) {
    return;
  }

  let currentDomain;
  try {
    currentDomain = normalizeDomain(new URL(tab.url).hostname);
  } catch (e) {
    return;
  }

  const data = await chrome.storage.local.get(['limits', 'usage']);
  const limits = data.limits || {};
  const usage = data.usage || {};

  // Tìm domain khớp trong danh sách giới hạn (hỗ trợ cả subdomain)
  const matchedDomain = Object.keys(limits).find(
    (d) => currentDomain === d || currentDomain.endsWith('.' + d)
  );

  if (matchedDomain) {
    const limitSeconds = limits[matchedDomain] * 60;
    const usedSeconds = usage[matchedDomain] || 0;

    if (usedSeconds >= limitSeconds) {
      blockTab(tab.id, matchedDomain);
    } else {
      usage[matchedDomain] = usedSeconds + 1;
      await chrome.storage.local.set({ usage });

      // Vừa chạm mốc hết giờ -> thông báo & chặn ngay lập tức
      if (usage[matchedDomain] >= limitSeconds) {
        notifyUser(matchedDomain);
        blockTab(tab.id, matchedDomain);
      }
    }
  }
}, 1000);

// Chặn ngay khi người dùng gõ URL hoặc mở tab mới vào trang đã hết giờ
chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.url) {
    if (changeInfo.url.startsWith('chrome-extension://') || changeInfo.url.startsWith('chrome://')) return;
    
    let currentDomain;
    try {
      currentDomain = normalizeDomain(new URL(changeInfo.url).hostname);
    } catch (e) {
      return;
    }

    const data = await chrome.storage.local.get(['limits', 'usage']);
    const limits = data.limits || {};
    const usage = data.usage || {};

    const matchedDomain = Object.keys(limits).find(
      (d) => currentDomain === d || currentDomain.endsWith('.' + d)
    );

    if (matchedDomain) {
      const limitSeconds = limits[matchedDomain] * 60;
      const usedSeconds = usage[matchedDomain] || 0;
      if (usedSeconds >= limitSeconds) {
        blockTab(tabId, matchedDomain);
      }
    }
  }
});