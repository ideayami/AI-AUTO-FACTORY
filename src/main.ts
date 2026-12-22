/**
 * AI AUTO FACTORY：基盤・プロジェクト管理・企画/要件/設計の成果物、タスク・承認・テスト・公開前チェック・保守・無料枠の記録。
 * データはブラウザ内保存。複数端末共有が必要になった段階でD1へ移行する。
 */
import './style.css';

const PHASES = [
  '企画', '要件定義', '基本設計', '詳細設計', 'UI設計',
  'プログラミング', 'コードレビュー', 'テスト', '公開', '保守・改善',
] as const;

const PUBLISH_CHECKS = ['ビルド成功', 'テスト成功', '必須機能の動作確認', 'セキュリティ確認', '秘密情報の漏えい確認', '公開先の無料利用条件確認'] as const;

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
  documents?: Array<{ type: string; title: string; content: string; createdAt: string; updatedAt?: string }>;
  tasks?: Array<{ title: string; agent: string; priority: string; status: string; dueDate?: string }>;
  approvals?: Array<{ id: string; type: string; title: string; status: '待機中' | '承認済み' | '却下'; createdAt: string; decidedAt?: string }>;
  tests?: Array<{ at: string; type: string; status: string; report: string }>;
  publishChecks?: Record<string, boolean>;
  maintenance?: Array<{ at: string; type: string; title: string; status: string }>;
  usageLimits?: Array<{ id: string; service: string; limitNote: string; usedNote: string; resetAt: string; status: string; updatedAt: string }>;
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
    deployUrl: 'https://japan-future-lab.pages.dev',
    createdAt: '2026-12-16',
    updatedAt: '2026-12-18',
    logs: [{ at: '2026-12-18', agent: '統括AI', action: '随時改善の仕組みを設定', result: '完了' }],
  },
  {
    id: 'ai-auto-factory',
    name: 'AI AUTO FACTORY',
    idea: 'アイデアから企画・設計・開発・テスト・公開・保守までを一元管理するAI自動開発プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://ai-auto-factory.pages.dev',
    createdAt: '2026-12-18',
    updatedAt: '2026-12-23',
    logs: [
      { at: '2026-12-23', agent: '統括AI', action: '進捗レポート書き出し・タスク編集・7日以内の期限集約を追加', result: '完了' },
      { at: '2026-12-22', agent: '統括AI', action: 'JSON読み込みの上書き確認・プロジェクト複製・工程別集計を追加', result: '完了' },
      { at: '2026-12-21', agent: '統括AI', action: '33プロジェクト公開サイト実測を最新化し、実測一覧の並び替え・CSV保存を追加', result: '完了' },
      { at: '2026-12-20', agent: '統括AI', action: '全件バックアップ書き出し・タスク期限・テスト/無料枠記録の削除を公開', result: '完了' },
      { at: '2026-12-20', agent: '統括AI', action: '設定画面・テンプレート・検索拡張を公開', result: '完了' },
    ],
  },
  {
    id: 'japan-safety-network',
    name: 'JAPAN SAFETY NETWORK',
    idea: '日本全国の防災・生活安全情報を統合する情報プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-safety-network.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'v2.0設計統合とMVP公開', result: '完了' }],
  },
  {
    id: 'japan-agri-intelligence',
    name: 'JAPAN AGRI INTELLIGENCE',
    idea: '日本全国の農業情報を統合する農業経営支援プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-agri-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-business-hub',
    name: 'JAPAN BUSINESS HUB',
    idea: '日本全国の企業・事業者情報を統合するビジネス情報プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-business-hub.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-industry-link',
    name: 'JAPAN INDUSTRY LINK',
    idea: '日本全国の工場・製造企業・加工技術・設備を統合する産業ネットワークプラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-industry-link.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-work-network',
    name: 'JAPAN WORK NETWORK',
    idea: '日本全国の求人・企業・スキル・職業訓練を統合する雇用情報プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-work-network.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-startup-engine',
    name: 'JAPAN STARTUP ENGINE',
    idea: '日本全国の起業家・支援制度・投資家・メンターをつなぐ起業支援プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-startup-engine.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-learning-os',
    name: 'JAPAN LEARNING OS',
    idea: '日本全国の学習・教育・スキル開発を支援する学習プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-learning-os.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-tech-discovery',
    name: 'JAPAN TECH DISCOVERY',
    idea: '日本全国の技術・研究・特許・論文を横断検索できる情報プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-tech-discovery.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'skill-passport-japan',
    name: 'SKILL PASSPORT JAPAN',
    idea: '個人のスキル・資格・学習履歴・実績を一元管理するプラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://skill-passport-japan.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-energy-intelligence',
    name: 'JAPAN ENERGY INTELLIGENCE',
    idea: '日本全国のエネルギー公開情報を横断検索・分析できるプラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-energy-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-eco-intelligence',
    name: 'JAPAN ECO INTELLIGENCE',
    idea: '日本全国の環境情報を検索・閲覧・分析できるプラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-eco-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-resource-loop',
    name: 'JAPAN RESOURCE LOOP',
    idea: '不要資源と必要資源をつなぐ全国資源循環ネットワーク',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-resource-loop.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-living-map',
    name: 'JAPAN LIVING MAP',
    idea: '日本全国の生活情報を集約する生活情報プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-living-map.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-care-network',
    name: 'JAPAN CARE NETWORK',
    idea: '日本全国の医療・介護・福祉情報を統合する生活支援プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-care-network.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-civic-connect',
    name: 'JAPAN CIVIC CONNECT',
    idea: '市民の声を地域の改善につなげる市民参加プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-civic-connect.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-culture-archive',
    name: 'JAPAN CULTURE ARCHIVE',
    idea: '全国文化・歴史・芸術・伝統文化アーカイブ',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-culture-archive.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-logistics-intelligence',
    name: 'JAPAN LOGISTICS INTELLIGENCE',
    idea: '全国の物流・倉庫・輸送・配送・共同配送を統合する物流プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-logistics-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-data-commons',
    name: 'JAPAN DATA COMMONS',
    idea: '全国統合データ基盤・データ連携プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-data-commons.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-mobility-network',
    name: 'JAPAN MOBILITY NETWORK',
    idea: '全国交通・移動情報ネットワーク',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-mobility-network.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-infrastructure-intelligence',
    name: 'JAPAN INFRASTRUCTURE INTELLIGENCE',
    idea: '全国インフラ情報・維持管理インテリジェンス',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-infrastructure-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-housing-network',
    name: 'JAPAN HOUSING NETWORK',
    idea: '全国住宅・住まい情報ネットワーク',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-housing-network.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-finance-intelligence',
    name: 'JAPAN FINANCE INTELLIGENCE',
    idea: '全国企業・地域経済・金融・補助金・資金調達情報分析プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-finance-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-water-intelligence',
    name: 'JAPAN WATER INTELLIGENCE',
    idea: '全国水資源・河川・水道・水質・上下水道・渇水情報統合プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-water-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-food-network',
    name: 'JAPAN FOOD NETWORK',
    idea: '全国生産・食品加工・流通・販売・消費統合プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-food-network.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-tourism-economy',
    name: 'JAPAN TOURISM ECONOMY',
    idea: '全国観光経済・地域経済分析プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-tourism-economy.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-trade-intelligence',
    name: 'JAPAN TRADE INTELLIGENCE',
    idea: '全国貿易・国際取引・海外市場分析プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-trade-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-marine-intelligence',
    name: 'JAPAN MARINE INTELLIGENCE',
    idea: '全国水産業・漁業・養殖業・海洋資源インテリジェンスプラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-marine-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-cyber-intelligence',
    name: 'JAPAN CYBER INTELLIGENCE',
    idea: '全国サイバーセキュリティ・脅威情報統合プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-cyber-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-consumer-intelligence',
    name: 'JAPAN CONSUMER INTELLIGENCE',
    idea: '全国消費者保護・商品安全情報統合プラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-consumer-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
  {
    id: 'japan-space-intelligence',
    name: 'JAPAN SPACE INTELLIGENCE',
    idea: '全国宇宙産業・衛星・宇宙開発インテリジェンスプラットフォーム',
    status: '公開中',
    phaseIndex: 9,
    deployUrl: 'https://japan-space-intelligence.pages.dev',
    createdAt: '2026-12-20',
    updatedAt: '2026-12-21',
    logs: [{ at: '2026-12-20', agent: '統括AI', action: 'MVP初期版を公開', result: '完了' }],
  },
];

