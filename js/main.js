// ========== 首页老师展示 ==========
function renderTeachers() {
  var grid = document.getElementById('teachers-grid');
  if (!grid) return;
  var display = allTeachers.slice(0, 8);
  grid.innerHTML = display.map(function(t) {
    return '\n    <div class="teacher-card">\n      <div class="tc-avatar">' + t.emoji + '</div>\n      <div class="tc-name">' + t.name + ' <small style="font-weight:400;color:#94A3B8;">' + t.gender + ' · ' + t.area + '</small></div>\n      <span class="tc-edu">' + t.edu + ' · ' + t.years + '年教龄</span>\n      <div class="tc-subjects">📚 ' + t.subjects + '</div>\n      <div class="tc-tags">' + t.tags.map(function(tag) { return '<span class="tc-tag">' + tag + '</span>'; }).join('') + '</div>\n      <div class="tc-price">💰 ' + t.price + '</div>\n      <a href="#contact" class="tc-cta" onclick="document.getElementById(\'contact\').scrollIntoView({behavior:\'smooth\'});return false;">加微信咨询</a>\n    </div>';
  }).join('');
}

// ========== 微信号一键复制（带 Toast 提示）==========
function showToast(msg) {
  var toast = document.createElement('div');
  toast.className = 'wechat-toast';
  toast.textContent = msg;
  document.body.appendChild(toast);
  setTimeout(function() { toast.remove(); }, 1800);
}

function initWechatCopy() {
  document.querySelectorAll('.wechat-copy-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      var id = this.getAttribute('data-wechat');
      navigator.clipboard.writeText(id).then(function() {
        btn.textContent = '已复制 ✓';
        btn.classList.add('copied');
        showToast('微信号已复制：' + id + '，快去微信添加吧！');
        setTimeout(function() {
          btn.textContent = '复制';
          btn.classList.remove('copied');
        }, 2000);
      }).catch(function() {
        var tmp = document.createElement('textarea');
        tmp.value = id;
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
        showToast('微信号已复制：' + id);
      });
    });
  });
}

// ========== 回到顶部 ==========
function initBackToTop() {
  var btn = document.createElement('div');
  btn.id = 'back-to-top';
  btn.innerHTML = '↑';
  btn.title = '回到顶部';
  document.body.appendChild(btn);

  btn.addEventListener('click', function() {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  window.addEventListener('scroll', function() {
    if (window.scrollY > 400) {
      btn.classList.add('visible');
    } else {
      btn.classList.remove('visible');
    }
  });
}

// ========== 表单验证 + 提交 ==========
function initContactForm() {
  var form = document.getElementById('contactForm');
  var successBox = document.getElementById('formSuccess');
  var submitBtn = document.getElementById('submitBtn');
  if (!form) return;

  // 手机号/微信号格式校验
  function showError(input, msg) {
    input.classList.add('error');
    var errEl = input.parentNode.querySelector('.form-error-msg');
    if (!errEl) {
      errEl = document.createElement('span');
      errEl.className = 'form-error-msg';
      input.parentNode.appendChild(errEl);
    }
    errEl.textContent = msg;
    errEl.classList.add('show');
  }
  function clearError(input) {
    input.classList.remove('error');
    var errEl = input.parentNode.querySelector('.form-error-msg');
    if (errEl) errEl.classList.remove('show');
  }

  var contactInput = form.querySelector('input[name="contact"]');
  var privacyCheck = form.querySelector('input[name="privacy"]');

  contactInput.addEventListener('input', function() {
    clearError(this);
  });

  form.addEventListener('submit', async function(e) {
    e.preventDefault();

    // 验证联系方式
    var contactVal = contactInput.value.trim();
    var isPhone = /^1[3-9]\d{9}$/.test(contactVal);
    var isWechat = /^[a-zA-Z][a-zA-Z0-9_-]{5,19}$/.test(contactVal);
    if (!isPhone && !isWechat) {
      showError(contactInput, '请输入正确的11位手机号或有效的微信号');
      contactInput.focus();
      return;
    }
    clearError(contactInput);

    // 验证隐私政策
    if (privacyCheck && !privacyCheck.checked) {
      alert('请先阅读并同意隐私政策');
      return;
    }

    submitBtn.textContent = '提交中...';
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    // 收集表单数据 — 用 URLSearchParams 发送 application/x-www-form-urlencoded
    // Vercel 默认解析此格式，且为简单请求不触发 CORS 预检
    var fd = new FormData(form);
    var params = new URLSearchParams();
    params.append('grade', fd.get('grade') || '');
    params.append('subject', fd.get('subject') || '');
    params.append('city', fd.get('city') || '');
    params.append('contact', fd.get('contact') || '');
    params.append('note', fd.get('note') || '');

    var submitted = false;
    var errorMsg = '';
    try {
      var controller = new AbortController();
      var timeout = setTimeout(function() { controller.abort(); }, 15000);
      var res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
        signal: controller.signal
      });
      clearTimeout(timeout);
      if (res.ok) {
        var data = await res.json();
        if (data && data.success) submitted = true;
      } else {
        errorMsg = '服务器响应异常（' + res.status + '），请稍后重试';
      }
    } catch (e) {
      if (e.name === 'AbortError') {
        errorMsg = '请求超时，请检查网络后重试';
      } else {
        errorMsg = '网络连接失败，请检查网络后重试';
      }
    }

    if (submitted) {
      form.style.display = 'none';
      successBox.style.display = 'block';
    } else {
      submitBtn.textContent = '免费提交，获取匹配方案';
      submitBtn.classList.remove('loading');
      submitBtn.disabled = false;
      if (errorMsg) {
        showError(contactInput, errorMsg);
        contactInput.focus();
      }
    }
  });
}

