const API_URL = 'https://mainnet.zklighter.elliot.ai/api/v1/account?by=index&value=281474976710654';

const totalEl = document.getElementById('totalValue');
const countEl = document.getElementById('posCount');
const refreshEl = document.getElementById('refreshInfo');
const errorEl = document.getElementById('errorNotice');

function formatUsd(num) {
  return new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(num);
}

function sumPositions(apiJson) {
  if (!apiJson || !Array.isArray(apiJson.accounts) || apiJson.accounts.length === 0) return { total: 0, count: 0 };
  const account = apiJson.accounts[0];
  const positions = Array.isArray(account.positions) ? account.positions : [];
  let total = 0;
  for (const p of positions) {
    const raw = p && p.position_value;
    const val = typeof raw === 'string' ? Number(raw) : (typeof raw === 'number' ? raw : 0);
    if (Number.isFinite(val)) total += val;
  }
  return { total, count: positions.length };
}

async function refresh() {
  try {
    refreshEl.textContent = 'Refreshing...';
    errorEl.hidden = true;
    const res = await fetch(API_URL, { cache: 'no-store' });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const json = await res.json();
    const { total, count } = sumPositions(json);
    totalEl.textContent = '$' + formatUsd(total);
    countEl.textContent = count;
    refreshEl.textContent = 'Updated ' + new Date().toLocaleTimeString();
  } catch (e) {
    refreshEl.textContent = 'Fetch failed';
    errorEl.hidden = false;
    errorEl.textContent = 'Failed to fetch from API: ' + (e && e.message ? e.message : 'unknown error');
  }
}

refresh();
setInterval(refresh, 30000);