// 実データ: 管理対象33プロジェクトの公開サイト実測（2026-12-21 12:29 JST測定）。
// 出典は各行の公開URLそのもの。トップページHTMLと、そこから参照されるJS/CSSの
// 応答バイト数を測定した値で、別途読み込むデータファイルの容量は含まない。
// 自プロジェクトの公開情報の実測値であり、外部データの転載ではない。
const SITE_MEASUREMENTS = [
  { name: "JAPAN TRAVEL MAP", url: "https://japan-travel-map-eny.pages.dev", status: 200, title: "JAPAN TRAVEL MAP | 日本全国お出かけ・観光情報", htmlBytes: 1465, jsBytes: 119561, cssBytes: 14964 },
  { name: "JAPAN FUTURE LAB", url: "https://japan-future-lab.pages.dev", status: 200, title: "JAPAN FUTURE LAB", htmlBytes: 923, jsBytes: 46309, cssBytes: 9031 },
  { name: "AI AUTO FACTORY", url: "https://ai-auto-factory.pages.dev", status: 200, title: "AI AUTO FACTORY | AI自動開発工場", htmlBytes: 927, jsBytes: 61054, cssBytes: 2321 },
  { name: "JAPAN SAFETY NETWORK", url: "https://japan-safety-network.pages.dev", status: 200, title: "JAPAN SAFETY NETWORK | 全国防災・生活安全情報ネットワーク", htmlBytes: 945, jsBytes: 34028, cssBytes: 3552 },
  { name: "JAPAN AGRI INTELLIGENCE", url: "https://japan-agri-intelligence.pages.dev", status: 200, title: "JAPAN AGRI INTELLIGENCE | 全国農業情報統合・農業経営支援プラットフォーム", htmlBytes: 954, jsBytes: 26861, cssBytes: 2534 },
  { name: "JAPAN BUSINESS HUB", url: "https://japan-business-hub.pages.dev", status: 200, title: "JAPAN BUSINESS HUB | 全国企業・事業者情報統合プラットフォーム", htmlBytes: 959, jsBytes: 31987, cssBytes: 2506 },
  { name: "JAPAN INDUSTRY LINK", url: "https://japan-industry-link.pages.dev", status: 200, title: "JAPAN INDUSTRY LINK | 全国製造業・産業ネットワーク総合プラットフォーム", htmlBytes: 982, jsBytes: 25424, cssBytes: 2506 },
  { name: "JAPAN WORK NETWORK", url: "https://japan-work-network.pages.dev", status: 200, title: "JAPAN WORK NETWORK | 全国雇用・仕事マッチングネットワーク", htmlBytes: 965, jsBytes: 36081, cssBytes: 2560 },
  { name: "JAPAN STARTUP ENGINE", url: "https://japan-startup-engine.pages.dev", status: 200, title: "JAPAN STARTUP ENGINE | 全国スタートアップ・起業支援ネットワーク", htmlBytes: 981, jsBytes: 40660, cssBytes: 2560 },
  { name: "JAPAN LEARNING OS", url: "https://japan-learning-os.pages.dev", status: 200, title: "JAPAN LEARNING OS | 全国学習・教育プラットフォーム", htmlBytes: 939, jsBytes: 26232, cssBytes: 2560 },
  { name: "JAPAN TECH DISCOVERY", url: "https://japan-tech-discovery.pages.dev", status: 200, title: "JAPAN TECH DISCOVERY | 全国技術・研究・イノベーション情報ネットワーク", htmlBytes: 978, jsBytes: 31899, cssBytes: 2938 },
  { name: "SKILL PASSPORT JAPAN", url: "https://skill-passport-japan.pages.dev", status: 200, title: "SKILL PASSPORT JAPAN | 全国スキル・資格・実績証明プラットフォーム", htmlBytes: 966, jsBytes: 35857, cssBytes: 2725 },
  { name: "JAPAN ENERGY INTELLIGENCE", url: "https://japan-energy-intelligence.pages.dev", status: 200, title: "JAPAN ENERGY INTELLIGENCE | 全国エネルギー情報・需給・再生可能エネルギー分析ネットワーク", htmlBytes: 1006, jsBytes: 38424, cssBytes: 3166 },
  { name: "JAPAN ECO INTELLIGENCE", url: "https://japan-eco-intelligence.pages.dev", status: 200, title: "JAPAN ECO INTELLIGENCE | 全国環境・気候変動・自然資源情報ネットワーク", htmlBytes: 964, jsBytes: 52505, cssBytes: 3249 },
  { name: "JAPAN RESOURCE LOOP", url: "https://japan-resource-loop.pages.dev", status: 200, title: "JAPAN RESOURCE LOOP | 全国資源循環・リユース・リサイクルネットワーク", htmlBytes: 949, jsBytes: 42431, cssBytes: 3013 },
  { name: "JAPAN LIVING MAP", url: "https://japan-living-map.pages.dev", status: 200, title: "JAPAN LIVING MAP | 全国生活情報・地域サービス統合マップ", htmlBytes: 649, jsBytes: 31322, cssBytes: 2513 },
  { name: "JAPAN CARE NETWORK", url: "https://japan-care-network.pages.dev", status: 200, title: "JAPAN CARE NETWORK | 全国医療・介護・福祉・生活支援ネットワーク", htmlBytes: 962, jsBytes: 42024, cssBytes: 3371 },
  { name: "JAPAN CIVIC CONNECT", url: "https://japan-civic-connect.pages.dev", status: 200, title: "JAPAN CIVIC CONNECT | 全国市民参加・行政協働・地域課題解決ネットワーク", htmlBytes: 958, jsBytes: 58738, cssBytes: 3122 },
  { name: "JAPAN CULTURE ARCHIVE", url: "https://japan-culture-archive.pages.dev", status: 200, title: "JAPAN CULTURE ARCHIVE | 全国文化・歴史・芸術・伝統文化アーカイブ", htmlBytes: 947, jsBytes: 38411, cssBytes: 2967 },
  { name: "JAPAN LOGISTICS INTELLIGENCE", url: "https://japan-logistics-intelligence.pages.dev", status: 200, title: "JAPAN LOGISTICS INTELLIGENCE | 全国物流・輸送・倉庫・サプライチェーン統合プラットフォーム", htmlBytes: 1009, jsBytes: 41417, cssBytes: 2506 },
  { name: "JAPAN DATA COMMONS", url: "https://japan-data-commons.pages.dev", status: 200, title: "JAPAN DATA COMMONS | 全国統合データ基盤・データ連携プラットフォーム", htmlBytes: 950, jsBytes: 414338, cssBytes: 2676 },
  { name: "JAPAN MOBILITY NETWORK", url: "https://japan-mobility-network.pages.dev", status: 200, title: "JAPAN MOBILITY NETWORK | 全国交通・移動情報ネットワーク", htmlBytes: 934, jsBytes: 43303, cssBytes: 2591 },
  { name: "JAPAN INFRASTRUCTURE INTELLIGENCE", url: "https://japan-infrastructure-intelligence.pages.dev", status: 200, title: "JAPAN INFRASTRUCTURE INTELLIGENCE | 全国インフラ情報・維持管理インテリジェンス", htmlBytes: 1010, jsBytes: 46226, cssBytes: 3820 },
  { name: "JAPAN HOUSING NETWORK", url: "https://japan-housing-network.pages.dev", status: 200, title: "JAPAN HOUSING NETWORK | 全国住宅・住まい情報ネットワーク", htmlBytes: 1013, jsBytes: 76433, cssBytes: 3035 },
  { name: "JAPAN FINANCE INTELLIGENCE", url: "https://japan-finance-intelligence.pages.dev", status: 200, title: "JAPAN FINANCE INTELLIGENCE | 全国企業・地域経済・金融・補助金・資金調達情報分析プラットフォーム", htmlBytes: 1141, jsBytes: 40881, cssBytes: 2927 },
  { name: "JAPAN WATER INTELLIGENCE", url: "https://japan-water-intelligence.pages.dev", status: 200, title: "JAPAN WATER INTELLIGENCE | 全国水資源・河川・水道・水質・上下水道・渇水情報統合プラットフォーム", htmlBytes: 1076, jsBytes: 47979, cssBytes: 3432 },
  { name: "JAPAN FOOD NETWORK", url: "https://japan-food-network.pages.dev", status: 200, title: "JAPAN FOOD NETWORK | 全国生産・食品加工・流通・販売・消費統合プラットフォーム", htmlBytes: 965, jsBytes: 45679, cssBytes: 2730 },
  { name: "JAPAN TOURISM ECONOMY", url: "https://japan-tourism-economy.pages.dev", status: 200, title: "JAPAN TOURISM ECONOMY | 全国観光経済・地域経済分析プラットフォーム", htmlBytes: 1004, jsBytes: 38858, cssBytes: 3333 },
  { name: "JAPAN TRADE INTELLIGENCE", url: "https://japan-trade-intelligence.pages.dev", status: 200, title: "JAPAN TRADE INTELLIGENCE | 全国貿易・国際取引・海外市場分析プラットフォーム", htmlBytes: 965, jsBytes: 35294, cssBytes: 3009 },
  { name: "JAPAN MARINE INTELLIGENCE", url: "https://japan-marine-intelligence.pages.dev", status: 200, title: "JAPAN MARINE INTELLIGENCE | 全国水産業・漁業・養殖業・海洋資源インテリジェンスプラットフォーム", htmlBytes: 1045, jsBytes: 34070, cssBytes: 3143 },
  { name: "JAPAN CYBER INTELLIGENCE", url: "https://japan-cyber-intelligence.pages.dev", status: 200, title: "JAPAN CYBER INTELLIGENCE | 全国サイバーセキュリティ・脅威情報統合プラットフォーム", htmlBytes: 995, jsBytes: 54494, cssBytes: 3446 },
  { name: "JAPAN CONSUMER INTELLIGENCE", url: "https://japan-consumer-intelligence.pages.dev", status: 200, title: "JAPAN CONSUMER INTELLIGENCE | 全国消費者保護・商品安全情報統合プラットフォーム", htmlBytes: 1032, jsBytes: 67835, cssBytes: 2944 },
  { name: "JAPAN SPACE INTELLIGENCE", url: "https://japan-space-intelligence.pages.dev", status: 200, title: "JAPAN SPACE INTELLIGENCE | 全国宇宙産業・衛星・宇宙開発インテリジェンスプラットフォーム", htmlBytes: 1050, jsBytes: 71675, cssBytes: 2944 },
] as const;
const SITE_MEASURED_AT = '2026-12-21 12:29 JST';

