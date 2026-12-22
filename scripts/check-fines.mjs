// 마감이 지난 주차마다 WeekNN/이름.md 제출 여부를 확인하고 FINES.md를 갱신해요.
// 제출 기준: 마감 전에 만든 PR, 또는 마감 전에 main에 직접 올린 커밋이 그 주차 폴더에 파일을 추가했는지.
// 이미 확인한 주차는 FINES.md 맨 아래 주석에 기록해 두고 다시 확인하지 않아요.
// 벌금은 보증금에서 차감해요. 사람이 직접 추가한 줄(불참·지각, 보증금 충전)은 그대로 둬요.
// 사유에 '충전'이 들어간 줄은 벌금이 아니라 보증금 충전으로 계산해요.

import { readFile, writeFile } from 'node:fs/promises';

const CONFIG_PATH = process.env.CONFIG_PATH ?? '.github/study-config.json';
const FINES_PATH = process.env.FINES_PATH ?? 'FINES.md';
const NOW = new Date(process.env.NOW ?? Date.now());

const LOG_HEADER = '| 주차 | 이름 | 사유 | 금액 |';
const CHECKED_MARK = /<!-- checked-weeks: (.*?) -->/;

// ---------- GitHub API ----------

function makeApi(repo, token) {
  async function get(path) {
    const res = await fetch(`https://api.github.com/repos/${repo}${path}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}: ${path}`);
    return res.json();
  }
  async function getAll(path) {
    const out = [];
    for (let page = 1; ; page++) {
      const sep = path.includes('?') ? '&' : '?';
      const items = await get(`${path}${sep}per_page=100&page=${page}`);
      out.push(...items);
      if (items.length < 100) return out;
    }
  }
  return {
    pulls: () => getAll('/pulls?state=all'),
    pullFiles: (n) => getAll(`/pulls/${n}/files`),
    commits: (folder, until) =>
      getAll(`/commits?path=${encodeURIComponent(folder)}&until=${encodeURIComponent(until)}`),
    commit: (sha) => get(`/commits/${sha}`),
  };
}

// ---------- 제출자 찾기 ----------

// 파일 경로에서 그 주차 폴더의 이름(.md 앞부분)을 꺼내요. 예: Week01/소희.md → 소희
function nameFromPath(path, folder) {
  const m = path.normalize('NFC').match(new RegExp(`^${folder}/([^/]+)\\.md$`, 'i'));
  return m ? m[1] : null;
}

export async function findSubmitters(api, week) {
  const deadline = new Date(week.deadline);
  const names = new Set();
  const logins = new Set();

  const pulls = await api.pulls();
  for (const pr of pulls) {
    if (new Date(pr.created_at) > deadline) continue;
    const files = await api.pullFiles(pr.number);
    for (const f of files) {
      const name = nameFromPath(f.filename, week.folder);
      if (name) {
        names.add(name);
        if (pr.user?.login) logins.add(pr.user.login.toLowerCase());
      }
    }
  }

  const commits = await api.commits(week.folder, deadline.toISOString());
  for (const c of commits) {
    const detail = await api.commit(c.sha);
    for (const f of detail.files ?? []) {
      const name = nameFromPath(f.filename, week.folder);
      if (name) {
        names.add(name);
        if (c.author?.login) logins.add(c.author.login.toLowerCase());
      }
    }
  }
  return { names, logins };
}

// ---------- FINES.md 읽기/쓰기 ----------

function parseFines(text) {
  const rows = [];
  let inLog = false;
  for (const line of text.split('\n')) {
    if (line.trim() === LOG_HEADER) { inLog = true; continue; }
    if (!inLog) continue;
    if (!line.trim().startsWith('|')) { if (line.trim()) inLog = false; continue; }
    const cells = line.split('|').slice(1, -1).map((s) => s.trim());
    if (cells.every((c) => /^-+$/.test(c))) continue;
    const [week, name, reason, amount] = cells;
    rows.push({ week, name, reason, amount: Number(String(amount).replace(/[^0-9]/g, '')) || 0 });
  }
  const m = text.match(CHECKED_MARK);
  const checked = new Set(m ? m[1].split(',').map((s) => s.trim()).filter(Boolean) : []);
  return { rows, checked };
}

const won = (n) => `${n.toLocaleString('ko-KR')}원`;
const isTopUp = (reason) => reason.includes('충전');

