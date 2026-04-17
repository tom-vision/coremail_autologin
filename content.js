/**
 * 招商局集团邮件系统自动登录插件
 * 该插件用于自动登录招商局集团邮件系统 coremail
 * @version 1.0
 * @author Tom-Vision
 */


/**
 * 提取 URL 中的 sid 参数
 * @param {string} urlString - 当前页面的完整 URL
 * @returns {string|null} - 返回 sid 或者 null
 */
function extractSidFromUrl(urlString) {
  try {
    const url = new URL(urlString);
    return url.searchParams.get('sid');
  } catch (error) {
    console.error('解析 URL 时出错:', error);
    return null;
  }
}

/**
 * 判断当前 URL 是否为 Coremail 登录页面
 * 这里兼容带参数的登录页或默认首页
 * @param {string} urlString - 当前页面的完整 URL
 * @returns {boolean}
 */
function isLoginPage(urlString) {
  try {
    const url = new URL(urlString);
    const path = url.pathname;
    // 如果路径正好是 /coremail/ 或者 /coremail/index.jsp 并且不带 sid，则认为是登录页
    return (path === '/coremail/' || path === '/coremail/index.jsp' || path === '/coremail/login.jsp') && !url.searchParams.has('sid');
  } catch (error) {
    return false;
  }
}

/**
 * 自动登录主逻辑
 */
function initAutoLogin() {
  const currentUrl = window.location.href;
  const sid = extractSidFromUrl(currentUrl);

  // 1. 如果 URL 中存在 sid，说明用户已登录（或处于带 session 的内部页面）
  // 提取并更新本地存储的 token
  if (sid) {
    chrome.storage.local.set({ 'coremail_token': sid }, () => {
      console.log('检测到已登录，已更新暂存的 token:', sid);
      // 登录成功后，清除防死循环标记
      sessionStorage.removeItem('attempted_auto_login');
    });
    return; // 提前返回，避免后续逻辑执行
  }

  // 2. 如果当前在登录页，尝试读取 token 并进行跳转
  if (isLoginPage(currentUrl)) {
    // 检查是否刚尝试过跳转。如果 sessionStorage 中有标记，说明之前跳过去又被踢回来了（可能是 token 失效）
    const hasAttempted = sessionStorage.getItem('attempted_auto_login');

    if (hasAttempted) {
      console.warn('检测到可能是失效的 token（发生重定向循环），已清除暂存的 token。');
      chrome.storage.local.remove('coremail_token');
      sessionStorage.removeItem('attempted_auto_login');
      return; // 提前返回，不再尝试跳转
    }

    // 读取 token 并尝试跳转
    chrome.storage.local.get(['coremail_token'], (result) => {
      const token = result.coremail_token;
      if (token) {
        console.log('找到暂存的 token，准备自动登录...');
        // 记录跳转尝试，防止 token 失效导致的死循环
        sessionStorage.setItem('attempted_auto_login', 'true');
        
        // 拼接目标跳转 URL
        const targetUrl = `https://jtyxxc-hk.cm-worklink.com/coremail/XT/index.jsp?sid=${token}#mail.welcome`;
        
        // 使用 replace 避免在浏览器历史中留下冗余的登录页记录
        window.location.replace(targetUrl);
      }
    });
  }
}

/**
 * 监听并处理会话过期情况
 * 当页面出现“会话已过期, 请重新登录”字样时，清除 token 并跳转回登录页
 */
function handleSessionExpired() {
  const checkExpired = () => {
    // 兼容获取页面文本，判断是否包含关键过期字样
    const pageText = document.body?.innerText || document.body?.textContent || '';
    if (pageText.includes('会话已过期')) {
      console.warn('检测到会话已过期，正在清除失效的 token 并重定向到登录页...');
      
      // 清除本地存储的 token
      chrome.storage.local.remove('coremail_token', () => {
        // 同时清除防死循环标记，保证下次正常登录不受影响
        sessionStorage.removeItem('attempted_auto_login');
        
        // 重定向回登录页（去掉 sid）
        window.location.replace('https://jtyxxc-hk.cm-worklink.com/coremail/');
      });
      return true; // 找到了并已处理
    }
    return false; // 没找到
  };

  // 如果脚本执行时 DOM 已经存在并包含文本，直接处理
  if (checkExpired()) return;

  // 否则等待 DOMContentLoaded 后检查
  document.addEventListener('DOMContentLoaded', () => {
    if (checkExpired()) return;

    // 针对某些动态渲染的页面，使用 MutationObserver 持续监听 DOM 变化
    const observer = new MutationObserver((mutations, obs) => {
      if (checkExpired()) {
        obs.disconnect(); // 一旦检测到过期，断开监听器以节省性能
      }
    });

    // 观察整个 body 的子节点树变化和文本内容变化
    if (document.body) {
      observer.observe(document.body, { childList: true, subtree: true, characterData: true });
    }
  });
}

/**
 * 监听用户主动退出事件
 * 当用户点击退出按钮时，清除本地存储的 token
 */
function handleUserLogout() {
  const logoutSelector = 'body > section > article > section > header > ul > li:nth-child(4) > a';
  
  // 绑定点击事件的函数
  const bindLogoutEvent = () => {
    const logoutBtn = document.querySelector(logoutSelector);
    if (logoutBtn && !logoutBtn.dataset.logoutBound) {
      logoutBtn.dataset.logoutBound = 'true'; // 防止重复绑定
      logoutBtn.addEventListener('click', () => {
        console.log('检测到用户主动点击退出，正在清除 token...');
        chrome.storage.local.remove('coremail_token');
        sessionStorage.removeItem('attempted_auto_login');
      });
      return true;
    }
    return false;
  };

  // 尝试立即绑定
  if (bindLogoutEvent()) return;

  // DOMContentLoaded 后再次尝试
  document.addEventListener('DOMContentLoaded', () => {
    if (bindLogoutEvent()) return;

    // 如果是动态渲染的页面，使用事件委托监听 body 上的点击事件
    document.body.addEventListener('click', (event) => {
      // 检查被点击的元素是否匹配退出按钮的选择器，或者其父元素是否匹配
      const target = event.target;
      const logoutBtn = target.closest(logoutSelector);
      
      if (logoutBtn) {
        console.log('检测到用户主动点击退出，正在清除 token...');
        chrome.storage.local.remove('coremail_token');
        sessionStorage.removeItem('attempted_auto_login');
      }
    });
  });
}

// 执行退出监听逻辑
handleUserLogout();

// 执行过期检测逻辑
handleSessionExpired();

// 执行自动登录主逻辑
initAutoLogin();