function loadProjects(): Project[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as unknown;
      if (Array.isArray(parsed)) {
        const stored = parsed as Project[];
        for (const seed of SEED) {
          const existing = stored.find((p) => p.id === seed.id);
          if (!existing) { stored.push(structuredClone(seed)); continue; }
          // 既存の保存データにも最新の公開情報（公開URL・更新日・実行ログ）を取り込む。
          // 成果物・タスクなど利用者が編集した詳細は上書きしない。
          if (seed.deployUrl) existing.deployUrl = seed.deployUrl;
          if ((existing.updatedAt ?? '') < seed.updatedAt) existing.updatedAt = seed.updatedAt;
          existing.logs = existing.logs ?? [];
          for (const log of seed.logs ?? []) {
            if (!existing.logs.some((l) => l.at === log.at && l.action === log.action)) existing.logs.unshift(structuredClone(log));
          }
        }
        return stored;
      }
    }
  } catch { /* 初期データを使う */ }
  return structuredClone(SEED);
}

function saveProjects(projects: Project[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
}

function downloadFile(filename: string, content: string, type = 'text/plain;charset=utf-8'): void {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  URL.revokeObjectURL(url);
}

const API_BASE = 'https://ai-auto-factory-api.ideayami1021-292.workers.dev';
// 共有保存の読み取りは無料枠（アカウント共通）を消費するため、短時間は再取得しない。
const SHARED_CACHE_TTL_MS = 5 * 60_000;
interface SharedProject { name: string; idea: string; status: string; created_at: string }
let sharedCache: { at: number; items: SharedProject[] } | null = null;
const STORAGE_NOTICE = '保存先について: 新規プロジェクトは共有保存（サーバー）にも登録され、複数端末で確認できます。詳細な成果物・タスク等はこのブラウザ内に保存されます。入力だけで開発が自動開始することはありません。';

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
        <a href="#/settings">設定</a>
        <a href="#/templates">テンプレート</a>
        <a href="#/data">実データ</a>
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


function todayJst(): string {
  return new Date(Date.now() + 9 * 3600_000).toISOString().slice(0, 10);
}

function dateAfterJst(days: number): string {
  return new Date(Date.now() + (9 * 3600 + days * 86400) * 1000).toISOString().slice(0, 10);
}

// このブラウザ内に記録された内容だけから進捗レポートを作る。
// 記録されていない作業や共有保存側の状態は推測して書かない。
function buildProgressReport(project: Project): string {
  const tasks = project.tasks ?? [];
  const openTasks = tasks.filter((t) => t.status !== '完了');
  const waitingApprovals = (project.approvals ?? []).filter((a) => a.status === '待機中');
  const openMaintenance = (project.maintenance ?? []).filter((m) => m.status !== '完了');
  const checksDone = PUBLISH_CHECKS.filter((c) => project.publishChecks?.[c]).length;
  const lines = [
    `# ${project.name} 進捗レポート`,
    '',
    `- 作成日: ${todayJst()}`,
    `- 状態: ${project.status}／工程: ${PHASES[project.phaseIndex] ?? '未設定'}`,
    `- 作成: ${project.createdAt}／更新: ${project.updatedAt}`,
    `- 公開URL: ${project.deployUrl || '未公開（記録なし）'}`,
    `- 概要: ${project.idea}`,
    '',
    '## 集計（このブラウザ内の記録）',
    '',
    `- 成果物: ${(project.documents ?? []).length}件`,
    `- 開発タスク: 全${tasks.length}件／完了${tasks.length - openTasks.length}件／未完了${openTasks.length}件`,
    `- 承認待ち: ${waitingApprovals.length}件（承認しても処理は自動実行されません）`,
    `- テスト結果の記録: ${(project.tests ?? []).length}件`,
    `- 公開前チェック: ${checksDone}／${PUBLISH_CHECKS.length} 完了`,
    `- 未完了の保守項目: ${openMaintenance.length}件`,
    `- 無料枠の記録: ${(project.usageLimits ?? []).length}件（手動記録であり、実測値ではありません）`,
    '',
    '## 未完了タスク',
    '',
    ...(openTasks.length > 0
      ? openTasks.map((t) => `- [${t.status}] ${t.title}（担当: ${t.agent}／優先度: ${t.priority}${t.dueDate ? `／期限: ${t.dueDate}` : ''}）`)
      : ['- 記録なし']),
    '',
    '## 承認待ち',
    '',
    ...(waitingApprovals.length > 0
      ? waitingApprovals.map((a) => `- ${a.type}「${a.title}」（${a.createdAt}依頼）`)
      : ['- 記録なし']),
    '',
    '## 最近のテスト結果（最大5件）',
    '',
    ...((project.tests ?? []).length > 0
      ? (project.tests ?? []).slice(0, 5).map((t) => `- ${t.at}／${t.type}／${t.status}／${t.report}`)
      : ['- 記録なし']),
    '',
    '## 未完了の保守項目',
    '',
    ...(openMaintenance.length > 0
      ? openMaintenance.map((m) => `- ${m.type}「${m.title}」（${m.status}／${m.at}）`)
      : ['- 記録なし']),
    '',
    '## 最近の作業ログ（最大10件）',
    '',
    ...(project.logs.length > 0
      ? project.logs.slice(0, 10).map((l) => `- ${l.at}／${l.agent}／${l.action}／${l.result}`)
      : ['- 記録なし']),
    '',
    '※ このレポートはこのブラウザ内に保存された記録から作成しています。共有保存側のデータや、記録されていない作業は含まれません。',
    '',
  ];
  return lines.join('\n');
}

function generateDocuments(project: Project): NonNullable<Project['documents']> {
  const date = todayJst();
  return [
    {
      type: '企画書', title: `${project.name} 企画書`, createdAt: date,
      content: `■ サービス概要\n${project.idea}\n\n■ 想定ユーザー\nアイデア入力内容から整理する（要確認）。\n\n■ 必要機能（MVP候補）\n・アイデアの核となる検索・登録・表示機能\n・管理・承認機能\n\n■ 差別化ポイント\n類似サービス調査は事実と推測を分けて別途記録する。\n\n■ 収益化の検討\n将来的な検討事項。導入前に規約・費用・法的要件を確認する。`,
    },
    {
      type: '要件定義書', title: `${project.name} 要件定義書`, createdAt: date,
      content: `■ 機能要件\n${project.idea}\n\n■ 非機能要件\n・完全無料運用（有料API・従量課金・自動チャージなし）\n・無料枠超過時は停止\n・スマホ・PC両対応\n\n■ セキュリティ要件\n・入力値検証、XSS対策、秘密情報の非公開\n・本番公開・削除・破壊的変更は承認必須\n\n■ 受け入れ条件\n・主要導線が実際に動作すること\n・テストを通してから公開すること`,
    },
    {
      type: '設計書', title: `${project.name} 設計書`, createdAt: date,
      content: `■ システム構成\n統括AIが工程を管理し、企画・設計・開発・レビュー・テスト担当AIが役割分担する。\n\n■ 技術方針\n無料枠の範囲で構築する。採用サービスは導入前に公式情報で無料条件を確認する。\n\n■ DB・API\n必要になった段階で設計し、秘密情報はフロントエンドに埋め込まない。\n\n■ テスト方針\n自動テストと実ブラウザ確認を通してから公開する。`,
    },
  ];
}

function generateTasks(): NonNullable<Project['tasks']> {
  return [
    { title: '企画書の確認・修正', agent: '企画AI', priority: '高', status: '待機中' },
    { title: '要件定義の確定', agent: '要件定義AI', priority: '高', status: '待機中' },
    { title: 'システム・DB・API設計', agent: '設計AI', priority: '高', status: '待機中' },
    { title: 'UI・UX設計', agent: 'UI設計AI', priority: '中', status: '待機中' },
    { title: 'MVP実装', agent: '開発AI', priority: '高', status: '待機中' },
    { title: 'コードレビュー', agent: 'レビューAI', priority: '中', status: '待機中' },
    { title: '自動テスト・動作確認', agent: 'テストAI', priority: '高', status: '待機中' },
    { title: '公開前チェックと承認', agent: '統括AI', priority: '高', status: '待機中' },
  ];
}

function renderDashboard(): void {
  const projects = loadProjects();
  const page = el('section', '');
  page.append(
    el('h1', '', 'ダッシュボード'),
    el('p', 'lead', 'アイデアから企画・設計・開発・テスト・公開まで、AI開発チームの工程を一元管理します。'),
  );
  const notice = el('div', 'card notice');
  notice.append(el('p', '', STORAGE_NOTICE));
  const importLabel = el('label', 'field');
  const importInput = el('input', 'input');
  importInput.type = 'file'; importInput.accept = 'application/json,.json';
  importInput.addEventListener('change', async () => {
    const file = importInput.files?.[0]; if (!file) return;
    try {
      const parsed = JSON.parse(await file.text()) as unknown;
      const incoming = (Array.isArray(parsed) ? parsed : [parsed]) as Project[];
      const valid = incoming.filter((x) => x && typeof x.id === 'string' && typeof x.name === 'string' && typeof x.idea === 'string');
      if (valid.length === 0) throw new Error('invalid');
      const current = loadProjects();
      const overwriteCount = valid.filter((item) => current.some((x) => x.id === item.id)).length;
      const newCount = valid.length - overwriteCount;
      // 同じIDの既存プロジェクトは上書きになるため、件数を提示して確認してから読み込む。
      if (!window.confirm(`JSONを読み込みます。新規追加: ${newCount}件／既存プロジェクトの上書き: ${overwriteCount}件。上書きされたブラウザ内の記録は元に戻せません。続けますか？`)) {
        notice.append(el('p', 'meta', '読み込みを中止しました。既存のデータは変更されていません。'));
        importInput.value = '';
        return;
      }
      for (const item of valid) {
        const i = current.findIndex((x) => x.id === item.id);
        if (i >= 0) current[i] = item; else current.unshift(item);
      }
      saveProjects(current); renderDashboard();
    } catch { notice.append(el('p', 'meta', '読み込みに失敗しました。書き出したJSONファイルを選んでください。')); }
  });
  importLabel.append(el('span', '', 'プロジェクトJSONを読み込む'), importInput);
  const exportAll = el('button', 'button secondary', '全プロジェクトJSONを書き出す（バックアップ）');
  exportAll.type = 'button';
  exportAll.addEventListener('click', () => {
    downloadFile(`ai-auto-factory-backup-${todayJst()}.json`, JSON.stringify(loadProjects(), null, 2), 'application/json');
  });
  notice.append(importLabel, exportAll,
    el('p', 'meta', 'バックアップはこのブラウザ内の全プロジェクト（成果物・タスク・ログ含む）の控えです。上の読み込みで復元できます。共有保存側のデータは含まれません。'));
  page.append(notice);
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
  page.append(stats, el('h2', '', '工程別のプロジェクト数'));
  const phaseCard = el('div', 'card');
  PHASES.forEach((phase, index) => {
    const count = projects.filter((p) => p.phaseIndex === index).length;
    phaseCard.append(el('p', 'meta', `${phase}：${count}件`));
  });
  phaseCard.append(el('p', 'meta', '工程は各プロジェクト詳細の「プロジェクト編集」で変更できます。'));
  page.append(phaseCard, el('h2', '', '対応が必要な項目'));
  const attention = el('div', 'card');
  const attentionItems: Array<{ project: Project; text: string }> = [];
  for (const p of projects) {
    for (const ap of p.approvals ?? []) {
      if (ap.status === '待機中') attentionItems.push({ project: p, text: `承認待ち：${ap.type}「${ap.title}」（${ap.createdAt}依頼）` });
    }
    for (const t of p.tests ?? []) {
      if (t.status === '失敗' || t.status === '一部失敗' || t.status === '実行不能') {
        attentionItems.push({ project: p, text: `テスト${t.status}：${t.type}（${t.at}）${t.report}` });
      }
    }
    for (const u of p.usageLimits ?? []) {
      if (u.status !== '余裕あり') attentionItems.push({ project: p, text: `無料枠「${u.service}」が${u.status}（手動記録）` });
    }
    for (const task of p.tasks ?? []) {
      if (task.status === '完了') continue;
      if (task.dueDate && task.dueDate < todayJst()) {
        attentionItems.push({ project: p, text: `期限切れタスク：「${task.title}」（期限: ${task.dueDate}／担当: ${task.agent}／${task.status}）` });
      } else if (task.dueDate === todayJst()) {
        attentionItems.push({ project: p, text: `本日期限のタスク：「${task.title}」（担当: ${task.agent}／${task.status}）` });
      } else if (task.dueDate && task.dueDate <= dateAfterJst(7)) {
        attentionItems.push({ project: p, text: `期限が近いタスク（7日以内）：「${task.title}」（期限: ${task.dueDate}／担当: ${task.agent}／${task.status}）` });
      } else if (task.priority === '高') {
        attentionItems.push({ project: p, text: `優先度・高の未完了タスク：「${task.title}」（担当: ${task.agent}／${task.status}${task.dueDate ? `／期限: ${task.dueDate}` : ''}）` });
      }
    }
    for (const m of p.maintenance ?? []) {
      if (m.status !== '完了') attentionItems.push({ project: p, text: `保守項目：${m.type}「${m.title}」（${m.status}）` });
    }
  }
  if (attentionItems.length === 0) {
    attention.append(el('p', '', '対応が必要な項目はありません（承認待ち・テスト失敗・無料枠の注意・期限切れ/本日期限/7日以内に期限/優先度高の未完了タスク・未完了の保守項目）。'));
  }
  for (const item of attentionItems.slice(0, 20)) {
    const row = el('p', 'meta');
    const link = el('a', '', item.project.name);
    link.href = `#/project/${item.project.id}`;
    row.append(link, document.createTextNode(`／${item.text}`));
    attention.append(row);
  }
  if (attentionItems.length > 20) {
    attention.append(el('p', 'meta', `ほか${attentionItems.length - 20}件あります。各プロジェクト詳細で確認してください。`));
  }
  page.append(attention, el('h2', '', 'プロジェクト一覧（複数プロジェクト管理）'));
  const filterRow = el('div', 'row');
  const searchInput = el('input', 'input');
  searchInput.placeholder = 'プロジェクト名・アイデア・タスク・成果物で検索';
  const statusFilter = el('select', 'input inline-input');
  for (const st of ['すべて', '企画中', '開発中', 'テスト中', '公開中', '停止中']) {
    const opt = el('option', '', st); opt.value = st; statusFilter.append(opt);
  }
  const sortSelect = el('select', 'input inline-input');
  for (const st of ['更新日順', '名前順', '作成日順']) {
    const opt = el('option', '', st); opt.value = st; sortSelect.append(opt);
  }
  sortSelect.setAttribute('aria-label', '並び順');
  filterRow.append(searchInput, statusFilter, sortSelect);
  page.append(filterRow);
  const list = el('div', 'card-grid');
  const renderList = (): void => {
    list.replaceChildren();
    const q = searchInput.value.trim();
    const filtered = projects.filter((p) =>
      (statusFilter.value === 'すべて' || p.status === statusFilter.value) &&
      (q === '' || p.name.includes(q) || p.idea.includes(q)
        || (p.tasks ?? []).some((t) => t.title.includes(q))
        || Object.values(p.documents ?? {}).some((d) => d.title.includes(q) || d.content.includes(q))
        || p.logs.some((l) => l.action.includes(q))))
      .sort((a, b) => sortSelect.value === '名前順' ? a.name.localeCompare(b.name, 'ja')
        : sortSelect.value === '作成日順' ? b.createdAt.localeCompare(a.createdAt)
        : b.updatedAt.localeCompare(a.updatedAt));
    if (filtered.length === 0) list.append(el('p', '', '条件に合うプロジェクトがありません。'));
    for (const project of filtered) {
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
  };
  searchInput.addEventListener('input', renderList);
  sortSelect.addEventListener('change', renderList);
  statusFilter.addEventListener('change', renderList);
  renderList();
  page.append(list, el('h2', '', '最近の作業履歴'));
  const history = el('div', 'card');
  const allLogs = projects.flatMap((p) => p.logs.map((log) => ({ ...log, project: p.name })))
    .sort((a, b) => b.at.localeCompare(a.at)).slice(0, 10);
  for (const log of allLogs) {
    history.append(el('p', 'meta', `${log.at}／${log.project}／${log.agent}／${log.action}／${log.result}`));
  }
  if (allLogs.length === 0) history.append(el('p', '', '作業履歴はまだありません。'));
  page.append(history, el('h2', '', '共有保存のプロジェクト'));
  const shared = el('div', 'card');
  page.append(shared);
  const renderShared = (items: SharedProject[], note: string): void => {
    shared.replaceChildren(el('p', 'meta', note));
    if (items.length === 0) shared.append(el('p', '', '共有保存のプロジェクトはまだありません。'));
    for (const item of items) {
      shared.append(el('p', 'meta', `${item.name}／${item.status}／${item.created_at}／${item.idea}`));
    }
    const reload = el('button', 'button secondary', '共有保存を再読み込み');
    reload.type = 'button';
    reload.addEventListener('click', () => { sharedCache = null; void loadShared(); });
    shared.append(reload);
  };
  const loadShared = async (): Promise<void> => {
    if (sharedCache && Date.now() - sharedCache.at < SHARED_CACHE_TTL_MS) {
      renderShared(sharedCache.items, '無料枠保護のため、5分以内に取得した結果を表示しています。最新を確認する場合は再読み込みしてください。');
      return;
    }
    shared.replaceChildren(el('p', 'meta', '共有保存から読み込み中です。'));
    try {
      const res = await fetch(`${API_BASE}/api/projects`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json() as { projects?: SharedProject[] };
      sharedCache = { at: Date.now(), items: data.projects ?? [] };
      renderShared(sharedCache.items, '共有保存から取得しました。');
    } catch {
      shared.replaceChildren(el('p', '', '共有保存を読み込めませんでした。無料枠の上限に達している可能性もあります。有料へは切り替えず、時間をおいて再読み込みしてください。'));
      const reload = el('button', 'button secondary', '共有保存を再読み込み');
      reload.type = 'button';
      reload.addEventListener('click', () => { void loadShared(); });
      shared.append(reload);
    }
  };
  void loadShared();
  root.replaceChildren(page);
}

function renderNew(): void {
  const page = el('section', '');
  page.append(
    el('h1', '', '新規プロジェクト作成'),
    el('p', 'lead', '作りたいシステムやサービスのアイデアを入力してください。作成後はプロジェクト詳細で企画書・要件定義書・設計書と開発タスクを作成できます。入力だけで開発が自動開始することはありません。'),
    el('p', 'card notice', STORAGE_NOTICE),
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
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    submit.textContent = '作成中です…';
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
    try {
      const res = await fetch(`${API_BASE}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: project.name, idea: project.idea }),
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      project.logs.unshift({ at: today, agent: '統括AI', action: '共有保存へプロジェクトを登録', result: '完了' });
      sharedCache = null;
    } catch {
      // 失敗を成功扱いにしない。ブラウザ内保存のみであることをログに残す。
      project.logs.unshift({ at: today, agent: '統括AI', action: '共有保存への登録に失敗（このブラウザ内のみ保存。無料枠上限の可能性あり）', result: '失敗・停止' });
    }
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
  const exportBtn = el('button', 'button secondary', 'プロジェクトJSONを書き出す');
  exportBtn.type = 'button';
  exportBtn.addEventListener('click', () => downloadFile(`${project.id}.json`, JSON.stringify(project, null, 2), 'application/json'));
  const duplicateBtn = el('button', 'button secondary', 'このプロジェクトを複製');
  duplicateBtn.type = 'button';
  duplicateBtn.addEventListener('click', () => {
    // 成果物・タスクは引き継ぐが、承認・テスト結果・公開前チェック・保守・無料枠の記録は
    // 複製先では未実施として引き継がない（実施していない処理を完了扱いにしないため）。
    if (!window.confirm(`「${project.name}」を複製しますか？成果物とタスクを引き継ぎ、公開URL・承認・テスト結果・公開前チェック・保守・無料枠の記録は引き継ぎません。複製はこのブラウザ内に保存され、共有保存には登録されません。`)) return;
    const copy = structuredClone(project);
    copy.id = `copy-${Date.now()}`;
    copy.name = `${project.name}（複製）`;
    copy.status = '企画中';
    copy.deployUrl = '';
    copy.createdAt = todayJst();
    copy.updatedAt = todayJst();
    copy.approvals = [];
    copy.tests = [];
    copy.publishChecks = {};
    copy.maintenance = [];
    copy.usageLimits = [];
    copy.logs = [{ at: todayJst(), agent: '統括AI', action: `「${project.name}」から複製（成果物・タスクを引き継ぎ）`, result: '記録済み' }];
    projects.unshift(copy);
    saveProjects(projects);
    location.hash = `#/project/${copy.id}`;
    renderProject(copy.id);
  });
  const reportBtn = el('button', 'button secondary', '進捗レポートをMarkdownで書き出す');
  reportBtn.type = 'button';
  reportBtn.addEventListener('click', () => downloadFile(
    `${project.name}-進捗レポート-${todayJst()}.md`, buildProgressReport(project), 'text/markdown;charset=utf-8',
  ));
  const projectActions = el('div', 'row');
  projectActions.append(exportBtn, reportBtn, duplicateBtn);
  page.append(el('p', 'card notice', STORAGE_NOTICE), projectActions, el('h2', '', 'プロジェクト編集'));
  const editCard = el('div', 'card');
  const editForm = el('form', 'form');
  const editName = el('input', 'input'); editName.required = true; editName.value = project.name;
  const editIdea = el('textarea', 'input'); editIdea.required = true; editIdea.rows = 4; editIdea.value = project.idea;
  const editStatus = el('select', 'input');
  for (const st of ['企画中', '開発中', 'テスト中', '公開中', '停止中'] as const) {
    const opt = el('option', '', st); opt.value = st; opt.selected = project.status === st; editStatus.append(opt);
  }
  const editPhase = el('select', 'input');
  PHASES.forEach((phase, index) => {
    const opt = el('option', '', phase); opt.value = String(index);
    opt.selected = project.phaseIndex === index; editPhase.append(opt);
  });
  const editUrl = el('input', 'input'); editUrl.type = 'url'; editUrl.value = project.deployUrl;
  editUrl.placeholder = '公開URL（https://…、未公開なら空欄）';
  const editSave = el('button', 'button secondary', 'プロジェクト情報を保存'); editSave.type = 'submit';
  const editError = el('p', 'meta', '');
  const labelled = (label: string, input: HTMLElement): HTMLElement => {
    const wrap = el('label', 'field'); wrap.append(el('span', '', label), input); return wrap;
  };
  editForm.append(
    labelled('プロジェクト名', editName), labelled('アイデア・概要', editIdea),
    labelled('状態', editStatus), labelled('現在の工程', editPhase),
    labelled('公開URL', editUrl), editSave, editError,
  );
  editForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const url = editUrl.value.trim();
    if (url !== '' && !url.startsWith('https://')) {
      editError.textContent = '公開URLは https:// から始まるURLを入力してください（未公開なら空欄）。';
      return;
    }
    project.name = editName.value.trim();
    project.idea = editIdea.value.trim();
    project.status = editStatus.value as ProjectStatus;
    project.phaseIndex = Number(editPhase.value);
    project.deployUrl = url;
    project.updatedAt = todayJst();
    project.logs.unshift({ at: todayJst(), agent: '統括AI', action: `プロジェクト情報を編集（状態: ${project.status}／工程: ${PHASES[project.phaseIndex] ?? ''}）`, result: '記録済み' });
    saveProjects(projects); renderProject(project.id);
  });
  editCard.append(editForm);
  page.append(editCard, el('h2', '', '開発進捗'));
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
  const logForm = el('form', 'row');
  const logAgent = el('select', 'input inline-input');
  for (const a of ['統括AI', '企画AI', '要件定義AI', '設計AI', 'UI設計AI', '開発AI', 'レビューAI', 'テストAI', '保守AI']) {
    const opt = el('option', '', a); opt.value = a; logAgent.append(opt);
  }
  logAgent.setAttribute('aria-label', '実行ログの担当');
  const logAction = el('input', 'input'); logAction.required = true;
  logAction.placeholder = '実行した作業（実際に実行したことだけを記録）';
  const logResult = el('select', 'input inline-input');
  for (const r of ['完了', '記録済み', '失敗・停止', '承認待ち']) {
    const opt = el('option', '', r); opt.value = r; logResult.append(opt);
  }
  logResult.setAttribute('aria-label', '実行ログの結果');
  const logAdd = el('button', 'button secondary', '実行ログを記録'); logAdd.type = 'submit';
  logForm.append(logAgent, logAction, logResult, logAdd);
  logForm.addEventListener('submit', (event) => {
    event.preventDefault();
    project.logs.unshift({ at: todayJst(), agent: logAgent.value, action: logAction.value.trim(), result: logResult.value });
    project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
  });
  logs.append(logForm);
  page.append(logs, el('h2', '', '成果物（企画書・要件定義書・設計書）'));
  if (project.documents && project.documents.length > 0) {
    for (const doc of project.documents) {
      const card = el('article', 'card');
      const editor = el('textarea', 'input doc-edit');
      editor.rows = 14; editor.value = doc.content;
      editor.setAttribute('aria-label', `${doc.type}の本文`);
      const save = el('button', 'button secondary', '保存する'); save.type = 'button';
      save.addEventListener('click', () => {
        doc.content = editor.value; doc.updatedAt = todayJst(); project.updatedAt = todayJst();
        project.logs.unshift({ at: todayJst(), agent: '統括AI', action: `${doc.type}を編集・保存`, result: '完了' });
        saveProjects(projects); renderProject(project.id);
      });
      const dl = el('button', 'button secondary', 'Markdownをダウンロード'); dl.type = 'button';
      dl.addEventListener('click', () => downloadFile(`${project.name}-${doc.type}.md`, `# ${doc.title}\n\n${editor.value}\n`, 'text/markdown;charset=utf-8'));
      const actions = el('div', 'row'); actions.append(save, dl);
      card.append(el('h3', '', `${doc.type}：${doc.title}`),
        el('p', 'meta', `作成: ${doc.createdAt}${doc.updatedAt ? `／更新: ${doc.updatedAt}` : ''}`), editor, actions);
      page.append(card);
    }
  } else {
    const generate = el('button', 'button', '企画書・要件定義書・設計書と開発タスクを作成');
    generate.type = 'button';
    generate.addEventListener('click', () => {
      project.documents = generateDocuments(project);
      project.tasks = generateTasks();
      project.phaseIndex = Math.max(project.phaseIndex, 1);
      project.updatedAt = todayJst();
      project.logs.unshift({ at: todayJst(), agent: '企画AI', action: '企画書・要件定義書・設計書・開発タスクを作成', result: '完了' });
      saveProjects(projects);
      renderProject(project.id);
    });
    page.append(el('p', '', 'まだ成果物がありません。アイデアから企画書・要件定義書・設計書と開発タスクを作成できます。'), generate);
  }
  page.append(el('h2', '', '開発タスク'));
  const taskCard = el('div', 'card');
  if (project.tasks && project.tasks.length > 0) {
    for (const [taskIndex, task] of project.tasks.entries()) {
      const row = el('div', 'row task-row');
      const status = el('select', 'input inline-input');
      for (const st of ['待機中', '作業中', '完了', '停止中']) {
        const opt = el('option', '', st); opt.value = st; opt.selected = task.status === st; status.append(opt);
      }
      status.setAttribute('aria-label', `${task.title}の状態`);
      status.addEventListener('change', () => {
        task.status = status.value; project.updatedAt = todayJst();
        project.logs.unshift({ at: todayJst(), agent: task.agent, action: `タスク「${task.title}」を${status.value}に変更`, result: '記録済み' });
        saveProjects(projects); renderProject(project.id);
      });
      const deleteTask = el('button', 'button secondary', 'タスクを削除');
      deleteTask.type = 'button';
      deleteTask.setAttribute('aria-label', `${task.title}を削除`);
      deleteTask.addEventListener('click', () => {
        if (!window.confirm(`タスク「${task.title}」を削除しますか？このブラウザ内の記録から消え、元に戻せません。`)) return;
        project.tasks?.splice(taskIndex, 1);
        project.updatedAt = todayJst();
        project.logs.unshift({ at: todayJst(), agent: '統括AI', action: `タスク「${task.title}」を削除`, result: '記録済み' });
        saveProjects(projects); renderProject(project.id);
      });
      const dueLabel = task.dueDate
        ? `／期限: ${task.dueDate}${task.status !== '完了' && task.dueDate < todayJst() ? '（期限切れ）' : task.status !== '完了' && task.dueDate === todayJst() ? '（本日期限）' : ''}`
        : '';
      const editTask = el('button', 'button secondary', 'タスクを編集');
      editTask.type = 'button';
      editTask.setAttribute('aria-label', `${task.title}を編集`);
      const editForm = el('form', 'row');
      editForm.hidden = true;
      const editTitle = el('input', 'input'); editTitle.required = true; editTitle.value = task.title;
      editTitle.setAttribute('aria-label', 'タスク名');
      const editAgent = el('select', 'input inline-input');
      for (const a of ['統括AI', '企画AI', '要件定義AI', '設計AI', 'UI設計AI', '開発AI', 'レビューAI', 'テストAI', '保守AI']) {
        const opt = el('option', '', a); opt.value = a; opt.selected = task.agent === a; editAgent.append(opt);
      }
      editAgent.setAttribute('aria-label', 'タスクの担当');
      const editPriority = el('select', 'input inline-input');
      for (const pr of ['高', '中', '低']) {
        const opt = el('option', '', pr); opt.value = pr; opt.selected = task.priority === pr; editPriority.append(opt);
      }
      editPriority.setAttribute('aria-label', 'タスクの優先度');
      const editDue = el('input', 'input inline-input'); editDue.type = 'date'; editDue.value = task.dueDate ?? '';
      editDue.setAttribute('aria-label', 'タスクの期限（空欄で期限なし）');
      const editSave = el('button', 'button secondary', 'タスクの変更を保存'); editSave.type = 'submit';
      editForm.append(editTitle, editAgent, editPriority, editDue, editSave);
      editTask.addEventListener('click', () => { editForm.hidden = !editForm.hidden; });
      editForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const before = task.title;
        task.title = editTitle.value.trim();
        task.agent = editAgent.value;
        task.priority = editPriority.value;
        if (editDue.value) task.dueDate = editDue.value; else delete task.dueDate;
        project.updatedAt = todayJst();
        project.logs.unshift({ at: todayJst(), agent: '統括AI', action: `タスク「${before}」を編集（担当: ${task.agent}／優先度: ${task.priority}${task.dueDate ? `／期限: ${task.dueDate}` : '／期限なし'}）`, result: '記録済み' });
        saveProjects(projects); renderProject(project.id);
      });
      row.append(el('span', '', `${task.title}／担当: ${task.agent}／優先度: ${task.priority}${dueLabel}`), status, editTask, deleteTask);
      taskCard.append(row, editForm);
    }
  } else {
    taskCard.append(el('p', '', 'タスクはまだありません。下のフォームから追加できます。'));
  }
  const taskForm = el('form', 'row');
  const taskTitle = el('input', 'input'); taskTitle.required = true; taskTitle.placeholder = '新しいタスク名';
  const taskAgent = el('select', 'input inline-input');
  for (const a of ['統括AI', '企画AI', '要件定義AI', '設計AI', 'UI設計AI', '開発AI', 'レビューAI', 'テストAI', '保守AI']) {
    const opt = el('option', '', a); opt.value = a; taskAgent.append(opt);
  }
  const taskPriority = el('select', 'input inline-input');
  for (const pr of ['高', '中', '低']) { const opt = el('option', '', pr); opt.value = pr; taskPriority.append(opt); }
  const taskDue = el('input', 'input inline-input'); taskDue.type = 'date';
  taskDue.setAttribute('aria-label', 'タスクの期限（任意）');
  const taskAdd = el('button', 'button secondary', 'タスクを追加'); taskAdd.type = 'submit';
  taskForm.append(taskTitle, taskAgent, taskPriority, taskDue, taskAdd);
  taskForm.addEventListener('submit', (event) => {
    event.preventDefault();
    project.tasks = project.tasks ?? [];
    project.tasks.push({
      title: taskTitle.value.trim(), agent: taskAgent.value, priority: taskPriority.value,
      status: '待機中', ...(taskDue.value ? { dueDate: taskDue.value } : {}),
    });
    project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
  });
  taskCard.append(taskForm);
  page.append(taskCard);

  page.append(el('h2', '', '承認管理'),
    el('p', 'lead', '本番公開・データ削除・破壊的変更・課金リスクのある操作は承認必須です。ここで承認しても処理が自動実行されることはありません。実行は承認後に別途行い、結果を作業ログに記録します。'));
  const approvalCard = el('div', 'card');
  for (const ap of project.approvals ?? []) {
    const row = el('div', 'row task-row');
    row.append(el('span', '', `${ap.type}：${ap.title}／${ap.status}／依頼: ${ap.createdAt}${ap.decidedAt ? `／判定: ${ap.decidedAt}` : ''}`));
    if (ap.status === '待機中') {
      for (const decision of ['承認済み', '却下'] as const) {
        const btn = el('button', 'button secondary', decision === '承認済み' ? '承認する' : '却下する');
        btn.type = 'button';
        btn.addEventListener('click', () => {
          ap.status = decision; ap.decidedAt = todayJst(); project.updatedAt = todayJst();
          project.logs.unshift({ at: todayJst(), agent: '統括AI', action: `承認リクエスト「${ap.title}」を${decision}として記録`, result: '記録済み' });
          saveProjects(projects); renderProject(project.id);
        });
        row.append(btn);
      }
    }
    const deleteApproval = el('button', 'button secondary', '削除');
    deleteApproval.type = 'button';
    deleteApproval.addEventListener('click', () => {
      if (!window.confirm(`承認リクエスト「${ap.title}」を削除しますか？`)) return;
      project.approvals = (project.approvals ?? []).filter((x) => x.id !== ap.id);
      project.logs.unshift({ at: todayJst(), agent: '統括AI', action: `承認リクエスト「${ap.title}」を削除`, result: '記録済み' });
      project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
    });
    row.append(deleteApproval);
    approvalCard.append(row);
  }
  if (!project.approvals || project.approvals.length === 0) {
    approvalCard.append(el('p', '', '承認リクエストはまだありません。'));
  }
  const apForm = el('form', 'row');
  const apType = el('select', 'input inline-input');
  for (const t of ['本番公開', 'データ削除', '破壊的変更', '課金リスク', 'その他']) {
    const opt = el('option', '', t); opt.value = t; apType.append(opt);
  }
  const apTitle = el('input', 'input'); apTitle.required = true; apTitle.placeholder = '承認してほしい内容（例：v1.0を本番公開）';
  const apAdd = el('button', 'button secondary', '承認リクエストを作成'); apAdd.type = 'submit';
  apForm.append(apType, apTitle, apAdd);
  apForm.addEventListener('submit', (event) => {
    event.preventDefault();
    project.approvals = project.approvals ?? [];
    project.approvals.unshift({ id: `approval-${Date.now()}`, type: apType.value, title: apTitle.value.trim(), status: '待機中', createdAt: todayJst() });
    project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
  });
  approvalCard.append(apForm);
  page.append(approvalCard);

  page.append(el('h2', '', 'テスト結果・修正工程'),
    el('p', 'lead', 'テスト失敗は分類して修正し、再テスト結果を記録します。修正回数には上限を設け、無限ループを防ぎます。'));
  const testCard = el('div', 'card');
  for (const [testIndex, t] of (project.tests ?? []).entries()) {
    const row = el('div', 'row task-row');
    const deleteTest = el('button', 'button secondary', '削除');
    deleteTest.type = 'button';
    deleteTest.setAttribute('aria-label', `${t.type}（${t.at}）のテスト結果を削除`);
    deleteTest.addEventListener('click', () => {
      if (!window.confirm(`テスト結果「${t.type}／${t.status}（${t.at}）」を削除しますか？このブラウザ内の記録から消え、元に戻せません。`)) return;
      project.tests?.splice(testIndex, 1);
      project.logs.unshift({ at: todayJst(), agent: 'テストAI', action: `テスト結果「${t.type}／${t.status}（${t.at}）」を削除`, result: '記録済み' });
      project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
    });
    row.append(el('span', 'meta', `${t.at}／${t.type}／${t.status}／${t.report}`), deleteTest);
    testCard.append(row);
  }
  if (!project.tests || project.tests.length === 0) testCard.append(el('p', '', 'テスト結果はまだ記録されていません。'));
  const testForm = el('form', 'row');
  const testType = el('select', 'input inline-input');
  for (const t of ['単体テスト', '結合テスト', 'APIテスト', '画面動作テスト', '異常系テスト']) {
    const opt = el('option', '', t); opt.value = t; testType.append(opt);
  }
  const testStatus = el('select', 'input inline-input');
  for (const st of ['成功', '失敗', '一部失敗', '実行不能']) {
    const opt = el('option', '', st); opt.value = st; testStatus.append(opt);
  }
  const testReport = el('input', 'input'); testReport.required = true;
  testReport.placeholder = '結果の詳細（失敗時は分類と再現条件）';
  const testAdd = el('button', 'button secondary', 'テスト結果を記録'); testAdd.type = 'submit';
  testForm.append(testType, testStatus, testReport, testAdd);
  testForm.addEventListener('submit', (event) => {
    event.preventDefault();
    project.tests = project.tests ?? [];
    project.tests.unshift({ at: todayJst(), type: testType.value, status: testStatus.value, report: testReport.value.trim() });
    project.logs.unshift({ at: todayJst(), agent: 'テストAI', action: `${testType.value}の結果を記録`, result: testStatus.value });
    project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
  });
  testCard.append(testForm);
  page.append(testCard);

  page.append(el('h2', '', 'AIへの作業指示テンプレート'),
    el('p', 'lead', '開発担当AIへ渡す標準指示文を作成します。コピーして作業依頼に使えます。'));
  const instructionCard = el('div', 'card');
  const instructionBody = el('pre', 'doc-body',
    `【プロジェクト】${project.name}\n【目的】${project.idea}\n【実装条件】完全無料。有料API・従量課金・自動チャージ・カード登録必須サービスを使わない。無料枠超過時は停止。\n【完了条件】主要導線が実際に動作し、テストを通すこと。\n【注意事項】既存機能を壊さない。秘密情報を出力しない。不明点は推測で進めない。\n【報告】変更ファイル／実装内容／テスト結果／未解決事項／次の作業`);
  const copyButton = el('button', 'button secondary', '指示文をコピー');
  copyButton.type = 'button';
  copyButton.addEventListener('click', () => {
    void navigator.clipboard.writeText(instructionBody.textContent ?? '');
    copyButton.textContent = 'コピーしました';
  });
  instructionCard.append(instructionBody, copyButton);
  page.append(instructionCard);

  page.append(el('h2', '', '公開前チェック（Phase 5）'),
    el('p', 'lead', 'ビルド成功・テスト成功・必須機能の動作確認・セキュリティ確認・秘密情報の漏えい確認・無料利用条件の確認を終えてから、承認を経て公開します。'));
  const publishCard = el('div', 'card');
  const checks = PUBLISH_CHECKS;
  project.publishChecks = project.publishChecks ?? {};
  for (const check of checks) {
    const row = el('label', 'row');
    const box = el('input', '');
    box.type = 'checkbox';
    box.checked = project.publishChecks[check] === true;
    box.addEventListener('change', () => {
      project.publishChecks = project.publishChecks ?? {};
      project.publishChecks[check] = box.checked;
      project.logs.unshift({ at: todayJst(), agent: '統括AI', action: `公開前チェック「${check}」を${box.checked ? '完了' : '未完了'}に変更`, result: '記録済み' });
      project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
    });
    row.append(box, el('span', '', check));
    publishCard.append(row);
  }
  const doneCount = checks.filter((c) => project.publishChecks?.[c]).length;
  publishCard.append(el('p', 'meta', `公開前チェック: ${doneCount}／${checks.length} 完了${project.deployUrl ? `／公開URL: ${project.deployUrl}` : ''}`));
  page.append(publishCard);

  page.append(el('h2', '', '自動改善・保守（Phase 7）'),
    el('p', 'lead', '公開後のエラー管理・改善提案・バージョン管理・保守タスクを記録します。本番への修正はテストと承認を通します。'));
  const maintenanceCard = el('div', 'card');
  for (const item of project.maintenance ?? []) {
    const row = el('div', 'row task-row');
    const status = el('select', 'input inline-input');
    for (const st of ['待機中', '対応中', '完了', '停止中']) {
      const opt = el('option', '', st); opt.value = st; opt.selected = item.status === st; status.append(opt);
    }
    status.setAttribute('aria-label', `${item.title}の状態`);
    status.addEventListener('change', () => {
      item.status = status.value; project.updatedAt = todayJst();
      project.logs.unshift({ at: todayJst(), agent: '保守AI', action: `保守項目「${item.title}」を${status.value}に変更`, result: '記録済み' });
      saveProjects(projects); renderProject(project.id);
    });
    const deleteMaintenance = el('button', 'button secondary', '削除');
    deleteMaintenance.type = 'button';
    deleteMaintenance.addEventListener('click', () => {
      if (!window.confirm(`保守項目「${item.title}」を削除しますか？`)) return;
      project.maintenance = (project.maintenance ?? []).filter((x) => x !== item);
      project.logs.unshift({ at: todayJst(), agent: '保守AI', action: `保守項目「${item.title}」を削除`, result: '記録済み' });
      project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
    });
    row.append(el('span', '', `${item.at}／${item.type}／${item.title}`), status, deleteMaintenance);
    maintenanceCard.append(row);
  }
  if (!project.maintenance || project.maintenance.length === 0) {
    maintenanceCard.append(el('p', '', '保守項目はまだありません。'));
  }
  const maintenanceForm = el('form', 'row');
  const maintenanceType = el('select', 'input inline-input');
  for (const t of ['エラー', '改善提案', 'バージョン', 'ライブラリ更新', '保守タスク']) {
    const opt = el('option', '', t); opt.value = t; maintenanceType.append(opt);
  }
  const maintenanceTitle = el('input', 'input');
  maintenanceTitle.required = true;
  maintenanceTitle.placeholder = '内容（例：表示崩れの修正）';
  const maintenanceAdd = el('button', 'button secondary', '保守項目を追加');
  maintenanceAdd.type = 'submit';
  maintenanceForm.append(maintenanceType, maintenanceTitle, maintenanceAdd);
  maintenanceForm.addEventListener('submit', (event) => {
    event.preventDefault();
    project.maintenance = project.maintenance ?? [];
    project.maintenance.unshift({ at: todayJst(), type: maintenanceType.value, title: maintenanceTitle.value.trim(), status: '待機中' });
    project.logs.unshift({ at: todayJst(), agent: '保守AI', action: `保守項目「${maintenanceTitle.value.trim()}」を追加`, result: '記録済み' });
    project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
  });
  maintenanceCard.append(maintenanceForm);
  page.append(maintenanceCard);

  page.append(el('h2', '', 'AI担当の連携（Phase 8）'),
    el('p', 'lead', '統括AIが企画・要件定義・設計・UI設計・開発・レビュー・テスト・保守の各担当へ作業を割り振ります。重要な操作の承認はユーザーが行います。'));
  const agentCard = el('div', 'card');
  const agents: Array<[string, string]> = [
    ['統括AI', '工程管理・検証・公開・報告'],
    ['企画AI', 'アイデア分析・企画書・市場調査（事実と推測を分ける）'],
    ['要件定義AI', '機能・非機能要件、受け入れ条件'],
    ['設計AI', 'システム・DB・API設計'],
    ['UI設計AI', '画面構成・スマホ対応・アクセシビリティ'],
    ['開発AI', 'コード作成・修正'],
    ['レビューAI', '設計整合性・セキュリティ・保守性確認'],
    ['テストAI', '自動テスト・不具合の再現条件整理'],
    ['保守AI', 'エラー分析・改善提案・次期バージョン企画'],
  ];
  for (const [name, role] of agents) {
    const assigned = (project.tasks ?? []).filter((t) => t.agent === name && t.status !== '完了').length;
    agentCard.append(el('p', 'meta', `${name}：${role}／未完了タスク ${assigned}件`));
  }
  page.append(agentCard);

  page.append(el('h2', '', '無料枠管理'),
    el('p', 'lead', '利用中の無料サービスの上限・使用状況・リセット日を手動で記録します。ここに表示される値は手動記録であり、実測値ではありません。上限に近づいたら処理を止め、有料プランへ自動で切り替えません。'));
  const usageCard = el('div', 'card');
  for (const usage of project.usageLimits ?? []) {
    const row = el('div', 'row task-row');
    const status = el('select', 'input inline-input');
    for (const st of ['余裕あり', '注意', '上限到達・停止中']) {
      const opt = el('option', '', st); opt.value = st; opt.selected = usage.status === st; status.append(opt);
    }
    status.setAttribute('aria-label', `${usage.service}の無料枠状態`);
    status.addEventListener('change', () => {
      usage.status = status.value; usage.updatedAt = todayJst(); project.updatedAt = todayJst();
      project.logs.unshift({ at: todayJst(), agent: '統括AI', action: `無料枠「${usage.service}」を${status.value}として記録`, result: '記録済み' });
      saveProjects(projects); renderProject(project.id);
    });
    const deleteUsage = el('button', 'button secondary', '削除');
    deleteUsage.type = 'button';
    deleteUsage.setAttribute('aria-label', `無料枠記録「${usage.service}」を削除`);
    deleteUsage.addEventListener('click', () => {
      if (!window.confirm(`無料枠の記録「${usage.service}」を削除しますか？このブラウザ内の記録から消え、元に戻せません。`)) return;
      project.usageLimits = (project.usageLimits ?? []).filter((x) => x.id !== usage.id);
      project.logs.unshift({ at: todayJst(), agent: '統括AI', action: `無料枠の記録「${usage.service}」を削除`, result: '記録済み' });
      project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
    });
    row.append(el('span', '', `${usage.service}／上限: ${usage.limitNote}／使用状況（手動記録）: ${usage.usedNote}／リセット: ${usage.resetAt || '未記録'}／更新: ${usage.updatedAt}`), status, deleteUsage);
    usageCard.append(row);
  }
  if (!project.usageLimits || project.usageLimits.length === 0) {
    usageCard.append(el('p', '', '無料枠の記録はまだありません。'));
  }
  const usageForm = el('form', 'row');
  const usageService = el('input', 'input'); usageService.required = true;
  usageService.placeholder = 'サービス名（例：AI利用枠）';
  const usageLimit = el('input', 'input'); usageLimit.required = true;
  usageLimit.placeholder = '無料枠の上限（公式情報で確認した内容）';
  const usageUsed = el('input', 'input'); usageUsed.required = true;
  usageUsed.placeholder = '使用状況（手動記録・推定なら推定と明記）';
  const usageReset = el('input', 'input inline-input'); usageReset.type = 'date';
  usageReset.setAttribute('aria-label', '無料枠のリセット日');
  const usageAdd = el('button', 'button secondary', '無料枠を記録'); usageAdd.type = 'submit';
  usageForm.append(usageService, usageLimit, usageUsed, usageReset, usageAdd);
  usageForm.addEventListener('submit', (event) => {
    event.preventDefault();
    project.usageLimits = project.usageLimits ?? [];
    project.usageLimits.unshift({
      id: `usage-${Date.now()}`, service: usageService.value.trim(),
      limitNote: usageLimit.value.trim(), usedNote: usageUsed.value.trim(),
      resetAt: usageReset.value, status: '余裕あり', updatedAt: todayJst(),
    });
    project.updatedAt = todayJst(); saveProjects(projects); renderProject(project.id);
  });
  usageCard.append(usageForm);
  page.append(usageCard);

  page.append(el('h2', '', 'プロジェクトの削除'),
    el('p', 'lead', '削除はこのブラウザ内の記録だけを消します。元に戻せないため、削除前に「プロジェクトJSONを書き出す」で控えを取ってください。確認のためプロジェクト名を正確に入力した場合だけ削除できます。'));
  const deleteCard = el('div', 'card');
  const deleteForm = el('form', 'row');
  const deleteConfirm = el('input', 'input');
  deleteConfirm.placeholder = `確認のため「${project.name}」と入力`;
  deleteConfirm.setAttribute('aria-label', '削除確認のプロジェクト名');
  const deleteButton = el('button', 'button secondary', 'このプロジェクトを削除');
  deleteButton.type = 'submit'; deleteButton.disabled = true;
  deleteConfirm.addEventListener('input', () => {
    deleteButton.disabled = deleteConfirm.value !== project.name;
  });
  deleteForm.append(deleteConfirm, deleteButton);
  deleteForm.addEventListener('submit', (event) => {
    event.preventDefault();
    if (deleteConfirm.value !== project.name) return;
    saveProjects(projects.filter((p) => p.id !== project.id));
    location.hash = '#/';
  });
  deleteCard.append(deleteForm);
  page.append(deleteCard);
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

function renderSettings(): void {
  const page = el('section', '');
  page.append(
    el('h1', '', '設定'),
    el('p', 'lead', 'AI利用・無料枠の利用制限・承認・通知の設定です。このブラウザ内に保存されます。'),
  );
  const key = 'ai-auto-factory:settings';
  let settings: Record<string, string> = {};
  try { settings = JSON.parse(localStorage.getItem(key) ?? '{}') as Record<string, string>; } catch { settings = {}; }
  const form = el('form', 'form');
  const fields: Array<[string, string, string[]]> = [
    ['aiUse', 'AI利用設定', ['ブラウザ版AI中心', 'AIを使わない']],
    ['freeLimit', '無料枠の利用制限', ['上限到達前に停止', '上限到達時に停止']],
    ['approval', '承認設定', ['本番公開・削除・破壊的変更は承認必須']],
    ['notification', '通知設定', ['作業が終わるたびに報告', '夜にまとめて報告']],
    ['autoRun', '自動実行設定', ['定期実行で改善を進める', '手動のみ']],
  ];
  const inputs = new Map<string, HTMLSelectElement>();
  for (const [name, label, options] of fields) {
    const select = el('select', 'input');
    for (const option of options) {
      const opt = el('option', '', option);
      opt.value = option;
      opt.selected = settings[name] === option;
      select.append(opt);
    }
    inputs.set(name, select);
    const field = el('label', 'field');
    field.append(el('span', '', label), select);
    form.append(field);
  }
  const save = el('button', 'button', '設定を保存');
  save.type = 'submit';
  const message = el('p', 'meta', '');
  form.append(save, message);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const next: Record<string, string> = {};
    for (const [name, input] of inputs) next[name] = input.value;
    localStorage.setItem(key, JSON.stringify(next));
    message.textContent = '設定を保存しました。';
  });
  page.append(form);
  root.replaceChildren(page);
}

