// ============================================================
//  スピカ タロット占い LINE Bot サーバー
//  - 1日1回タロット（0時リセット）
//  - 大アルカナ22枚×正位置/逆位置 = 44パターン
//  - 総合運・恋愛運・仕事運の解釈つき
// ============================================================

require("dotenv").config();
const express = require("express");
const line = require("@line/bot-sdk");
const { TAROT_CARDS } = require("./tarot-data");

const app = express();
const PORT = process.env.PORT || 3000;

// LINE SDK 設定
const config = {
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
  channelSecret: process.env.LINE_CHANNEL_SECRET,
};

const client = new line.messagingApi.MessagingApiClient({
  channelAccessToken: process.env.LINE_CHANNEL_ACCESS_TOKEN,
});

// ──────────────────────────────────────────────
//  ユーザーの「今日の引き履歴」を管理するMap
//  本番環境ではRedis or DBに置き換えてください
//  例: Redis, MongoDB, Firestore, MySQL など
//  形式: { userId: { date: "2024-01-01", cardId: 0 } }
// ──────────────────────────────────────────────
const userDrawHistory = new Map();

// 今日の日付を "YYYY-MM-DD" 形式で返す（日本時間JST）
function getTodayJST() {
  const now = new Date();
  const jst = new Date(now.getTime() + 9 * 60 * 60 * 1000); // UTC+9
  return jst.toISOString().split("T")[0];
}

// ユーザーが今日すでに引いているか確認
function hasDrawnToday(userId) {
  const history = userDrawHistory.get(userId);
  if (!history) return false;
  return history.date === getTodayJST();
}

// 今日の結果を保存
function saveDraw(userId, cardId) {
  userDrawHistory.set(userId, {
    date: getTodayJST(),
    cardId: cardId,
  });
}

// 今日の結果を取得
function getTodaysDraw(userId) {
  const history = userDrawHistory.get(userId);
  if (!history || history.date !== getTodayJST()) return null;
  return TAROT_CARDS[history.cardId];
}

// ランダムにカードを1枚引く（0〜43）
function drawCard() {
  const index = Math.floor(Math.random() * TAROT_CARDS.length);
  return { card: TAROT_CARDS[index], index };
}

// ──────────────────────────────────────────────
//  タロット結果の Flex Message を生成
// ──────────────────────────────────────────────
function createTarotFlexMessage(card, isRepeat = false) {
  const headerBg = card.position === "upright" ? "#2C1654" : "#1A1A2E";
  const accentColor = card.position === "upright" ? "#D4AF37" : "#8B7ED8";
  const positionBadgeBg = card.position === "upright" ? "#D4AF37" : "#6B5B95";

  const todayJST = getTodayJST();
  const [year, month, day] = todayJST.split("-");
  const dateLabel = `${year}年${parseInt(month)}月${parseInt(day)}日`;

  const repeatNote = isRepeat
    ? {
        type: "box",
        layout: "vertical",
        contents: [
          {
            type: "text",
            text: "✦ 今日はすでにカードを引いています",
            color: "#D4AF37",
            size: "xs",
            align: "center",
            wrap: true,
          },
        ],
        paddingAll: "8px",
        backgroundColor: "#2A1A4A",
        cornerRadius: "8px",
        margin: "md",
      }
    : null;

  return {
    type: "flex",
    altText: `【スピカのタロット占い】${card.name}(${card.positionLabel})が出ました`,
    contents: {
      type: "bubble",
      size: "mega",
      header: {
        type: "box",
        layout: "vertical",
        contents: [
          {
            type: "text",
            text: "✦ SPICA'S TAROT ✦",
            color: "#D4AF37",
            size: "xs",
            align: "center",
            letterSpacing: "4px",
          },
          {
            type: "text",
            text: dateLabel,
            color: "#C9B8E8",
            size: "xxs",
            align: "center",
            margin: "xs",
          },
        ],
        backgroundColor: headerBg,
        paddingAll: "16px",
      },
      body: {
        type: "box",
        layout: "vertical",
        contents: [
          // カード番号と名前
          {
            type: "box",
            layout: "vertical",
            contents: [
              {
                type: "text",
                text: card.number,
                color: accentColor,
                size: "lg",
                align: "center",
                weight: "bold",
              },
              {
                type: "text",
                text: card.emoji,
                size: "3xl",
                align: "center",
                margin: "xs",
              },
              {
                type: "text",
                text: card.name,
                color: "#1A1A2E",
                size: "xxl",
                align: "center",
                weight: "bold",
                margin: "xs",
              },
              {
                type: "text",
                text: card.nameEn,
                color: "#888888",
                size: "xs",
                align: "center",
              },
              // 正位置/逆位置バッジ
              {
                type: "box",
                layout: "horizontal",
                contents: [
                  {
                    type: "box",
                    layout: "vertical",
                    contents: [
                      {
                        type: "text",
                        text: card.positionLabel,
                        color: "#FFFFFF",
                        size: "sm",
                        align: "center",
                        weight: "bold",
                      },
                    ],
                    backgroundColor: positionBadgeBg,
                    paddingAll: "6px",
                    paddingStart: "16px",
                    paddingEnd: "16px",
                    cornerRadius: "20px",
                  },
                ],
                justifyContent: "center",
                margin: "md",
              },
            ],
            paddingAll: "20px",
            paddingBottom: "10px",
          },
          // 繰り返しの場合のノート
          ...(repeatNote ? [repeatNote] : []),
          // セパレーター
          {
            type: "separator",
            margin: "md",
            color: "#E8DFF5",
          },
          // 総合運
          {
            type: "box",
            layout: "vertical",
            contents: [
              {
                type: "box",
                layout: "horizontal",
                contents: [
                  {
                    type: "text",
                    text: "🌟",
                    size: "md",
                  },
                  {
                    type: "text",
                    text: "総合運",
                    color: "#2C1654",
                    size: "md",
                    weight: "bold",
                    margin: "sm",
                  },
                ],
                alignItems: "center",
              },
              {
                type: "text",
                text: card.overall,
                color: "#444444",
                size: "sm",
                wrap: true,
                margin: "sm",
                lineSpacing: "6px",
              },
            ],
            margin: "md",
          },
          // セパレーター
          {
            type: "separator",
            margin: "md",
            color: "#E8DFF5",
          },
          // 恋愛運
          {
            type: "box",
            layout: "vertical",
            contents: [
              {
                type: "box",
                layout: "horizontal",
                contents: [
                  {
                    type: "text",
                    text: "💕",
                    size: "md",
                  },
                  {
                    type: "text",
                    text: "恋愛運",
                    color: "#2C1654",
                    size: "md",
                    weight: "bold",
                    margin: "sm",
                  },
                ],
                alignItems: "center",
              },
              {
                type: "text",
                text: card.love,
                color: "#444444",
                size: "sm",
                wrap: true,
                margin: "sm",
                lineSpacing: "6px",
              },
            ],
            margin: "md",
          },
          // セパレーター
          {
            type: "separator",
            margin: "md",
            color: "#E8DFF5",
          },
          // 仕事運
          {
            type: "box",
            layout: "vertical",
            contents: [
              {
                type: "box",
                layout: "horizontal",
                contents: [
                  {
                    type: "text",
                    text: "💼",
                    size: "md",
                  },
                  {
                    type: "text",
                    text: "仕事運",
                    color: "#2C1654",
                    size: "md",
                    weight: "bold",
                    margin: "sm",
                  },
                ],
                alignItems: "center",
              },
              {
                type: "text",
                text: card.work,
                color: "#444444",
                size: "sm",
                wrap: true,
                margin: "sm",
                lineSpacing: "6px",
              },
            ],
            margin: "md",
          },
          // フッターメッセージ
          {
            type: "box",
            layout: "vertical",
            contents: [
              {
                type: "text",
                text: "✦ 霊視鑑定士 スピカ ✦",
                color: "#8B7ED8",
                size: "xs",
                align: "center",
              },
              {
                type: "text",
                text: "次のカードは明日0時以降に引けます",
                color: "#AAAAAA",
                size: "xxs",
                align: "center",
                margin: "xs",
              },
            ],
            margin: "lg",
            paddingTop: "8px",
          },
        ],
        backgroundColor: "#FAFAF8",
        paddingAll: "0px",
      },
    },
  };
}

