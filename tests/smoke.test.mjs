import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
const index = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('設計書が存在し無料条件を含む', () => {
  const design = readFileSync(new URL('../docs/design.md', import.meta.url), 'utf8');
  assert.match(design, /完全無料|無料枠/);
  assert.match(design, /承認/);
});

test('Phase 2: 成果物の作成・編集・保存・ダウンロードがある', () => {
  for (const word of ['企画書', '要件定義書', '設計書', '保存する', 'Markdownをダウンロード']) {
    assert.ok(main.includes(word), word);
  }
});

test('Phase 2: タスク追加・状態変更と承認管理がある', () => {
  for (const word of ['タスクを追加', '承認管理', '承認リクエストを作成', '承認する', '却下する']) {
    assert.ok(main.includes(word), word);
  }
  assert.match(main, /承認しても処理が自動実行されることはありません/);
});

test('保存先を明示し、JSON書き出し・読み込みがある', () => {
  assert.match(main, /共有保存/);
  assert.match(main, /開発が自動開始することはありません/);
  assert.ok(main.includes('プロジェクトJSONを書き出す'));
  assert.ok(main.includes('プロジェクトJSONを読み込む'));
});

test('プロジェクト編集・工程変更と名前確認つき削除がある', () => {
  for (const word of ['プロジェクト編集', 'プロジェクト情報を保存', '現在の工程', 'このプロジェクトを削除']) {
    assert.ok(main.includes(word), word);
  }
  assert.match(main, /deleteButton\.disabled = deleteConfirm\.value !== project\.name/);
  assert.match(main, /公開URLは https:\/\//);
});

test('実行ログの手動記録と保守項目の状態変更がある', () => {
  assert.ok(main.includes('実行ログを記録'));
  assert.match(main, /実際に実行したことだけを記録/);
  assert.ok(main.includes('保守項目「'));
});

test('無料枠管理は手動記録と明示し、有料へ自動切替しない', () => {
  for (const word of ['無料枠管理', '無料枠を記録', '上限到達・停止中']) {
    assert.ok(main.includes(word), word);
  }
  assert.match(main, /手動記録であり、実測値ではありません/);
  assert.match(main, /有料プランへ自動で切り替えません/);
});

test('対応が必要な項目をダッシュボードに集約する', () => {
  for (const word of ['対応が必要な項目', '承認待ち', '優先度・高の未完了タスク']) {
    assert.ok(main.includes(word), word);
  }
});

test('共有保存の読み取りをキャッシュし、登録失敗を成功扱いにしない', () => {
  assert.match(main, /SHARED_CACHE_TTL_MS/);
  assert.ok(main.includes('共有保存を再読み込み'));
  assert.ok(main.includes('共有保存への登録に失敗'));
  assert.match(main, /if \(!res\.ok\) throw/);
});

test('タスク削除は確認つきでログに残る', () => {
  assert.ok(main.includes('タスクを削除'));
  assert.match(main, /window\.confirm/);
});

test('全プロジェクトのバックアップ書き出しがある', () => {
  assert.ok(main.includes('全プロジェクトJSONを書き出す（バックアップ）'));
  assert.match(main, /ai-auto-factory-backup-/);
  assert.match(main, /共有保存側のデータは含まれません/);
});

test('タスク期限と期限切れ・本日期限の集約がある', () => {
  assert.ok(main.includes('タスクの期限（任意）'));
  assert.ok(main.includes('期限切れタスク'));
  assert.ok(main.includes('本日期限のタスク'));
  assert.match(main, /dueDate/);
});

test('テスト結果と無料枠記録は確認つきで削除できログに残る', () => {
  assert.ok(main.includes('のテスト結果を削除'));
  assert.ok(main.includes('無料枠の記録「'));
  assert.match(main, /テスト結果「\$\{t\.type\}/);
});

test('公開画面のソースにGit/GitHub情報を載せない', () => {
  assert.doesNotMatch(main + index, /github/i);
});

test('実データ: 33プロジェクトの公開サイト実測一覧がある', () => {
  assert.ok(main.includes('実データ：公開サイト実測一覧'));
  assert.ok(main.includes('2026-12-21 12:29 JST'));
  assert.ok(main.includes('外部データの転載はありません'));
  const rows = main.match(/status: 200, title:/g) ?? [];
  assert.equal(rows.length, 33);
});

test('33プロジェクト実測一覧が最新で並び替え・CSV保存がある', () => {
  assert.match(main, /2026-12-21 12:29 JST/);
  const rows = main.match(/\{ name: "[^"]+", url: "https:\/\/[^"]+\.pages\.dev", status: 200/g) ?? [];
  assert.equal(rows.length, 33);
  for (const word of ['実測一覧をCSVで保存', '並び順：HTML+JS+CSS合計が大きい順', 'ai-auto-factory-site-measurements.csv']) {
    assert.ok(main.includes(word), word);
  }
});

test('保存済み一覧にも最新の公開情報とログを取り込む', () => {
  assert.match(main, /既存の保存データにも最新の公開情報/);
  assert.match(main, /成果物・タスクなど利用者が編集した詳細は上書きしない/);
});

test('JSON読み込みは上書き件数を提示して確認してから行う', () => {
  assert.ok(main.includes('既存プロジェクトの上書き'));
  assert.ok(main.includes('読み込みを中止しました。既存のデータは変更されていません。'));
  assert.match(main, /overwriteCount/);
});

test('プロジェクト複製は成果物・タスクだけ引き継ぎ実施記録を引き継がない', () => {
  assert.ok(main.includes('このプロジェクトを複製'));
  assert.match(main, /copy\.approvals = \[\]/);
  assert.match(main, /copy\.tests = \[\]/);
  assert.match(main, /copy\.deployUrl = ''/);
  assert.ok(main.includes('共有保存には登録されません'));
});

test('ダッシュボードに工程別のプロジェクト数がある', () => {
  assert.ok(main.includes('工程別のプロジェクト数'));
  assert.match(main, /p\.phaseIndex === index/);
});

test('進捗レポートはブラウザ内の記録だけからMarkdownで書き出せる', () => {
  assert.ok(main.includes('進捗レポートをMarkdownで書き出す'));
  assert.ok(main.includes('buildProgressReport'));
  assert.match(main, /記録されていない作業は含まれません/);
  assert.match(main, /承認しても処理は自動実行されません/);
});

test('タスクは名前・担当・優先度・期限を編集できログに残る', () => {
  assert.ok(main.includes('タスクを編集'));
  assert.ok(main.includes('タスクの変更を保存'));
  assert.match(main, /delete task\.dueDate/);
});

test('期限が近いタスク（7日以内）をダッシュボードに集約する', () => {
  assert.ok(main.includes('期限が近いタスク（7日以内）'));
  assert.match(main, /dateAfterJst\(7\)/);
});