function renderTemplates(): void {
  const page = el('section', '');
  page.append(
    el('h1', '', 'テンプレート開発工場'),
    el('p', 'lead', 'よく使うシステムのテンプレートからプロジェクトを作成できます。作成後は企画書・要件定義書・設計書を生成して進めます。'),
  );
  const templates: Array<[string, string]> = [
    ['情報検索サイト', '地域・カテゴリ・キーワードで情報を検索できるWebサービス'],
    ['予約システム', '日時・人数を指定して予約できるWebサービス'],
    ['顧客管理システム', '顧客情報と対応履歴を管理する業務システム'],
    ['在庫管理システム', '商品と在庫数を管理する業務システム'],
    ['ダッシュボード', '統計データを可視化するダッシュボード'],
    ['ブログ', '記事を投稿・公開できるブログ'],
    ['ECサイト', '商品を販売できるECサイト（決済導入前に規約・費用を確認）'],
    ['SNS', '投稿と交流ができるSNS（承認制の投稿管理を含む）'],
    ['業務自動化ツール', '定型業務を自動化するツール'],
    ['AIチャットサービス', 'AIと対話できるサービス（無料枠の範囲で運用）'],
  ];

  const list = el('div', 'card-grid');
  for (const [name, idea] of templates) {
    const card = el('article', 'card');
    const create = el('button', 'button secondary', 'このテンプレートで作成');
    create.type = 'button';
    create.addEventListener('click', () => {
      const projects = loadProjects();
      const today = todayJst();
      const project: Project = {
        id: `project-${Date.now()}`,
        name,
        idea,
        status: '企画中',
        phaseIndex: 0,
        deployUrl: '',
        createdAt: today,
        updatedAt: today,
        logs: [{ at: today, agent: '統括AI', action: `テンプレート「${name}」からプロジェクト作成`, result: '完了' }],
      };
      projects.unshift(project);
      saveProjects(projects);
      void fetch(`${API_BASE}/api/projects`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: project.name, idea: project.idea }),
      }).catch(() => undefined);
      location.hash = `#/project/${project.id}`;
    });
    card.append(el('h3', '', name), el('p', '', idea), create);
    list.append(card);
  }
  page.append(list);
  root.replaceChildren(page);
}

