/**
 * AI AUTO FACTORY Phase 1：基盤・ダッシュボード・プロジェクト管理。
 * データはブラウザ内保存。複数端末共有が必要になった段階でD1へ移行する。
 */
import './style.css';

const PHASES = [
  '企画', '要件定義', '基本設計', '詳細設計', 'UI設計',
  'プログラミング', 'コードレビュー', 'テスト', '公開', '保守・改善',
] as const;

type ProjectStatus = '企画中' | '開発中' | 'テスト中' | '公開中' | '停止中';

interface Project {
  id: string;
  name: string;
  idea: string;
  status: ProjectStatus;
  phaseIndex: number;
  deployUrl: string;
  createdAt: string;
  updatedAt: string;
  logs: Array<{ at: string; agent: string; action: string; result: string }>;
}

const STORAGE_KEY = 'ai-auto-factory:projects';

const SEED: Project[] = [
  {
    id: 'japan-travel-map',
    name: 'JAPAN TRAVEL MAP',
    idea: '日本全国の観光・イベント・グルメ・交通・宿泊を一元検索できる観光情報プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-travel-map-eny.pages.dev',
    createdAt: '2026-12-17',
    updatedAt: '2026-12-18',
    logs: [{ at: '2026-12-18', agent: '統括AI', action: 'v1.1追加機能の初期版公開と全体テスト', result: '完了' }],
  },
  {
    id: 'japan-future-lab',
    name: 'JAPAN FUTURE LAB',
    idea: '日本全国の社会問題・地域課題・統計データを可視化し、将来シミュレーションができる公開プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://ideayami.github.io/JAPAN-FUTURE-LAB/',
    createdAt: '2026-12-16',
    updatedAt: '2026-12-18',
    logs: [{ at: '2026-12-18', agent: '統括AI', action: '随時改善の仕組みを設定', result: '完了' }],
  },
];

function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) return parsed as Project[];
    }
  } catch { /* 初期データを使う */ }
  return structuredClone(SEED);
}