// ========== 导航滚动效果 ==========
function initNavbar() {
  var navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', function() {
    if (window.scrollY > 40) {
      navbar.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
    } else {
      navbar.style.boxShadow = 'none';
    }
  });

  // 汉堡菜单 + 遮罩
  var hamburger = document.getElementById('hamburger');
  var navLinks = document.querySelector('.nav-links');
  if (!hamburger || !navLinks) return;

  // 创建遮罩层
  var overlay = document.createElement('div');
  overlay.className = 'nav-overlay';
  document.body.appendChild(overlay);

  function openMenu() {
    navLinks.classList.add('open');
    overlay.classList.add('show');
    document.body.classList.add('menu-open');
  }
  function closeMenu() {
    navLinks.classList.remove('open');
    overlay.classList.remove('show');
    document.body.classList.remove('menu-open');
  }

  hamburger.addEventListener('click', function() {
    if (navLinks.classList.contains('open')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  overlay.addEventListener('click', closeMenu);

  // 点击菜单内链接自动关闭
  navLinks.querySelectorAll('a').forEach(function(link) {
    link.addEventListener('click', function() {
      if (navLinks.classList.contains('open')) closeMenu();
    });
  });
}

// ========== 今日咨询计数 ==========
(function() {
  var el = document.getElementById('consultCount');
  if (!el) return;
  var today = new Date().toDateString();
  var stored = localStorage.getItem('consult-day');
  var count = 0;
  if (stored) {
    try {
      var data = JSON.parse(stored);
      if (data.day === today) {
        count = data.count;
      }
    } catch(e) {}
  }
  // 随机基数 + 递增显示
  if (count === 0) count = Math.floor(Math.random() * 5) + 3; // 3-7
  el.textContent = count;
  localStorage.setItem('consult-day', JSON.stringify({ day: today, count: count }));
})();

// ========== 页面初始化 ==========
document.addEventListener('DOMContentLoaded', function() {
  // URL 参数检测：原生表单兜底提交完后跳转回来
  if (window.location.search.indexOf('thanks=1') !== -1) {
    var contactSection = document.getElementById('contact');
    var formEl = document.getElementById('contactForm');
    var successEl = document.getElementById('formSuccess');
    if (contactSection && formEl && successEl) {
      contactSection.scrollIntoView({ behavior: 'smooth' });
      formEl.style.display = 'none';
      successEl.style.display = 'block';
      // 清除 URL 参数，避免刷新后重复显示
      var url = new URL(window.location.href);
      url.searchParams.delete('thanks');
      window.history.replaceState({}, '', url.toString());
    }
  }

  renderTeachers();
  initContactForm();
  initNavbar();
  initWechatCopy();
  initBackToTop();

  // 平滑滚动（锚点）
  document.querySelectorAll('a[href^="#"]').forEach(function(a) {
    a.addEventListener('click', function(e) {
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth' });
      }
    });
  });
});