function renderData(): void {
  const page = el('section', '');
  const okCount = SITE_MEASUREMENTS.filter((r) => r.status === 200).length;
  const totalBytes = SITE_MEASUREMENTS.reduce((sum, r) => sum + r.htmlBytes + r.jsBytes + r.cssBytes, 0);
  page.append(
    el('h1', '', '実データ：公開サイト実測一覧'),
    el('p', 'lead', `管理対象${SITE_MEASUREMENTS.length}プロジェクトの公開サイトを実際に取得して測定した一覧です。測定日時: ${SITE_MEASURED_AT}。`),
  );
  const stats = el('div', 'card-grid');
  const cards: Array<[string, string]> = [
    ['測定プロジェクト数', `${SITE_MEASUREMENTS.length}件`],
    ['HTTP 200で応答', `${okCount}件`],
    ['トップHTML+JS+CSS合計', `${totalBytes.toLocaleString('ja-JP')}バイト`],
  ];
  for (const [label, value] of cards) {
    const card = el('article', 'card stat-card');
    card.append(el('p', 'stat-value', value), el('p', 'stat-label', label));
    stats.append(card);
  }
  page.append(stats);
  const source = el('div', 'card notice');
  source.append(
    el('p', '', '出典・取得方法: 各行の公開URLへ直接アクセスし、HTTPステータス、ページタイトル、トップページHTMLのバイト数、そのHTMLから参照されるJavaScript／CSSファイルのバイト数を測定しました。取得日は2026-12-21です。'),
    el('p', '', '利用条件: 自プロジェクトが公開しているサイトの実測値のみを掲載しており、外部データの転載はありません。別途読み込むデータファイルの容量や各サイトの収録データ件数はこの測定に含まれません。測定時点のスナップショットであり、現在の状態は各公開URLで確認してください。'),
  );
  page.append(source);
  const search = el('input', 'input');
  search.placeholder = 'プロジェクト名・タイトルで検索';
  search.setAttribute('aria-label', '実測一覧を検索');
  const sort = el('select', 'input');
  sort.setAttribute('aria-label', '実測一覧の並び順');
  for (const [value, label] of [['name', '並び順：掲載順'], ['total', '並び順：HTML+JS+CSS合計が大きい順'], ['js', '並び順：JSが大きい順']] as const) {
    const opt = el('option', '', label); opt.value = value; sort.append(opt);
  }
  const csvButton = el('button', 'chip', '実測一覧をCSVで保存');
  csvButton.type = 'button';
  csvButton.addEventListener('click', () => {
    const esc = (v: string | number): string => `"${String(v).replaceAll('"', '""')}"`;
    const lines = ['プロジェクト名,公開URL,HTTPステータス,タイトル,HTMLバイト数,JSバイト数,CSSバイト数,測定日時'];
    for (const r of SITE_MEASUREMENTS) lines.push([r.name, r.url, r.status, r.title, r.htmlBytes, r.jsBytes, r.cssBytes, SITE_MEASURED_AT].map(esc).join(','));
    downloadFile('ai-auto-factory-site-measurements.csv', lines.join('\n'), 'text/csv;charset=utf-8');
  });
  const list = el('div', 'card-grid');
  const renderList = (): void => {
    list.replaceChildren();
    const q = search.value.trim().toLowerCase();
    const rows = SITE_MEASUREMENTS.filter((r) => q === '' || r.name.toLowerCase().includes(q) || r.title.toLowerCase().includes(q))
      .slice()
      .sort((a, b) => sort.value === 'total'
        ? (b.htmlBytes + b.jsBytes + b.cssBytes) - (a.htmlBytes + a.jsBytes + a.cssBytes)
        : sort.value === 'js' ? b.jsBytes - a.jsBytes : 0);
    if (rows.length === 0) list.append(el('p', '', '条件に合うプロジェクトがありません。'));
    for (const r of rows) {
      const card = el('article', 'card');
      const link = el('a', 'chip', '公開サイトを開く');
      link.href = r.url; link.target = '_blank'; link.rel = 'noopener noreferrer';
      card.append(
        el('h3', '', r.name),
        el('p', '', r.title),
        el('p', 'meta', `HTTPステータス: ${r.status}／HTML: ${r.htmlBytes.toLocaleString('ja-JP')}バイト／JS: ${r.jsBytes.toLocaleString('ja-JP')}バイト／CSS: ${r.cssBytes.toLocaleString('ja-JP')}バイト`),
        el('p', 'meta', `出典: ${r.url}（${SITE_MEASURED_AT}測定）`),
        link,
      );
      list.append(card);
    }
  };
  search.addEventListener('input', renderList);
  sort.addEventListener('change', renderList);
  renderList();
  page.append(search, sort, csvButton, list);
  root.replaceChildren(page);
}

function route(): void {
  const hash = location.hash;
  if (hash.startsWith('#/new')) renderNew();
  else if (hash.startsWith('#/about')) renderAbout();
  else if (hash.startsWith('#/settings')) renderSettings();
  else if (hash.startsWith('#/templates')) renderTemplates();
  else if (hash.startsWith('#/data')) renderData();
  else if (hash.startsWith('#/project/')) renderProject(hash.slice('#/project/'.length));
  else renderDashboard();
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', route);
route();