function renderFines(rows, checked, members, deposit) {
  const order = members.map((m) => m.name);
  const total = new Map(order.map((n) => [n, { deposit, fines: 0 }]));
  for (const r of rows) {
    if (!total.has(r.name)) total.set(r.name, { deposit, fines: 0 });
    const t = total.get(r.name);
    if (isTopUp(r.reason)) t.deposit += r.amount;
    else t.fines += r.amount;
  }

  const summary = [...total.entries()]
    .map(([name, t]) => {
      const left = t.deposit - t.fines;
      const status = left < 0 ? '⚠️ 마이너스' : '';
      return `| ${name} | ${won(t.deposit)} | ${won(t.fines)} | ${won(left)} | ${status} |`;
    })
    .join('\n');
  const log = rows.map((r) => `| ${r.week} | ${r.name} | ${r.reason} | ${won(r.amount)} |`).join('\n');

  return `# 💸 보증금 현황

> 처음에 보증금 ${won(deposit)}을 내고, 벌금은 보증금에서 차감돼요.
>
> 매주 목요일 저녁 8시 마감 직후 자동으로 집계돼요. 마감 전까지 \`WeekNN/이름.md\` PR이 없으면 미제출로 기록돼요.
>
> 불참·지각 벌금과 보증금 충전은 스터디장이 기록 표에 한 줄 직접 추가해요. 충전은 사유에 \`충전\`을 적어요.

## 잔액

| 이름 | 보증금 | 누적 벌금 | 잔액 | 상태 |
| --- | --- | --- | --- | --- |
${summary}

## 기록

${LOG_HEADER}
| --- | --- | --- | --- |
${log}

<!-- checked-weeks: ${[...checked].sort().join(',')} -->
`;
}

// ---------- 책 종료 정산 ----------
// 각 사람의 벌금은 본인을 뺀 나머지 전원에게 1/(n−1)씩 나눠요.
// 그래서 내가 받는 몫 = (전체 벌금 − 내 벌금) ÷ (n − 1), 10원 단위 아래는 버려요.
// 버려서 남은 금액은 스터디장이 보관하고 다음 책 정산에 보태요.
// 그다음 보증금을 기준 금액으로 다시 맞춰요. 적으면 그만큼 충전, 많으면 그만큼 환급이에요.

export function settle(finesText, config, today = new Date()) {
  const { rows } = parseFines(finesText);
  const deposit = config.deposit ?? 0;
  const people = new Map(config.members.map((m) => [m.name, { paidIn: deposit, fines: 0 }]));
  for (const r of rows) {
    if (!people.has(r.name)) people.set(r.name, { paidIn: deposit, fines: 0 });
    const p = people.get(r.name);
    if (isTopUp(r.reason)) p.paidIn += r.amount;
    else p.fines += r.amount;
  }
  const n = people.size;
  const totalFines = [...people.values()].reduce((sum, p) => sum + p.fines, 0);

  let distributed = 0;
  const lines = [...people.entries()].map(([name, p]) => {
    const share = n > 1 ? Math.floor((totalFines - p.fines) / (n - 1) / 10) * 10 : 0;
    distributed += share;
    const after = p.paidIn - p.fines + share;
    const diff = after - deposit;
    const action = diff < 0 ? `${won(-diff)} 충전` : diff > 0 ? `${won(diff)} 환급` : '없음';
    return `| ${name} | ${won(p.fines)} | ${won(share)} | ${won(after)} | ${action} |`;
  });
  const leftover = totalFines - distributed;

  const date = today.toLocaleDateString('sv-SE', { timeZone: config.timezone ?? 'Asia/Seoul' });
  return `# 🧾 보증금 정산 (${date})

> 벌금 총액 ${won(totalFines)}. 각자의 벌금은 본인을 뺀 나머지 ${n - 1}명이 똑같이 나눠 받고, 보증금을 ${won(deposit)}으로 다시 맞춰요.${leftover ? ` 10원 단위로 나누고 남은 ${won(leftover)}은 스터디장이 보관해 다음 책 정산에 보태요.` : ''}

| 이름 | 내 벌금 | 받는 몫 | 정산 후 잔액 | 다음 책 보증금 맞추기 |
| --- | --- | --- | --- | --- |
${lines.join('\n')}
`;
}

// ---------- 실행 ----------

export async function run({ api, config, finesText, now = NOW }) {
  const { rows, checked } = parseFines(finesText);
  const amount = config.fines.missingNote;
  const due = config.weeks.filter((w) => new Date(w.deadline) <= now && !checked.has(w.folder));

  for (const week of due) {
    const { names, logins } = await findSubmitters(api, week);
    let missing = 0;
    for (const m of config.members) {
      const submitted = names.has(m.name.normalize('NFC')) || (m.github && logins.has(m.github.toLowerCase()));
      if (!submitted) {
        rows.push({ week: week.folder, name: m.name, reason: '미제출', amount });
        missing++;
      }
    }
    checked.add(week.folder);
    console.log(`${week.folder}: 미제출 ${missing}명`);
  }
  return renderFines(rows, checked, config.members, config.deposit ?? 0);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const config = JSON.parse(await readFile(CONFIG_PATH, 'utf8'));
  const finesText = await readFile(FINES_PATH, 'utf8').catch(() => '');
  if (process.argv.includes('--settle')) {
    // 책이 끝났을 때 수동으로 실행해요. FINES.md 기준으로 SETTLEMENT.md를 만들어요.
    await writeFile(process.env.SETTLEMENT_PATH ?? 'SETTLEMENT.md', settle(finesText, config));
  } else {
    if (!config.fines.missingNote) console.warn('경고: 미제출 벌금 금액이 0원이에요. study-config.json을 확인하세요.');
    const api = makeApi(process.env.GITHUB_REPOSITORY, process.env.GITHUB_TOKEN);
    await writeFile(FINES_PATH, await run({ api, config, finesText }));
  }
}
