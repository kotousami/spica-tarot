# 🔮 スピカのタロット占い LINE Bot

LINE公式アカウントで1日1回引けるタロット占いシステムです。

## 機能

- 🃏 大アルカナ22枚 × 正位置/逆位置 = **44パターン**
- 📊 **総合運・恋愛運・仕事運** の3つの解釈を表示
- 🕛 **0時リセット**（日本時間）で1日1回のみ引ける
- 💌 美しいFlexメッセージで表示
- 📱 リッチメニューからワンタップで占える

---

## 必要なもの

- **Node.js** v18以上
- **LINE Developers アカウント**
- **Messaging API チャンネル**（LINE公式アカウントと連携済み）
- **公開URL**（Webhook用。RailwayやRenderなどのホスティングサービス）

---

## セットアップ手順

### Step 1: LINE Developersでチャンネル設定

1. [LINE Developers](https://developers.line.biz/) にログイン
2. プロバイダーを選択 → 「Messaging API」チャンネルを開く
3. 「Messaging API設定」タブから以下を取得:
   - **チャンネルアクセストークン**（長期）
   - **チャンネルシークレット**（「基本設定」タブにあります）

### Step 2: 環境変数を設定

```bash
# .env.example をコピーして .env を作成
cp .env.example .env
```

`.env` ファイルを開いて入力:
```
LINE_CHANNEL_ACCESS_TOKEN=取得したアクセストークン
LINE_CHANNEL_SECRET=取得したシークレット
PORT=3000
```

### Step 3: インストールと起動

```bash
npm install
npm start
```

### Step 4: サーバーを公開する（Webhookの設定）

ローカル開発の場合は [ngrok](https://ngrok.com/) が便利です:
```bash
ngrok http 3000
```

本番環境では以下を推奨:
- **Railway** (https://railway.app/) - 簡単デプロイ、無料プランあり
- **Render** (https://render.com/) - 無料プランあり
- **Heroku** - 有料

取得した公開URLを LINE Developers の **Webhook URL** に設定:
```
https://あなたのURL/webhook
```

### Step 5: Webhook設定

LINE Developersコンソールで:
1. 「Messaging API設定」タブを開く
2. 「Webhook URL」に入力: `https://あなたのURL/webhook`
3. 「検証」ボタンで成功を確認
4. 「Webhookの利用」を **ON** に

### Step 6: リッチメニューの設定

#### リッチメニュー画像を準備
- **サイズ**: 2500 × 843 px（推奨）
- **形式**: PNG または JPG
- **ファイル名**: `richmenu.png` としてプロジェクトフォルダに配置

#### リッチメニューを登録
```bash
node setup-richmenu.js
```

> 💡 CanvaやFigmaでリッチメニュー画像を作成するのがおすすめです。
> 「今日のタロット🔮」「詳細鑑定予約」などのボタンデザインを作ってください。

---

## ファイル構成

```
spica-tarot/
├── server.js          # メインWebhookサーバー
├── tarot-data.js      # 44パターンのタロット解釈データ
├── setup-richmenu.js  # リッチメニュー登録スクリプト
├── package.json
├── .env               # 環境変数（gitignoreに追加必須）
├── .env.example       # 環境変数テンプレート
├── richmenu.png       # リッチメニュー画像（自作して配置）
└── README.md
```

---

## カスタマイズ

### タロットの解釈文を変更したい場合
`tarot-data.js` を開いて、各カードの `overall`（総合運）、`love`（恋愛運）、`work`（仕事運）のテキストを編集してください。

### リッチメニューのボタンを変更したい場合
`setup-richmenu.js` の `areas` 配列を編集してください:
- ボタンを1つにする（タロットのみ）
- URLリンクを追加する（予約ページなど）
- テキストメッセージを送るアクションにする

### 本番環境でのデータ保存
現在は**メモリ内**にユーザーデータを保存しているため、**サーバー再起動でリセット**されます。

本番環境では以下のいずれかに置き換えてください:
- **Redis**（`ioredis` パッケージ）
- **Firebase Firestore**（`firebase-admin` パッケージ）
- **MongoDB**（`mongoose` パッケージ）
- **MySQL/PostgreSQL**（`mysql2` / `pg` パッケージ）

---

## トラブルシューティング

| 問題 | 解決策 |
|------|--------|
| Webhookの検証が失敗する | URLが正しいか、サーバーが起動しているか確認 |
| カードが表示されない | LINE_CHANNEL_ACCESS_TOKEN が正しいか確認 |
| リッチメニューが表示されない | setup-richmenu.js を再実行、画像サイズを確認 |
| 毎回カードが変わってしまう | サーバーが再起動している可能性（メモリ保存のため）|

---

## 問い合わせ

このBotはスピカ（霊視鑑定士）のLINE公式アカウント専用システムです。