// ──────────────────────────────────────────────
//  すでに引いた場合の「今日は引き済み」メッセージ
// ──────────────────────────────────────────────
function createAlreadyDrawnMessage(card) {
  return createTarotFlexMessage(card, true);
}

// ──────────────────────────────────────────────
//  LINE Webhook ハンドラー
// ──────────────────────────────────────────────
app.post(
  "/webhook",
  line.middleware(config),
  async (req, res) => {
    try {
      const events = req.body.events;
      await Promise.all(events.map(handleEvent));
      res.status(200).send("OK");
    } catch (err) {
      console.error("Webhook error:", err);
      res.status(500).send("Internal Server Error");
    }
  }
);

async function handleEvent(event) {
  // テキストメッセージまたはポストバック（リッチメニューからのアクション）を処理
  if (event.type === "postback") {
    const data = event.postback.data;
    if (data === "action=tarot_draw") {
      await handleTarotDraw(event);
    }
    return;
  }

  if (event.type !== "message" || event.message.type !== "text") {
    return;
  }

  const text = event.message.text.trim();

  // タロット引くワードの判定
  const tarotTriggers = [
    "タロット",
    "占い",
    "カード",
    "引く",
    "今日の運勢",
    "運勢",
    "占って",
  ];
  const isTarotRequest = tarotTriggers.some((trigger) =>
    text.includes(trigger)
  );

  if (isTarotRequest) {
    await handleTarotDraw(event);
    return;
  }

  // その他のメッセージ → シンプルな返答
  await client.replyMessage({
    replyToken: event.replyToken,
    messages: [
      {
        type: "text",
        text: "リッチメニューの「🔮 今日のタロット」をタップして、今日の運勢を占ってみてね✨\n\nまたは「タロット」「占い」と入力しても引けるよ🌟",
      },
    ],
  });
}

// タロット占い実行
async function handleTarotDraw(event) {
  const userId = event.source.userId;

  if (hasDrawnToday(userId)) {
    // 今日すでに引いている場合は同じカードを表示
    const todaysCard = getTodaysDraw(userId);
    await client.replyMessage({
      replyToken: event.replyToken,
      messages: [createAlreadyDrawnMessage(todaysCard)],
    });
    return;
  }

  // 新たにカードを引く
  const { card, index } = drawCard();
  saveDraw(userId, index);

  await client.replyMessage({
    replyToken: event.replyToken,
    messages: [createTarotFlexMessage(card, false)],
  });
}

// ヘルスチェック
app.get("/", (req, res) => {
  res.send("✨ スピカのタロット占いBot 稼働中 ✨");
});

app.listen(PORT, () => {
  console.log(`🔮 スピカのタロットBot起動: http://localhost:${PORT}`);
  console.log(`📡 Webhook URL: http://localhost:${PORT}/webhook`);
});