function saveProjects(projects: Project[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function el<K extends keyof HTMLElementTagNameMap>(
  tag: K, className = '', text?: string,
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

const app = document.querySelector<HTMLDivElement>('#app');
if (!app) throw new Error('#app が見つかりません');
app.innerHTML = `
  <header class="site-header">
    <div class="site-header-inner">
      <a class="site-logo" href="#/">AI AUTO FACTORY</a>
      <nav class="site-nav" aria-label="メインナビゲーション">
        <a href="#/">ダッシュボード</a>
        <a href="#/new">新規プロジェクト</a>
        <a href="#/about">運用方針</a>
      </nav>
    </div>
  </header>
  <main id="page-root" class="site-main"></main>
  <footer class="site-footer">
    <p>AI AUTO FACTORY — 作りたいものを入力するだけで、AI開発チームが動き出す。</p>
    <p>開発・運用は完全無料。無料枠を超えた場合は処理を停止します。</p>
  </footer>
`;
const root = document.querySelector<HTMLDivElement>('#page-root')!;

function renderDashboard(): void {
  const projects = loadProjects();
  const page = el('section', '');
  page.append(
    el('h1', '', 'ダッシュボード'),
    el('p', 'lead', 'アイデアから企画・設計・開発・テスト・公開まで、AI開発チームの工程を一元管理します。'),
  );
  const stats = el('div', 'card-grid');
  const counts: Array<[string, number]> = [
    ['プロジェクト数', projects.length],
    ['開発中', projects.filter((p) => p.status === '開発中' || p.status === '企画中' || p.status === 'テスト中').length],
    ['公開中', projects.filter((p) => p.status === '公開中').length],
    ['停止中', projects.filter((p) => p.status === '停止中').length],
  ];
  for (const [label, value] of counts) {
    const card = el('article', 'card stat-card');
    card.append(el('p', 'stat-value', String(value)), el('p', 'stat-label', label));
    stats.append(card);
  }
  page.append(stats, el('h2', '', 'プロジェクト一覧'));
  const list = el('div', 'card-grid');
  for (const project of projects) {
    const card = el('article', 'card');
    const link = el('a', 'chip', '詳細を見る');
    link.href = `#/project/${project.id}`;
    card.append(
      el('h3', '', project.name),
      el('p', '', project.idea),
      el('p', 'meta', `状態: ${project.status}／工程: ${PHASES[project.phaseIndex] ?? ''}／更新: ${project.updatedAt}`),
      link,
    );
    list.append(card);
  }
  page.append(list);
  root.replaceChildren(page);
}

function renderNew(): void {
  const page = el('section', '');
  page.append(
    el('h1', '', '新規プロジェクト作成'),
    el('p', 'lead', '作りたいシステムやサービスのアイデアを入力してください。企画・要件定義・設計はAI開発チームが段階的に進めます。'),
  );
  const form = el('form', 'form');
  const nameInput = el('input', 'input');
  nameInput.required = true;
  nameInput.placeholder = 'プロジェクト名（例：全国無料イベント検索）';
  const ideaInput = el('textarea', 'input');
  ideaInput.required = true;
  ideaInput.rows = 5;
  ideaInput.placeholder = '作りたいもの、解決したい問題、想定ユーザー、必須機能など';
  const submit = el('button', 'button', 'プロジェクトを作成');
  submit.type = 'submit';
  const nameLabel = el('label', 'field');
  nameLabel.append(el('span', '', 'プロジェクト名'), nameInput);
  const ideaLabel = el('label', 'field');
  ideaLabel.append(el('span', '', 'アイデア'), ideaInput);
  form.append(nameLabel, ideaLabel, submit);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const projects = loadProjects();
    const today = new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
    const project: Project = {
      id: `project-${Date.now()}`,
      name: nameInput.value.trim(),
      idea: ideaInput.value.trim(),
      status: '企画中',
      phaseIndex: 0,
      deployUrl: '',
      createdAt: today,
      updatedAt: today,
      logs: [{ at: today, agent: '統括AI', action: 'プロジェクト作成・アイデア受付', result: '完了' }],
    };
    projects.unshift(project);
    saveProjects(projects);
    location.hash = `#/project/${project.id}`;
  });
  page.append(form);
  root.replaceChildren(page);
}

function renderProject(id: string): void {
  const projects = loadProjects();
  const project = projects.find((p) => p.id === id);
  const page = el('section', '');
  if (!project) {
    page.append(el('h1', '', 'プロジェクトが見つかりません'));
    root.replaceChildren(page);
    return;
  }
  page.append(
    el('h1', '', project.name),
    el('p', 'lead', project.idea),
    el('p', 'meta', `状態: ${project.status}／作成: ${project.createdAt}／更新: ${project.updatedAt}`),
  );
  if (project.deployUrl) {
    const a = el('a', 'chip', '公開サイトを開く');
    a.href = project.deployUrl;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    page.append(a);
  }
  page.append(el('h2', '', '開発進捗'));
  const progress = el('div', 'card');
  PHASES.forEach((phase, index) => {
    const state = index < project.phaseIndex ? '完了' : index === project.phaseIndex ? '作業中' : '待機中';
    progress.append(el('p', 'meta', `${phase}　${state}`));
  });
  page.append(progress, el('h2', '', 'AI作業ログ'));
  const logs = el('div', 'card');
  for (const log of project.logs) {
    logs.append(el('p', 'meta', `${log.at}／${log.agent}／${log.action}／${log.result}`));
  }
  page.append(logs);
  root.replaceChildren(page);
}

function renderAbout(): void {
  const page = el('section', '');
  page.append(
    el('h1', '', '運用方針'),
    el('p', 'lead', '開発・運用は完全無料です。有料API・従量課金・自動チャージ・クレジットカード登録必須のサービスは採用しません。無料枠を超えた場合は処理を停止して回復を待ちます。'),
    el('p', '', '本番公開、データ削除、破壊的変更、課金リスクのある操作は、ユーザーの承認を必須とします。AIが実行していない処理を完了扱いにしません。'),
    el('p', '', '企画・設計・コード生成は役割別のAI担当が担い、統括AIが検証・テスト・公開・報告を行います。'),
  );
  root.replaceChildren(page);
}

function route(): void {
  const hash = location.hash;
  if (hash.startsWith('#/new')) renderNew();
  else if (hash.startsWith('#/about')) renderAbout();
  else if (hash.startsWith('#/project/')) renderProject(hash.slice('#/project/'.length));
  else renderDashboard();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
