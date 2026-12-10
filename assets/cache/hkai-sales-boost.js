(function () {
  var BASE_SALES = { 2: 428, 4: 249, 5: 613, 6: 376 };

  var I18N = {
    'zh-cn': {
      tg: '🤖 Telegram 机器人',
      support: '💬 Telegram 客服',
      quick: '⚡ 便捷开通',
      guide: '📖 使用指南',
      actLang: 'zh',
      wikiUrl: 'https://wiki.embys.cc/zh/clients/',
      sub: [
        '🎉 感谢购买！🎉',
        '🤖 推荐前往 <strong>Telegram 机器人</strong> 兑换激活（便于后续账号管理、线路切换与续期）',
        '⚡ 如不便使用 Telegram，也可点击 <strong>便捷开通</strong> 或查看 <strong>使用指南</strong>'
      ],
      dir: [
        '🎉 感谢购买大陆直连包！🎉',
        '🤖 推荐前往 <strong>Telegram 机器人</strong> 兑换并绑定已有账号',
        '⚡ 如不便使用 Telegram，也可点击 <strong>便捷开通</strong>（切换至「已有账号续期」）或查看 <strong>使用指南</strong>'
      ],
      diff: [
        '🙏 感谢付款！🙏',
        '💬 本订单为补差价专用，请携带订单号联系 <strong>Telegram 客服</strong> 完成后续处理',
        '📖 如需了解详细说明，也可随时查看 <strong>使用指南</strong>'
      ]
    },
    'zh-tw': {
      tg: '🤖 Telegram 機器人',
      support: '💬 Telegram 客服',
      quick: '⚡ 便捷開通',
      guide: '📖 使用指南',
      actLang: 'zh-tw',
      wikiUrl: 'https://wiki.embys.cc/zh-tw/clients/',
      sub: [
        '🎉 感謝購買！🎉',
        '🤖 推薦前往 <strong>Telegram 機器人</strong> 兌換啟用（便於後續帳號管理、線路切換與續期）',
        '⚡ 如不便使用 Telegram，也可點擊 <strong>便捷開通</strong> 或查看 <strong>使用指南</strong>'
      ],
      dir: [
        '🎉 感謝購買大陸直連包！🎉',
        '🤖 推薦前往 <strong>Telegram 機器人</strong> 兌換並綁定已有帳號',
        '⚡ 如不便使用 Telegram，也可點擊 <strong>便捷開通</strong>（切換至「已有帳號續期」）或查看 <strong>使用指南</strong>'
      ],
      diff: [
        '🙏 感謝付款！🙏',
        '💬 本訂單為補差價專用，請攜帶訂單號聯繫 <strong>Telegram 客服</strong> 完成後續處理',
        '📖 如需了解詳細說明，也可隨時查看 <strong>使用指南</strong>'
      ]
    },
    'en': {
      tg: '🤖 Telegram Bot',
      support: '💬 Telegram Support',
      quick: '⚡ Quick Activate',
      guide: '📖 User Guide',
      actLang: 'en',
      wikiUrl: 'https://wiki.embys.cc/en/clients/',
      sub: [
        '🎉 Thank you for your purchase! 🎉',
        '🤖 Recommended: Activate via <strong>Telegram Bot</strong> (for account management, route switching &amp; renewals)',
        '⚡ No Telegram? Click <strong>Quick Activate</strong> or check the <strong>User Guide</strong>'
      ],
      dir: [
        '🎉 Thank you for purchasing Mainland China Direct Add-on! 🎉',
        '🤖 Recommended: Bind to your existing account via <strong>Telegram Bot</strong>',
        '⚡ No Telegram? Click <strong>Quick Activate</strong> (Renew tab) or check the <strong>User Guide</strong>'
      ],
      diff: [
        '🙏 Thank you for your payment! 🙏',
        '💬 This is a price-difference order. Please contact <strong>Telegram Support</strong> with your order number',
        '📖 You may also check the <strong>User Guide</strong> anytime'
      ]
    },
    'ja': {
      tg: '🤖 Telegram ボット',
      support: '💬 Telegram サポート',
      quick: '⚡ かんたん開通',
      guide: '📖 ご利用ガイド',
      actLang: 'ja',
      wikiUrl: 'https://wiki.embys.cc/ja/clients/',
      sub: [
        '🎉 ご購入ありがとうございます！🎉',
        '🤖 推奨：<strong>Telegram ボット</strong> で開通（アカウント管理・回線切替・更新に便利）',
        '⚡ Telegram をお使いでない場合は、<strong>かんたん開通</strong> または <strong>ご利用ガイド</strong> をご覧ください'
      ],
      dir: [
        '🎉 中国本土直結パックをご購入ありがとうございます！🎉',
        '🤖 推奨：<strong>Telegram ボット</strong> で既存アカウントに紐づけてください',
        '⚡ Telegram がない場合は、<strong>かんたん開通</strong>（更新タブ）または <strong>ご利用ガイド</strong> をご覧ください'
      ],
      diff: [
        '🙏 お支払いありがとうございます！🙏',
        '💬 差額精算専用のご注文です。注文番号を添えて <strong>Telegram サポート</strong> までご連絡ください',
        '📖 詳細は <strong>ご利用ガイド</strong> もご覧ください'
      ]
    }
  };

  function ensureDeliveryStyles() {
    if (document.getElementById('hkai-delivery-style')) return;
    var st = document.createElement('style');
    st.id = 'hkai-delivery-style';
    st.textContent =
      '.hkai-delivery-box{margin-top:12px;font-size:0.9rem;line-height:1.85;color:inherit;white-space:normal;}' +
      '.hkai-delivery-line{margin:0 0 4px 0;}' +
      '.hkai-delivery-line strong{font-weight:700;color:inherit;}' +
      '.hkai-delivery-row{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 14px;margin-top:2px;}' +
      '.hkai-delivery-row-text{flex:1 1 260px;min-width:0;}' +
      '.hkai-delivery-btns{display:inline-flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;gap:8px;margin-left:auto;}' +
      '.hkai-pill-btn{display:inline-flex;align-items:center;gap:5px;padding:6px 13px;border-radius:999px;font-size:0.84rem;font-weight:600;line-height:1.35;text-decoration:none !important;transition:transform .12s ease,opacity .15s ease,box-shadow .15s ease;white-space:nowrap;cursor:pointer;}' +
      '.hkai-pill-btn:hover{transform:translateY(-1px);opacity:.92;}' +
      '.hkai-pill-tg{background:rgba(59,130,246,.12);color:#2563eb !important;border:1px solid rgba(59,130,246,.22);}' +
      '.hkai-pill-quick{background:rgba(16,185,129,.13);color:#047857 !important;border:1px solid rgba(16,185,129,.26);}' +
      '.hkai-pill-guide{background:rgba(14,165,233,.12);color:#0369a1 !important;border:1px solid rgba(14,165,233,.22);}' +
      '.acg-secret__note-body{max-height:none !important;overflow:visible !important;}';
    document.head.appendChild(st);
  }

  function getLangKey() {
    var raw = '';
    try {
      if (typeof getVar === 'function') raw = String(getVar('LANG') || '');
    } catch (e) {}
    if (!raw) {
      var m = document.cookie.match(/(?:^|;\s*)acg_lang=([^;]+)/);
      if (m) raw = decodeURIComponent(m[1]);
    }
    if (!raw) raw = String(document.documentElement.getAttribute('lang') || 'zh-cn');
    raw = raw.toLowerCase();
    if (raw.indexOf('tw') !== -1 || raw.indexOf('hk') !== -1 || raw.indexOf('hant') !== -1) return 'zh-tw';
    if (raw.indexOf('en') === 0) return 'en';
    if (raw.indexOf('ja') === 0) return 'ja';
    return 'zh-cn';
  }

  function extractCode(text) {
    var s = String(text || '').trim();
    var m = s.match(/HKAI-[A-Za-z0-9_-]{4,64}/i);
    if (m) return m[0];
    var stripped = s.replace(/^(?:授权码|授權碼|激活码|激活碼|卡密|兑换码|兌換碼|code|key)\s*[:：]\s*/i, '').trim();
    var m2 = stripped.match(/[A-Za-z0-9_-]{8,64}/);
    return m2 ? m2[0] : '';
  }

  function detectOrderKind(textHint) {
    var s = String(textHint || '');
    if (/补差价|補差價|price.?diff|差額/i.test(s)) return 'diff';
    if (/直连|直連|direct|直結/i.test(s)) return 'dir';
    return 'sub';
  }

  function buildDeliveryHTML(kind, code, L) {
    var lines = L[kind] || L.sub;
    var actUrl = 'https://shop.embys.cc/activate?lang=' + encodeURIComponent(L.actLang) +
      (code ? ('&code=' + encodeURIComponent(code)) : '');

    var btnsHtml = '';
    if (kind === 'diff') {
      btnsHtml =
        '<a href="https://t.me/EndlessJY" target="_blank" rel="noopener noreferrer" class="hkai-pill-btn hkai-pill-tg">' + L.support + '</a>' +
        '<a href="' + L.wikiUrl + '" target="_blank" rel="noopener noreferrer" class="hkai-pill-btn hkai-pill-guide">' + L.guide + '</a>';
    } else {
      btnsHtml =
        '<a href="https://t.me/HKAIEmbyVIP_bot" target="_blank" rel="noopener noreferrer" class="hkai-pill-btn hkai-pill-tg">' + L.tg + '</a>' +
        '<a href="' + actUrl + '" target="_blank" rel="noopener noreferrer" class="hkai-pill-btn hkai-pill-quick">' + L.quick + '</a>' +
        '<a href="' + L.wikiUrl + '" target="_blank" rel="noopener noreferrer" class="hkai-pill-btn hkai-pill-guide">' + L.guide + '</a>';
    }

    return (
      '<div class="hkai-delivery-box">' +
        '<div class="hkai-delivery-line">' + lines[0] + '</div>' +
        '<div class="hkai-delivery-line">' + lines[1] + '</div>' +
        '<div class="hkai-delivery-row">' +
          '<div class="hkai-delivery-row-text">' + lines[2] + '</div>' +
          '<div class="hkai-delivery-btns">' + btnsHtml + '</div>' +
        '</div>' +
      '</div>'
    );
  }

  function applySalesBoost(root) {
    if (!root) return;
    var cards = root.querySelectorAll('.item-card-cell[data-id]');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i];
      if (card.getAttribute('data-sales-boosted') === '1') continue;
      var id = parseInt(card.getAttribute('data-id'), 10);
      var add = BASE_SALES[id] || 0;
      var spans = card.querySelectorAll('.stat-bottom span');
      if (spans.length >= 2) {
        var target = spans[spans.length - 1];
        var txt = target.textContent || '';
        var m = txt.match(/(\d+)\s*$/);
        if (m) {
          var realVal = parseInt(m[1], 10) || 0;
          target.textContent = txt.replace(/\d+\s*$/, String(realVal + add));
          card.setAttribute('data-sales-boosted', '1');
        }
      }
    }
  }

  function enhanceQueryCards() {
    var langKey = getLangKey();
    var L = I18N[langKey] || I18N['zh-cn'];
    var sections = document.querySelectorAll('.order-list .card-section');
    for (var i = 0; i < sections.length; i++) {
      var sec = sections[i];
      var codeEl = sec.querySelector('.card-display');
      if (!codeEl) continue;
      var codeText = codeEl.textContent || '';
      if (sec.getAttribute('data-hkai-rendered') === langKey + '|' + codeText) continue;

      ensureDeliveryStyles();
      var orderItem = sec.closest('.order-item');
      var goodsName = orderItem && orderItem.querySelector('.goods-name')
        ? (orderItem.querySelector('.goods-name').textContent || '') : '';
      var msgEl = sec.querySelector('.mt-3[style*="pre-line"]') || sec.querySelector('[style*="pre-line"]');
      var hint = goodsName + ' ' + (msgEl ? (msgEl.textContent || '') : '');
      var kind = detectOrderKind(hint);
      var code = extractCode(codeText);

      // Remove previous rendered block if language switched or re-rendered
      var oldBox = sec.querySelector('.hkai-delivery-box');
      if (oldBox && oldBox.parentNode) oldBox.parentNode.removeChild(oldBox);

      var wrapper = document.createElement('div');
      wrapper.innerHTML = buildDeliveryHTML(kind, code, L);
      var box = wrapper.firstChild;

      if (msgEl) {
        msgEl.style.whiteSpace = 'normal';
        msgEl.innerHTML = '';
        msgEl.appendChild(box);
      } else {
        sec.appendChild(box);
      }
      sec.setAttribute('data-hkai-rendered', langKey + '|' + codeText);
    }
  }

  function enhanceSecretModals() {
    var langKey = getLangKey();
    var L = I18N[langKey] || I18N['zh-cn'];
    var modals = document.querySelectorAll('.acg-secret');
    for (var i = 0; i < modals.length; i++) {
      var modal = modals[i];
      var codeEl = modal.querySelector('.acg-secret__code');
      if (!codeEl) continue;
      var codeText = codeEl.textContent || '';
      if (modal.getAttribute('data-hkai-rendered') === langKey + '|' + codeText) continue;

      ensureDeliveryStyles();
      var noteBody = modal.querySelector('.acg-secret__note-body');
      var pageTitle = document.querySelector('.goods-title, .commodity-name, h1, h2')
        ? (document.querySelector('.goods-title, .commodity-name, h1, h2').textContent || '') : '';
      var hint = pageTitle + ' ' + (noteBody ? (noteBody.textContent || '') : '');
      var kind = detectOrderKind(hint);
      var code = extractCode(codeText);

      var wrapper = document.createElement('div');
      wrapper.innerHTML = buildDeliveryHTML(kind, code, L);
      var box = wrapper.firstChild;

      if (noteBody) {
        noteBody.style.whiteSpace = 'normal';
        noteBody.innerHTML = '';
        noteBody.appendChild(box);
      } else {
        modal.appendChild(box);
      }
      modal.setAttribute('data-hkai-rendered', langKey + '|' + codeText);
    }
  }

  function scanAll() {
    var list = document.querySelector('.item-list');
    if (list) applySalesBoost(list);
    enhanceQueryCards();
    enhanceSecretModals();
  }

  function boot() {
    scanAll();
    var obs = new MutationObserver(scanAll);
    obs.observe(document.body, { childList: true, subtree: true });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
