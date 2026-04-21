// ============================================================
//  リッチメニュー 設定スクリプト
//  node setup-richmenu.js で実行してください
//  ※ 先に .env を設定し、npm install を済ませておくこと
// ============================================================

require("dotenv").config();
const line = require("@line/bot-sdk");
const fs = require("fs");
const path = require("path");

const client = new line.messagingApi.MessagingApiClient({
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
});

const blobClient = new line.messagingApi.MessagingApiBlobClient({
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
});

async function setupRichMenu() {
  console.log("🔮 リッチメニューを作成中...");

  // ──────────────────────────────────────────────
  //  リッチメニュー定義
  //  2500×843 px の横長レイアウト（推奨サイズ）
  //  ボタン1つのシンプル構成（タロットのみの場合）
  //
  //  複数ボタンにする場合はareasを追加してください
  //  例：「タロット占い」「詳細鑑定予約」「スピカについて」など
  // ──────────────────────────────────────────────
  const richMenuBody = {
    size: { width: 2500, height: 843 },
    selected: true,
    name: "スピカのメニュー",
    chatBarText: "🔮 メニューを開く",
    areas: [
      // ── ボタン①：今日のタロット（左半分） ──
      {
        bounds: { x: 0, y: 0, width: 1250, height: 843 },
        action: {
          type: "postback",
          label: "今日のタロット",
          data: "action=tarot_draw",
          displayText: "🔮 今日のタロットを引く",
        },
      },
      // ── ボタン②：詳細鑑定（右半分）──
      // 予約URLや別のアクションに変更してください
      {
        bounds: { x: 1250, y: 0, width: 1250, height: 843 },
        action: {
          type: "uri",
          label: "詳細鑑定を予約",
          // ▼ ここをスピカさんの予約ページURLに変更してください
          uri: "https://example.com/reservation",
        },
      },
    ],
  };

  try {
    // リッチメニューを作成
    const { richMenuId } = await client.createRichMenu({ richMenu: richMenuBody });
    console.log(`✅ リッチメニュー作成完了: ${richMenuId}`);

    // ──────────────────────────────────────────────
    //  リッチメニュー画像をアップロード
    //  "richmenu.png" という名前でこのファイルと同じフォルダに置いてください
    //  サイズ: 2500×843px PNG推奨
    // ──────────────────────────────────────────────
    const imagePath = path.join(__dirname, "richmenu.png");
    if (fs.existsSync(imagePath)) {
      const imageData = fs.readFileSync(imagePath);
      await blobClient.setRichMenuImage(richMenuId, new Blob([imageData], { type: "image/png" }));
      console.log("✅ リッチメニュー画像アップロード完了");
    } else {
      console.log("⚠️  richmenu.png が見つかりません");
      console.log("   2500×843px の画像を richmenu.png として保存し、");
      console.log("   再度このスクリプトを実行してください");
    }

    // デフォルトリッチメニューに設定（全ユーザーに表示）
    await client.setDefaultRichMenu(richMenuId);
    console.log("✅ デフォルトリッチメニューに設定完了");
    console.log(`\n🎉 完了！リッチメニューID: ${richMenuId}`);
    console.log("LINE Official Accountで確認してください。");

  } catch (error) {
    console.error("❌ エラーが発生しました:", error.message);
    if (error.originalError) {
      console.error("詳細:", JSON.stringify(error.originalError, null, 2));
    }
  }
}

setupRichMenu();
