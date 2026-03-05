# 24-Hour Persistence Challenge

24時間の制限時間内にアクション（アクセスまたはクリック）を行い、その継続期間を記録するサバイバルタイマーアプリケーションです。

## プロジェクト概要

このアプリケーションは、ユーザーが24時間以内に少なくとも一度サイトを訪問または操作することで、どれだけ長く「継続状態」を維持できるかを測定します。24時間が経過すると継続記録はリセットされ、新たな挑戦が開始されます。

## 機能仕様

- デュアルタイマーシステム
  - 継続時間タイマー：初回の挑戦開始時からの累積時間をカウントアップ表示します。
  - 残り時間タイマー：最後のアクションから24時間のカウントダウンを表示します。
- 自動リセットロジック
  - 残り時間タイマーがゼロになった瞬間に継続記録をリセットし、ログに記録を残します。
- アクティビティログ
  - サイトアクセス、ボタンクリック、および期限切れによるリセットの履歴を詳細な日時とともに保持します。
- 永続化
  - ブラウザの localStorage を利用し、ページを閉じても記録を維持します。

## 技術的特徴

- Page Visibility API の活用
  - タブが非アクティブな状態ではタイマー処理（レンダリング更新）を停止し、CPUリソースとバッテリー消費を最適化しています。
- 高精度な時間算出
  - 保存されたタイムスタンプとシステム時刻の差分から計算を行うことで、実行環境の遅延に左右されない正確な計測を実現しています。
- カスタムフックによる関心の分離
  - タイマーロジックを useTimerChallenge フックにカプセル化し、UIコンポーネント（App.jsx）から分離しています。

## 使用技術

- フレームワーク: React (Vite)
- スタイリング: Tailwind CSS v3
- デプロイ: Vercel
- ストレージ: Web Storage API (localStorage)

## セットアップ手順

### インストール

git clone [repository-url]
cd timer-challenge
npm install

### Tailwind CSS v3 の依存関係（未導入の場合）

npm install -D tailwindcss@^3.4.0 postcss autoprefixer
npx tailwindcss init -p

### 開発環境での実行

npm run dev

### ビルド

npm run build

## ディレクトリ構成

- src/hooks/useTimerChallenge.js: タイマー計算、状態管理、Visibility API 制御ロジック。
- src/App.jsx: メインUI、プログレスバー、ログ一覧のレンダリング。
- .vscode/settings.json: エディタにおける Tailwind CSS 構文警告の抑制設定。

## ライセンス

MIT License
