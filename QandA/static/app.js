const app = document.querySelector("#app");
const authbox = document.querySelector("#authbox");

const state = {
  user: null,
  dmSummary: null,
  categories: [],
  siteMessage: "",
  siteMessageId: "",
  timeoutUntil: 0,
  timeoutTimer: null,
};

const categoryCopy = {
  en: ["Programming", "Technology", "AI", "Math", "Science", "Study", "School", "Language", "Career", "Business", "Design", "Gaming", "Life", "Other"],
  ja: ["プログラミング", "テクノロジー", "AI", "数学", "科学", "学習", "学校", "語学", "キャリア", "ビジネス", "デザイン", "ゲーム", "生活", "その他"],
};
let isStaticPreview = location.protocol === "file:" || location.hostname.endsWith("github.io") || location.hostname.endsWith("netlify.app");
const usesStaticFileNavigation = location.protocol === "file:" || location.hostname.endsWith("github.io");

const staticAuthKey = "qanda_static_auth";
const staticUsersKey = "qanda_static_users";
const staticQuestionsKey = "qanda_static_questions";
const staticAnswersKey = "qanda_static_answers";
const staticChoicesKey = "qanda_static_choices";
const staticLikesKey = "qanda_static_likes";
const staticLikeRewardsKey = "qanda_static_like_rewards";
const staticSubscriptionsKey = "qanda_static_subscriptions";
const staticDmsKey = "qanda_static_dms";
const staticDmReadsKey = "qanda_static_dm_reads";
const staticAdminCommandPasswordKey = "qanda_static_admin_command_password";
const controlAPasswordDraftKey = "qanda_control_a_password_draft";
const staticSiteMessageKey = "qanda_static_site_message";
const staticSiteMessageSeenKey = "qanda_static_site_message_seen";
const staticRankRewardKey = "qanda_static_rank_rewards";
const staticIpBansKey = "qanda_static_ip_bans";
const staticDeviceIdKey = "qanda_static_device_id";
const languageKey = "qanda_language";
const themeColorKey = "qanda_theme_color";
const likeRewardWindowSeconds = 3 * 24 * 60 * 60;
const questionBoostCost = 100;
const questionBoostSeconds = 60 * 60;
const onlineWindowSeconds = 5 * 60;
const profileChangeCost = 30;
const postColorApplyCost = 100;
const themePalettes = {
  teal: { teal: "#137f78", tealDark: "#0b5f59", amber: "#d89122", bg: "#f7f4ef", paper: "#fffdf9", line: "#ddd7cc" },
  blue: { teal: "#2563eb", tealDark: "#1d4ed8", amber: "#0891b2", bg: "#f5f7fb", paper: "#ffffff", line: "#dbe3ef" },
  rose: { teal: "#be3455", tealDark: "#8f243d", amber: "#d97706", bg: "#fbf6f7", paper: "#ffffff", line: "#ead9dd" },
  green: { teal: "#21845a", tealDark: "#16613f", amber: "#b7791f", bg: "#f4f8f2", paper: "#ffffff", line: "#d8e4d2" },
};
const onlineColorItems = [
  { id: "green", nameEn: "Green", nameJa: "グリーン", color: "#1f8f4d", price: 0 },
  { id: "blue", nameEn: "Blue", nameJa: "ブルー", color: "#2563eb", price: 100 },
  { id: "rose", nameEn: "Rose", nameJa: "ローズ", color: "#be3455", price: 250 },
  { id: "gold", nameEn: "Gold", nameJa: "ゴールド", color: "#d89122", price: 1000 },
  { id: "violet", nameEn: "Violet", nameJa: "バイオレット", color: "#7c3aed", price: 2500 },
  { id: "cyan", nameEn: "Cyan", nameJa: "シアン", color: "#0891b2", price: 5000 },
  { id: "red", nameEn: "Red", nameJa: "レッド", color: "#d95f50", price: 10000 },
  { id: "cyan-magenta", nameEn: "Cyan / Magenta", nameJa: "シアン / マゼンタ", color: "#0891b2", price: 3500, animation: "qanda-online-cyan-magenta 3.8s ease-in-out infinite" },
  { id: "turquoise-sunset", nameEn: "Turquoise Blue / Sunset Orange", nameJa: "ターコイズブルー / サンセットオレンジ", color: "#12b8c8", price: 5000, animation: "qanda-online-turquoise-sunset 4s ease-in-out infinite" },
  { id: "lavender-lemon", nameEn: "Lavender / Lemon Yellow", nameJa: "ラベンダー / レモンイエロー", color: "#a78bfa", price: 7500, animation: "qanda-online-lavender-lemon 4.2s ease-in-out infinite" },
  { id: "mint-salmon", nameEn: "Mint Green / Salmon Pink", nameJa: "ミントグリーン / サーモンピンク", color: "#62d6a4", price: 10000, animation: "qanda-online-mint-salmon 4.4s ease-in-out infinite" },
];
const postColorItems = [
  { id: "paper", nameEn: "Paper", nameJa: "ペーパー", bg: "#fffdf9", border: "#ddd7cc", price: 0 },
  { id: "mint", nameEn: "Mint", nameJa: "ミント", bg: "#eefaf3", border: "#8bcfa8", price: 1000 },
  { id: "blush", nameEn: "Blush", nameJa: "ブラッシュ", bg: "#fff1f3", border: "#f2a7b5", price: 2500 },
  { id: "sky", nameEn: "Sky", nameJa: "スカイ", bg: "#eef6ff", border: "#93c5fd", price: 5000 },
  { id: "gold", nameEn: "Gold", nameJa: "ゴールド", bg: "#fff7df", border: "#e4b64b", price: 10000 },
  { id: "lavender", nameEn: "Lavender", nameJa: "ラベンダー", bg: "#f5f0ff", border: "#c4b5fd", price: 25000 },
  { id: "sunset", nameEn: "Sunset", nameJa: "サンセット", bg: "#fff0e8", border: "#fb923c", price: 50000 },
  { id: "premium", nameEn: "Premium", nameJa: "プレミアム", bg: "#fff8e8", border: "#d4af37", price: 100000 },
  { id: "cyan-magenta", nameEn: "Cyan / Magenta", nameJa: "シアン / マゼンタ", bg: "#eefbff", border: "#0891b2", price: 10000, animation: "qanda-online-cyan-magenta 3.8s ease-in-out infinite" },
  { id: "turquoise-sunset", nameEn: "Turquoise Blue / Sunset Orange", nameJa: "ターコイズブルー / サンセットオレンジ", bg: "#effdfb", border: "#12b8c8", price: 25000, animation: "qanda-online-turquoise-sunset 4s ease-in-out infinite" },
  { id: "lavender-lemon", nameEn: "Lavender / Lemon Yellow", nameJa: "ラベンダー / レモンイエロー", bg: "#faf5ff", border: "#a78bfa", price: 50000, animation: "qanda-online-lavender-lemon 4.2s ease-in-out infinite" },
  { id: "mint-salmon", nameEn: "Mint Green / Salmon Pink", nameJa: "ミントグリーン / サーモンピンク", bg: "#f0fdf4", border: "#62d6a4", price: 100000, animation: "qanda-online-mint-salmon 4.4s ease-in-out infinite" },
];
const authCopy = {
  en: {
    navQuestions: "Posts",
    navAsk: "Post",
    navMypage: "My Page",
    navDm: "DM",
    navShop: "Shop",
    navSettings: "Settings",
    navControl: "Control A",
    language: "Language",
    heroEyebrow: "Knowledge earns tokens",
    heroTitle: "Post, answer, and grow shared knowledge.",
    heroText: "A practical community site with posts, answers, likes, best answers, DM, and rankings.",
    loginTitle: "Log in",
    registerTitle: "Create account",
    loginLead: "Log in with your sign-in ID and password.",
    registerLead: "Earn tokens when people like your posts.",
    name: "Sign-in ID",
    displayName: "User name",
    signInId: "Sign-in ID",
    privateSignInId: "Private sign-in ID",
    profileIcon: "Photo icon",
    profilePhotoHint: "Choose a photo from your device.",
    profileSettings: "Profile",
    profileSaved: "Profile saved.",
    profileChangeCost: "Profile changes are free the first time, then cost 30 tokens.",
    profileNoChange: "No profile changes to save.",
    nameRequired: "Enter a user name.",
    tokenUnit: "token",
    password: "Password",
    loginButton: "Log in",
    registerButton: "Create account",
    toRegister: "No account yet? ",
    registerLink: "Create one",
    toLogin: "Already registered? ",
    loginLink: "Log in",
    demo: "Admin demo ID: demo / password123",
    loginRequired: "Log in required",
    questionRequired: "Enter a title, body, and category.",
    questionNotFound: "Post not found",
    answerRequired: "Enter an answer.",
    commentRequired: "Enter a comment.",
    choiceRequired: "Add at least two choices.",
    alreadyVoted: "You already voted.",
    yourVoteShown: "Your vote is shown above.",
    alreadyAnswered: "You already answered.",
    alreadyCommented: "You already commented.",
    yourAnswer: "Your answer",
    cannotLikeOwnPost: "You cannot like your own post.",
    cannotLikeNormalComment: "You cannot like comments on normal posts.",
    deletePost: "Delete post",
    deletePostConfirm: "Delete this post? You will lose 5 tokens.",
    postDeleted: "Post deleted. -5 tokens",
    notEnoughTokens: "Not enough tokens.",
    itemNotOwned: "Buy this item first.",
    shopBought: "Bought and equipped.",
    shopAccessBought: "Access bought.",
    shopEquipped: "Equipped.",
    postColor: "Post color",
    postColorCost: "Colored posts cost 100 tokens each time.",
    noPostColor: "No color",
    cannotSendSelf: "You cannot send tokens to yourself.",
    tokenSent: "Tokens sent.",
    sendTokens: "Send Tokens",
    sendTokensLead: "Send tokens to someone you like.",
    sendTo: "Send to",
    sendAmount: "Amount",
    sendTokenButton: "Send tokens",
    noSendTargets: "No users to send to.",
    dmTitle: "DM",
    dmLead: "Send direct messages and tokens.",
    conversations: "Conversations",
    startDm: "Start DM",
    chooseUser: "User",
    openChat: "Open chat",
    directMessage: "Message",
    messagePlaceholder: "Write a message.",
    sendMessage: "Send",
    dmSent: "DM sent.",
    latestDm: "Latest DM",
    noMessages: "No messages yet.",
    unreadChats: "unread",
    tokenAmount: "Tokens",
    boostQuestion: "Boost Post",
    boostQuestionCost: "Boost this post to the top for 1 hour. Cost: 100 tokens.",
    boostDone: "Post boosted for 1 hour.",
    boosted: "Boosted",
    subscribe: "Subscribe",
    subscribed: "Subscribed",
    subscriberCount: "sub",
    subscribeDone: "Subscribed to this channel.",
    unsubscribeDone: "Unsubscribed.",
    cannotSubscribeSelf: "You cannot subscribe to yourself.",
    wrongLogin: "Sign-in ID or password is incorrect",
    banned: "This user is banned",
    nameTaken: "This sign-in ID is already taken",
    newUser: "New user",
    controlPasswordWrong: "Control A password is incorrect",
    deletedQuestion: "Deleted post",
    adminRequired: "Admin permission is required",
    userNotFound: "User not found",
    cannotBanSelf: "You cannot ban yourself",
    newPasswordShort: "New password must be at least 4 characters.",
    invalidTarget: "Invalid target",
    invalidCommand: "Invalid command",
    networkError: "Request failed",
    password: "Password",
    open: "Open",
    close: "Close",
    login: "Log in",
    register: "Register",
    logout: "Log out",
    bestToast: "Best answer selected. The answerer received 30 tokens.",
    bestAlreadySelected: "Best answer can only be selected once.",
    all: "All",
    countSuffix: "",
    noQuestions: "No posts yet. Be the first to post.",
    search: "Search",
    searchPlaceholder: "Search title or body",
    category: "Category",
    questionsTitle: "Posts",
    questionDetailTitle: "Post Detail",
    userPostsTitle: "User Posts",
    shopTitle: "Shop",
    shopLead: "Buy online colors and post color access with tokens.",
    onlineColors: "Online colors",
    postColors: "Post colors",
    shopColor: "Color",
    shopAnimatedColor: "Animated color",
    owned: "Owned",
    equipped: "Equipped",
    buyAndEquip: "Buy and equip",
    buyAccess: "Buy access",
    equip: "Equip",
    ranking: "Ranking",
    top10Ranking: "Top 10 Ranking",
    choiceType: "Choice",
    commentType: "Answer Question",
    normalPostType: "Normal Post",
    like: "Like",
    viewAnswers: "View answers",
    viewComments: "View comments",
    viewResults: "View results",
    answerCount: "Answers",
    commentCount: "Comments",
    voteCount: "Votes",
    solved: "Solved",
    bestSelected: "Best answer selected",
    answers: "Answers",
    comments: "Comments",
    noAnswers: "No answers yet.",
    noComments: "No comments yet.",
    loginToAnswer: "Log in to answer.",
    loginToComment: "Log in to comment.",
    choices: "Choices",
    votes: "votes",
    bestAnswer: "Best Answer",
    makeBest: "Make best answer",
    answerByChoice: "Vote with a choice",
    answer: "Answer",
    comment: "Comment",
    answerBody: "Answer body",
    commentBody: "Comment body",
    answerPlaceholder: "Write a helpful answer.",
    commentPlaceholder: "Write a comment.",
    postAnswer: "Post answer",
    postComment: "Post comment",
    answerPosted: "Answer posted.",
    commentPosted: "Comment posted.",
    askTitle: "Post",
    askLead: "Enter a title, body, and category.",
    title: "Title",
    answerType: "Post type",
    choice1: "Choice 1",
    choice2: "Choice 2",
    choice3: "Choice 3",
    choice4: "Choice 4",
    choiceOption: "Choice",
    addChoice: "Add choice",
    removeChoice: "Remove choice",
    yourVote: "Your vote",
    exampleYes: "Example: Yes",
    exampleNo: "Example: No",
    optional: "Optional",
    postPhoto: "Post photo",
    postPhotoHint: "Optional photo shown on the post.",
    body: "Body",
    submit: "Post",
    mypage: "My Page",
    myTokens: "tokens earned",
    myAnswers: "My Answers",
    myQuestions: "My Posts",
    noMyAnswers: "No answers yet.",
    noMyQuestions: "No posts yet.",
    enterPassword: "Enter the password.",
    adminHead: "Post Management",
    adminLead: "Manage visibility and Control A actions.",
    controlPassword: "Control A password",
    ban: "BAN",
    user: "User",
    status: "Status",
    banUser: "Delete account",
    unbanUser: "Unban",
    run: "Run",
    tokenPlusMinus: "Tokens + / -",
    amount: "Amount",
    apply: "Apply",
    giftAll: "Give Tokens to Everyone",
    giftAmount: "Amount",
    giftMessage: "Message",
    giftMessagePlaceholder: "Optional message shown to everyone",
    giftAllButton: "Give to everyone",
    timeout: "TIME OUT",
    timeoutDays: "Days",
    timeoutButton: "Apply timeout",
    clearTimeout: "Clear timeout",
    ipBan: "IP BAN",
    ipBanValue: "IP / device ID",
    ipBanPlaceholder: "Paste an IP or device ID",
    currentDevice: "Current device ID",
    ipBanButton: "Ban IP",
    ipUnbanButton: "Unban IP",
    noIpBans: "No IP bans.",
    accountDeleted: "Account deleted.",
    deletedUser: "Deleted account",
    settingsTitle: "Settings",
    settingsLead: "Change your profile, language, and image color.",
    imageColor: "Image color",
    colorTeal: "Teal",
    colorBlue: "Blue",
    colorRose: "Rose",
    colorGreen: "Green",
    settingsSaved: "Settings saved.",
    timeoutUntil: "Timeout until",
    timedOut: "This user is timed out.",
    timeoutRemoved: "TIME OUT removed.",
    timeoutScreenTitle: "YOUGOT TIMEOUT",
    timeoutRemaining: "Remaining time",
    timeoutExpired: "TIME OUT expired. Reload or log in again.",
    ipBanned: "This device is IP banned.",
    dailyRankReward: "Daily ranking reward: 10 tokens",
    adminMessage: "Admin Message",
    entryMessage: "All Chat",
    entryMessageLabel: "Large one-time message shown to everyone",
    emptyHides: "Leave empty to hide",
    save: "Save",
    changePassword: "Change Password",
    newControlPassword: "New Control A password",
    change: "Change",
    users: "Users",
    noUsers: "No users.",
    general: "User",
    using: "Active",
    bannedStatus: "Banned",
    questions: "Posts",
    noAdminQuestions: "No posts.",
    adminAnswers: "Answers",
    noAdminAnswers: "No answers.",
    answerTo: "answer to",
    hidden: "Hidden",
    visible: "Visible",
    show: "Show",
    hide: "Hide",
    commandDone: "Control A executed.",
    notFound: "Page not found.",
  },
  ja: {
    navQuestions: "投稿一覧",
    navAsk: "投稿",
    navMypage: "マイページ",
    navDm: "DM",
    navShop: "ショップ",
    navSettings: "設定",
    navControl: "コントロールA",
    language: "言語",
    heroEyebrow: "知識でトークンを獲得",
    heroTitle: "投稿して、回答して、知識を積み上げる。",
    heroText: "投稿、回答、いいね、ベストアンサー、DM、ランキングまで備えたコミュニティサイトです。",
    loginTitle: "ログイン",
    registerTitle: "ユーザー登録",
    loginLead: "サインインIDとパスワードでログインしてください。",
    registerLead: "投稿にいいねされるとトークンが貯まります。",
    name: "サインインID",
    displayName: "ユーザーネーム",
    signInId: "サインインID",
    privateSignInId: "自分だけ見えるサインインID",
    profileIcon: "写真アイコン",
    profilePhotoHint: "端末から写真を選んでください。",
    profileSettings: "プロフィール",
    profileSaved: "プロフィールを保存しました。",
    profileChangeCost: "プロフィール変更は初回無料、2回目から30トークンです。",
    profileNoChange: "プロフィール変更はありません。",
    nameRequired: "ユーザーネームを入力してください。",
    tokenUnit: "トークン",
    password: "パスワード",
    loginButton: "ログイン",
    registerButton: "登録する",
    toRegister: "アカウントがない場合は ",
    registerLink: "登録",
    toLogin: "登録済みの場合は ",
    loginLink: "ログイン",
    demo: "管理者デモID: demo / password123",
    loginRequired: "ログインが必要です",
    questionRequired: "タイトル、本文、カテゴリーを入力してください",
    questionNotFound: "ポストが見つかりません",
    answerRequired: "回答本文を入力してください",
    commentRequired: "コメント本文を入力してください",
    choiceRequired: "選択肢を2つ以上入力してください",
    alreadyVoted: "すでに投票済みです。",
    yourVoteShown: "自分の投票は上に表示されています。",
    alreadyAnswered: "すでに回答済みです。",
    alreadyCommented: "すでにコメント済みです。",
    yourAnswer: "自分の回答",
    cannotLikeOwnPost: "自分の投稿にはいいねできません。",
    cannotLikeNormalComment: "ノーマル投稿のコメントにはいいねできません。",
    deletePost: "ポスト削除",
    deletePostConfirm: "このポストを削除しますか？5トークン減ります。",
    postDeleted: "ポストを削除しました。-5トークン",
    notEnoughTokens: "トークンが足りません。",
    itemNotOwned: "先に購入してください。",
    shopBought: "購入して装備しました。",
    shopAccessBought: "使用権を購入しました。",
    shopEquipped: "装備しました。",
    postColor: "ポストカラー",
    postColorCost: "色付きポストは投稿するたびに100トークンかかります。",
    noPostColor: "色なし",
    cannotSendSelf: "自分にはトークンを送れません。",
    tokenSent: "トークンを送りました。",
    sendTokens: "トークンを送る",
    sendTokensLead: "好きな人にトークンを送れます。",
    sendTo: "送る相手",
    sendAmount: "数",
    sendTokenButton: "トークン送信",
    noSendTargets: "送れるユーザーがいません。",
    dmTitle: "DM",
    dmLead: "ダイレクトメッセージとトークンを送れます。",
    conversations: "会話",
    startDm: "DMを始める",
    chooseUser: "ユーザー",
    openChat: "チャットを開く",
    directMessage: "メッセージ",
    messagePlaceholder: "メッセージを書く",
    sendMessage: "送信",
    dmSent: "DMを送りました。",
    latestDm: "最新DM",
    noMessages: "メッセージはまだありません。",
    unreadChats: "未読",
    tokenAmount: "トークン",
    boostQuestion: "ポストをブースト",
    boostQuestionCost: "このポストを1時間だけトップに出します。費用: 100トークン。",
    boostDone: "ポストを1時間ブーストしました。",
    boosted: "ブースト中",
    subscribe: "Subscribe",
    subscribed: "Subscribed",
    subscriberCount: "登録",
    subscribeDone: "チャンネル登録しました。",
    unsubscribeDone: "チャンネル登録を解除しました。",
    cannotSubscribeSelf: "自分のチャンネルは登録できません。",
    wrongLogin: "サインインIDまたはパスワードが違います",
    banned: "このユーザーはBANされています",
    nameTaken: "このサインインIDは登録済みです",
    newUser: "新規ユーザー",
    controlPasswordWrong: "コントロールAのパスワードが違います",
    deletedQuestion: "削除済みのポスト",
    adminRequired: "管理者権限が必要です",
    userNotFound: "ユーザーが見つかりません",
    cannotBanSelf: "自分自身はBANできません",
    newPasswordShort: "新しいパスワードは4文字以上にしてください",
    invalidTarget: "対象が不正です",
    invalidCommand: "コマンドが不正です",
    networkError: "通信に失敗しました",
    open: "開く",
    close: "閉じる",
    login: "ログイン",
    register: "登録",
    logout: "ログアウト",
    bestToast: "ベストアンサーに選びました。回答者に30トークン付与されました。",
    bestAlreadySelected: "ベストアンサーは1回だけ選べます。",
    all: "すべて",
    countSuffix: "件",
    noQuestions: "ポストはまだありません。最初の投稿をしてみましょう。",
    search: "検索",
    searchPlaceholder: "タイトルや本文を検索",
    category: "カテゴリー",
    questionsTitle: "投稿一覧",
    questionDetailTitle: "ポスト詳細",
    userPostsTitle: "ユーザー投稿",
    shopTitle: "ショップ",
    shopLead: "トークンでオンラインカラーとポストカラーの使用権を買えます。",
    onlineColors: "オンラインカラー",
    postColors: "ポストカラー",
    shopColor: "カラー",
    shopAnimatedColor: "アニメーションカラー",
    owned: "所持中",
    equipped: "装備中",
    buyAndEquip: "買って装備",
    buyAccess: "使用権を買う",
    equip: "装備",
    ranking: "ランキング",
    top10Ranking: "TOP10ランキング",
    choiceType: "選択形式",
    commentType: "回答式質問",
    normalPostType: "ノーマル投稿",
    like: "いいね",
    viewAnswers: "回答を見る",
    viewComments: "コメントを見る",
    viewResults: "結果を見る",
    answerCount: "回答",
    commentCount: "コメント",
    voteCount: "投票",
    solved: "解決済み",
    bestSelected: "ベストアンサー選定済み",
    answers: "回答",
    comments: "コメント",
    noAnswers: "まだ回答がありません。",
    noComments: "まだコメントがありません。",
    loginToAnswer: "ログインすると回答できます。",
    loginToComment: "ログインするとコメントできます。",
    choices: "選択肢",
    votes: "票",
    bestAnswer: "ベストアンサー",
    makeBest: "ベストアンサーにする",
    answerByChoice: "選択肢で投票する",
    answer: "回答する",
    comment: "コメントする",
    answerBody: "回答本文",
    commentBody: "コメント本文",
    answerPlaceholder: "役に立つ回答を書いてください。",
    commentPlaceholder: "コメントを書いてください。",
    postAnswer: "回答を投稿",
    postComment: "コメントを投稿",
    answerPosted: "回答を投稿しました。",
    commentPosted: "コメントを投稿しました。",
    askTitle: "投稿",
    askLead: "タイトル、本文、カテゴリーを入力してください。",
    title: "タイトル",
    answerType: "投稿タイプ",
    choice1: "選択肢 1",
    choice2: "選択肢 2",
    choice3: "選択肢 3",
    choice4: "選択肢 4",
    choiceOption: "選択肢",
    addChoice: "選択肢を増やす",
    removeChoice: "選択肢を減らす",
    yourVote: "あなたの投票",
    exampleYes: "例: はい",
    exampleNo: "例: いいえ",
    optional: "任意",
    postPhoto: "ポスト写真",
    postPhotoHint: "任意でポストに写真を載せられます。",
    body: "本文",
    submit: "投稿する",
    mypage: "マイページ",
    myTokens: "さんの獲得トークン",
    myAnswers: "自分の回答",
    myQuestions: "自分の投稿",
    noMyAnswers: "回答はまだありません。",
    noMyQuestions: "投稿はまだありません。",
    enterPassword: "パスワードを入力してください。",
    adminHead: "投稿管理",
    adminLead: "投稿と回答の表示/非表示を切り替えられます。",
    controlPassword: "コントロールAパスワード",
    ban: "BAN",
    user: "ユーザー",
    status: "状態",
    banUser: "アカウント削除",
    unbanUser: "解除する",
    run: "実行",
    tokenPlusMinus: "トークン + / -",
    amount: "増減数",
    apply: "反映",
    giftAll: "全員トークン配り",
    giftAmount: "配布数",
    giftMessage: "メッセージ",
    giftMessagePlaceholder: "全員に表示するメッセージ（任意）",
    giftAllButton: "全員に配る",
    timeout: "TIME OUT",
    timeoutDays: "日数",
    timeoutButton: "TIME OUTする",
    clearTimeout: "TIME OUT解除",
    ipBan: "IP BAN",
    ipBanValue: "IP / 端末ID",
    ipBanPlaceholder: "IPまたは端末IDを入力",
    currentDevice: "現在の端末ID",
    ipBanButton: "IP BANする",
    ipUnbanButton: "IP BAN解除",
    noIpBans: "IP BANはありません。",
    accountDeleted: "アカウントを削除しました。",
    deletedUser: "削除済みアカウント",
    settingsTitle: "設定",
    settingsLead: "プロフィール、言語、イメージカラーを変更できます。",
    imageColor: "イメージカラー",
    colorTeal: "ティール",
    colorBlue: "ブルー",
    colorRose: "ローズ",
    colorGreen: "グリーン",
    settingsSaved: "設定を保存しました。",
    timeoutUntil: "TIME OUT期限",
    timedOut: "このユーザーはTIME OUT中です。",
    timeoutRemoved: "TIME OUTを解除しました。",
    timeoutScreenTitle: "YOUGOT TIMEOUT",
    timeoutRemaining: "残り時間",
    timeoutExpired: "TIME OUTが終了しました。再読み込みまたはログインし直してください。",
    ipBanned: "この端末はIP BANされています。",
    dailyRankReward: "ランキング報酬: 10トークン",
    adminMessage: "管理者メッセージ",
    entryMessage: "全員チャット",
    entryMessageLabel: "全員に1回だけ大画面で表示するメッセージ",
    emptyHides: "空にすると非表示",
    save: "保存",
    changePassword: "パスワード変更",
    newControlPassword: "新しいコントロールAパスワード",
    change: "変更",
    users: "ユーザー",
    noUsers: "ユーザーはいません。",
    general: "一般",
    using: "利用中",
    bannedStatus: "BAN中",
    questions: "投稿",
    noAdminQuestions: "投稿はありません。",
    adminAnswers: "回答",
    noAdminAnswers: "回答はありません。",
    answerTo: "への回答",
    hidden: "非表示",
    visible: "表示中",
    show: "表示する",
    hide: "非表示にする",
    commandDone: "コントロールAを実行しました。",
    notFound: "ページが見つかりません。",
  },
};

function currentLanguage() {
  const lang = localStorage.getItem(languageKey);
  return authCopy[lang] ? lang : "en";
}

function tx(key) {
  const copy = authCopy[currentLanguage()];
  if (Object.prototype.hasOwnProperty.call(copy, key)) return copy[key];
  if (Object.prototype.hasOwnProperty.call(authCopy.en, key)) return authCopy.en[key];
  return key;
}

function tokenText(amount) {
  return `${Number(amount || 0)} ${tx("tokenUnit")}`;
}

function currentThemeColor() {
  const color = localStorage.getItem(themeColorKey);
  return themePalettes[color] ? color : "teal";
}

function applyThemeColor() {
  const palette = themePalettes[currentThemeColor()];
  const root = document.documentElement;
  root.style.setProperty("--bg", palette.bg);
  root.style.setProperty("--paper", palette.paper);
  root.style.setProperty("--line", palette.line);
  root.style.setProperty("--teal", palette.teal);
  root.style.setProperty("--teal-dark", palette.tealDark);
  root.style.setProperty("--amber", palette.amber);
}

function itemName(item) {
  return currentLanguage() === "ja" ? item.nameJa : item.nameEn;
}

function onlineColorItem(id) {
  return onlineColorItems.find((item) => item.id === id) || onlineColorItems[0];
}

function postColorItem(id) {
  return postColorItems.find((item) => item.id === id) || postColorItems[0];
}

function safeOnlineColorId(id) {
  return onlineColorItem(String(id || "green")).id;
}

function safePostColorId(id) {
  return postColorItem(String(id || "paper")).id;
}

function ownedIds(value, defaultId) {
  const ids = Array.isArray(value) ? value.map(String) : [];
  return Array.from(new Set([defaultId, ...ids]));
}

function fallbackCategories() {
  return categoryCopy[currentLanguage()] || categoryCopy.en;
}

function readJsonStorage(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) || fallback;
  } catch {
    return fallback;
  }
}

function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

function currentDeviceId() {
  let id = localStorage.getItem(staticDeviceIdKey);
  if (!id) {
    id = `device-${Math.random().toString(36).slice(2, 10)}-${Date.now().toString(36)}`;
    localStorage.setItem(staticDeviceIdKey, id);
  }
  return id;
}

function staticIpBans() {
  return readJsonStorage(staticIpBansKey, []);
}

function isDeviceBanned() {
  const id = currentDeviceId();
  return staticIpBans().some((item) => item.value === id && item.banned);
}

function isTimedOut(user) {
  return Number(user?.timeout_until || 0) > Math.floor(Date.now() / 1000);
}

function safeProfilePhoto(icon) {
  const clean = String(icon || "").trim();
  return /^data:image\/(png|jpe?g|webp|gif);base64,/i.test(clean) ? clean : "";
}

function displayName(user) {
  return String(user?.name || user?.login_id || tx("deletedUser"));
}

function isOnlineUser(user) {
  return Math.floor(Date.now() / 1000) - Number(user?.last_seen_at || 0) <= onlineWindowSeconds;
}

function publicUser(user) {
  const { password, login_id, ...rest } = user;
  return {
    ...rest,
    name: displayName(user),
    icon: safeProfilePhoto(user.icon),
    online: isOnlineUser(user),
    online_color: safeOnlineColorId(user.online_color),
    post_color: safePostColorId(user.post_color),
    subscriber_count: subscriberCountForUser(user.id),
  };
}

function normalizeStaticUser(user) {
  const legacyDemo = Number(user.id) === 1 && user.is_admin && ["Demo User", "デモユーザー"].includes(String(user.name || ""));
  const loginId = String(user.login_id || (legacyDemo ? "demo" : user.name) || `user${user.id}`).trim();
  return {
    ...user,
    login_id: loginId,
    name: String(user.name || loginId || tx("newUser")).trim(),
    icon: safeProfilePhoto(user.icon),
    last_seen_at: Number(user.last_seen_at || 0),
    profile_change_free_used: Boolean(user.profile_change_free_used),
    online_color: safeOnlineColorId(user.online_color),
    owned_online_colors: ownedIds(user.owned_online_colors, "green").filter((id) => onlineColorItems.some((item) => item.id === id)),
    post_color: safePostColorId(user.post_color),
    owned_post_colors: ownedIds(user.owned_post_colors, "paper").filter((id) => postColorItems.some((item) => item.id === id)),
  };
}

function avatarHtml(icon, online = false, onlineColor = "green") {
  const photo = safeProfilePhoto(icon);
  const item = onlineColorItem(safeOnlineColorId(onlineColor));
  const animation = item.animation ? `;--online-animation:${item.animation}` : "";
  return `<span class="user-icon ${online ? "online" : ""}" style="--online-color:${item.color}${animation}">${photo ? `<img src="${escapeHtml(photo)}" alt="" />` : ""}</span>`;
}

function userNameHtml(name, icon, online = false, subscriberCount = 0, userId = 0, onlineColor = "green") {
  const content = `${avatarHtml(icon, online, onlineColor)}<span>${escapeHtml(name)}</span><span class="subscriber-count">${Number(subscriberCount || 0)} ${tx("subscriberCount")}</span>`;
  const id = Number(userId || 0);
  if (!id) return `<span class="user-name">${content}</span>`;
  return `<a class="user-name user-link" href="/users/${id}" data-link>${content}</a>`;
}

function postCardStyle(q) {
  const item = postColorItem(safePostColorId(q?.post_color));
  const animation = item.animation ? `;--post-animation:${item.animation}` : "";
  return `style="--post-bg:${item.bg};--post-border:${item.border}${animation}"`;
}

function staticTimedOutUser() {
  const userId = Number(localStorage.getItem(staticAuthKey));
  const user = staticUsers().find((item) => item.id === userId);
  return user && isTimedOut(user) ? user : null;
}

function formatRemainingTime(untilSeconds) {
  const total = Math.max(0, Number(untilSeconds || 0) - Math.floor(Date.now() / 1000));
  const days = Math.floor(total / 86400);
  const hours = Math.floor((total % 86400) / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${days}d ${String(hours).padStart(2, "0")}h ${String(minutes).padStart(2, "0")}m ${String(seconds).padStart(2, "0")}s`;
}

function rankedUsers(limit = 10) {
  return staticUsers()
    .filter((user) => Number.isFinite(Number(user.id)) && user.name && !user.banned)
    .sort((a, b) => Number(b.tokens || 0) - Number(a.tokens || 0) || Number(a.id) - Number(b.id))
    .slice(0, limit);
}

function staticUsers() {
  const users = readJsonStorage(staticUsersKey, null);
  if (users) {
    const activeUsers = users.filter((user) => !user.banned).map(normalizeStaticUser);
    const changed = activeUsers.length !== users.length || JSON.stringify(activeUsers) !== JSON.stringify(users);
    if (changed) writeJsonStorage(staticUsersKey, activeUsers);
    return activeUsers;
  }
  const seeded = [
    {
      id: 1,
      login_id: "demo",
      name: currentLanguage() === "ja" ? "デモユーザー" : "Demo User",
      icon: "",
      password: "password123",
      tokens: 120,
      is_admin: true,
      banned: false,
      timeout_until: 0,
      created_at: 1781696000,
    },
  ];
  localStorage.setItem(staticUsersKey, JSON.stringify(seeded));
  return seeded;
}

function staticCurrentUser() {
  const userId = Number(localStorage.getItem(staticAuthKey));
  const user = staticUsers().find((item) => item.id === userId);
  if (!user || user.banned || isTimedOut(user) || isDeviceBanned()) return null;
  const { password, ...publicUser } = user;
  return { ...publicUser, subscriber_count: subscriberCountForUser(user.id) };
}

function touchStaticCurrentUser() {
  const userId = Number(localStorage.getItem(staticAuthKey));
  if (!userId || isDeviceBanned()) return null;
  const users = staticUsers();
  const user = users.find((item) => item.id === userId);
  if (!user || user.banned || isTimedOut(user)) return null;
  user.last_seen_at = Math.floor(Date.now() / 1000);
  writeJsonStorage(staticUsersKey, users);
  const { password, ...publicUser } = user;
  return { ...publicUser, subscriber_count: subscriberCountForUser(user.id) };
}

function staticSiteMessageRecord() {
  const raw = localStorage.getItem(staticSiteMessageKey) || "";
  if (!raw) return { id: "", message: "" };
  try {
    const record = JSON.parse(raw);
    return { id: String(record.id || ""), message: String(record.message || "") };
  } catch {
    return { id: "legacy-site-message", message: raw };
  }
}

function setStaticSiteMessage(message) {
  const cleanMessage = String(message || "").trim();
  if (!cleanMessage) {
    localStorage.removeItem(staticSiteMessageKey);
    return;
  }
  writeJsonStorage(staticSiteMessageKey, {
    id: `message-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
    message: cleanMessage,
  });
}

function siteMessageViewerId() {
  return String(localStorage.getItem(staticAuthKey) || currentDeviceId());
}

function hasSeenSiteMessage(messageId) {
  if (!messageId) return true;
  const seen = readJsonStorage(staticSiteMessageSeenKey, {});
  return Array.isArray(seen[messageId]) && seen[messageId].includes(siteMessageViewerId());
}

function markSiteMessageSeen(messageId) {
  if (!messageId) return;
  const seen = readJsonStorage(staticSiteMessageSeenKey, {});
  const viewer = siteMessageViewerId();
  const viewers = Array.isArray(seen[messageId]) ? seen[messageId] : [];
  if (!viewers.includes(viewer)) viewers.push(viewer);
  seen[messageId] = viewers;
  writeJsonStorage(staticSiteMessageSeenKey, seen);
}

function applyDailyRankReward() {
  const userId = Number(localStorage.getItem(staticAuthKey));
  if (!userId || isDeviceBanned()) return false;
  const users = staticUsers();
  const user = users.find((item) => item.id === userId);
  if (!user || user.banned || isTimedOut(user)) return false;
  const topIds = rankedUsers(10).map((item) => item.id);
  if (!topIds.includes(user.id)) return false;
  const rewards = readJsonStorage(staticRankRewardKey, {});
  const today = todayKey();
  if (rewards[user.id] === today) return false;
  user.tokens = Number(user.tokens || 0) + 10;
  rewards[user.id] = today;
  writeJsonStorage(staticUsersKey, users);
  writeJsonStorage(staticRankRewardKey, rewards);
  return true;
}

function writeJsonStorage(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function deleteStaticUser(userId) {
  const id = Number(userId);
  const users = staticUsers().filter((user) => user.id !== id);
  const rewards = readJsonStorage(staticRankRewardKey, {});
  const likes = staticLikes();
  const likeRewards = staticLikeRewards();
  const subscriptions = staticSubscriptions();
  const dms = staticDms();
  const dmReads = staticDmReads();
  delete rewards[id];
  Object.keys(likes).forEach((key) => {
    likes[key] = likes[key].filter((likedUserId) => Number(likedUserId) !== id);
    if (!likes[key].length) delete likes[key];
  });
  Object.keys(likeRewards).forEach((key) => {
    likeRewards[key] = likeRewards[key].filter((likedUserId) => Number(likedUserId) !== id);
    if (!likeRewards[key].length) delete likeRewards[key];
  });
  delete subscriptions[id];
  Object.keys(subscriptions).forEach((key) => {
    subscriptions[key] = (Array.isArray(subscriptions[key]) ? subscriptions[key] : []).filter((authorId) => Number(authorId) !== id);
    if (!subscriptions[key].length) delete subscriptions[key];
  });
  delete dmReads[id];
  Object.keys(dmReads).forEach((key) => {
    if (!dmReads[key] || typeof dmReads[key] !== "object") {
      delete dmReads[key];
      return;
    }
    delete dmReads[key][id];
    if (!Object.keys(dmReads[key]).length) delete dmReads[key];
  });
  writeJsonStorage(staticUsersKey, users);
  writeJsonStorage(staticRankRewardKey, rewards);
  writeJsonStorage(staticLikesKey, likes);
  writeJsonStorage(staticLikeRewardsKey, likeRewards);
  writeJsonStorage(staticSubscriptionsKey, subscriptions);
  writeJsonStorage(staticDmsKey, dms.filter((message) => Number(message.from_id) !== id && Number(message.to_id) !== id));
  writeJsonStorage(staticDmReadsKey, dmReads);
  if (Number(localStorage.getItem(staticAuthKey)) === id) localStorage.removeItem(staticAuthKey);
}

function staticQuestions() {
  return readJsonStorage(staticQuestionsKey, []);
}

function staticAnswers() {
  return readJsonStorage(staticAnswersKey, []);
}

function staticChoices() {
  return readJsonStorage(staticChoicesKey, []);
}

function staticLikes() {
  return readJsonStorage(staticLikesKey, {});
}

function staticLikeRewards() {
  return readJsonStorage(staticLikeRewardsKey, {});
}

function staticSubscriptions() {
  return readJsonStorage(staticSubscriptionsKey, {});
}

function staticDms() {
  return readJsonStorage(staticDmsKey, []);
}

function staticDmReads() {
  return readJsonStorage(staticDmReadsKey, {});
}

function markDmRead(userId, partnerId, untilSeconds) {
  const reads = staticDmReads();
  const userKey = String(Number(userId));
  const partnerKey = String(Number(partnerId));
  reads[userKey] = reads[userKey] || {};
  reads[userKey][partnerKey] = Math.max(Number(reads[userKey][partnerKey] || 0), Number(untilSeconds || 0));
  writeJsonStorage(staticDmReadsKey, reads);
}

function dmPreviewText(message) {
  if (!message) return "";
  const amount = Number(message.token_amount || 0);
  const body = String(message.body || "");
  return amount ? `${tokenText(amount)}${body ? ` / ${body}` : ""}` : body;
}

function dmSummaryForUser(userId) {
  const id = Number(userId);
  const users = staticUsers();
  const reads = staticDmReads()[id] || {};
  const messages = staticDms()
    .filter((message) => Number(message.from_id) === id || Number(message.to_id) === id)
    .sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0));
  const unreadPartnerIds = new Set();
  messages.forEach((message) => {
    if (Number(message.to_id) !== id) return;
    const partnerId = Number(message.from_id);
    if (Number(message.created_at || 0) > Number(reads[partnerId] || 0)) unreadPartnerIds.add(partnerId);
  });
  const latest = messages[0] || null;
  if (!latest) return { latest: null, unread_count: unreadPartnerIds.size };
  const partnerId = Number(latest.from_id) === id ? Number(latest.to_id) : Number(latest.from_id);
  const partner = users.find((user) => Number(user.id) === partnerId && !user.banned);
  return {
    latest: partner ? {
      partner: publicUser(partner),
      preview: dmPreviewText(latest),
      created_at: latest.created_at,
    } : null,
    unread_count: unreadPartnerIds.size,
  };
}

function dmPartnersForUser(userId) {
  const id = Number(userId);
  const users = staticUsers();
  const messages = staticDms().filter((message) => Number(message.from_id) === id || Number(message.to_id) === id);
  const latestByPartner = new Map();
  messages.forEach((message) => {
    const partnerId = Number(message.from_id) === id ? Number(message.to_id) : Number(message.from_id);
    const previous = latestByPartner.get(partnerId);
    if (!previous || Number(message.created_at || 0) > Number(previous.created_at || 0)) latestByPartner.set(partnerId, message);
  });
  return Array.from(latestByPartner.entries())
    .map(([partnerId, latest]) => {
      const user = users.find((item) => Number(item.id) === Number(partnerId) && !item.banned);
      return user ? { user: publicUser(user), latest } : null;
    })
    .filter(Boolean)
    .sort((a, b) => Number(b.latest.created_at || 0) - Number(a.latest.created_at || 0));
}

function subscriberCountForUser(authorId) {
  const targetId = Number(authorId);
  if (!targetId) return 0;
  return Object.values(staticSubscriptions()).reduce((count, list) => {
    const ids = Array.isArray(list) ? list.map(Number) : [];
    return count + (ids.includes(targetId) ? 1 : 0);
  }, 0);
}

function isSubscribedToAuthor(authorId) {
  const userId = Number(localStorage.getItem(staticAuthKey));
  if (!userId) return false;
  const subscriptions = staticSubscriptions();
  const list = Array.isArray(subscriptions[userId]) ? subscriptions[userId].map(Number) : [];
  return list.includes(Number(authorId));
}

function subscribedAuthorIdsForCurrentUser() {
  const userId = Number(localStorage.getItem(staticAuthKey));
  if (!userId) return new Set();
  const subscriptions = staticSubscriptions();
  const list = Array.isArray(subscriptions[userId]) ? subscriptions[userId].map(Number) : [];
  return new Set(list);
}

function likeKey(targetType, targetId) {
  return `${targetType}:${Number(targetId)}`;
}

function canRewardLike(target) {
  return Math.floor(Date.now() / 1000) - Number(target.created_at || 0) <= likeRewardWindowSeconds;
}

function activeBoostUntil(question) {
  const boostUntil = Number(question.boost_until || 0);
  return boostUntil > Math.floor(Date.now() / 1000) ? boostUntil : 0;
}

function isNormalPostType(answerType) {
  return answerType === "normal";
}

function isAnswerQuestionType(answerType) {
  return answerType === "comment";
}

function isChoiceQuestionType(answerType) {
  return answerType === "choice";
}

function sortedQuestionFeed(questions) {
  const subscribedAuthors = subscribedAuthorIdsForCurrentUser();
  return questions
    .map((question) => ({
      question,
      random: Math.random() - (subscribedAuthors.has(Number(question.user_id)) ? 0.35 : 0),
    }))
    .sort((a, b) => {
      const boostSort = activeBoostUntil(b.question) - activeBoostUntil(a.question);
      if (boostSort) return boostSort;
      return a.random - b.random;
    })
    .map((item) => item.question);
}

function toggleStaticSubscription(authorId) {
  const user = staticCurrentUser();
  if (!user) throw new Error(tx("loginRequired"));
  const targetId = Number(authorId || 0);
  if (!targetId) throw new Error(tx("invalidTarget"));
  if (targetId === Number(user.id)) throw new Error(tx("cannotSubscribeSelf"));
  if (!staticUsers().some((item) => Number(item.id) === targetId && !item.banned)) throw new Error(tx("userNotFound"));
  const subscriptions = staticSubscriptions();
  const list = Array.isArray(subscriptions[user.id]) ? subscriptions[user.id].map(Number) : [];
  const nextSubscribed = !list.includes(targetId);
  subscriptions[user.id] = nextSubscribed ? [...list, targetId] : list.filter((id) => id !== targetId);
  if (!subscriptions[user.id].length) delete subscriptions[user.id];
  writeJsonStorage(staticSubscriptionsKey, subscriptions);
  return {
    subscribed: nextSubscribed,
    message: nextSubscribed ? tx("subscribeDone") : tx("unsubscribeDone"),
  };
}

function publicLikeInfo(targetType, targetId) {
  const userId = Number(localStorage.getItem(staticAuthKey));
  const likedUsers = staticLikes()[likeKey(targetType, targetId)] || [];
  return {
    like_count: likedUsers.length,
    liked: Boolean(userId && likedUsers.some((item) => Number(item) === userId)),
  };
}

function toggleStaticLike(targetType, targetId) {
  const user = staticCurrentUser();
  if (!user) throw new Error(tx("loginRequired"));
  const cleanType = targetType === "answer" ? "answer" : "question";
  const id = Number(targetId || 0);
  const target = cleanType === "answer"
    ? staticAnswers().find((item) => item.id === id && !item.hidden)
    : staticQuestions().find((item) => item.id === id && !item.hidden);
  if (!target) throw new Error(tx("invalidTarget"));
  if (cleanType === "answer") {
    const parentQuestion = staticQuestions().find((item) => Number(item.id) === Number(target.question_id));
    if (parentQuestion && isNormalPostType(parentQuestion.answer_type)) throw new Error(tx("cannotLikeNormalComment"));
  }
  if (Number(target.user_id) === Number(user.id)) throw new Error(tx("cannotLikeOwnPost"));
  const likes = staticLikes();
  const likeRewards = staticLikeRewards();
  const key = likeKey(cleanType, id);
  const likedUsers = Array.isArray(likes[key]) ? likes[key].map(Number) : [];
  const rewardedUsers = Array.isArray(likeRewards[key]) ? likeRewards[key].map(Number) : [];
  const nextLiked = !likedUsers.includes(user.id);
  likes[key] = nextLiked ? [...likedUsers, user.id] : likedUsers.filter((item) => item !== user.id);
  if (!likes[key].length) delete likes[key];
  const shouldReward = nextLiked && canRewardLike(target) && !rewardedUsers.includes(user.id);
  const shouldRemoveReward = !nextLiked && rewardedUsers.includes(user.id);
  if (shouldReward && !rewardedUsers.includes(user.id)) {
    likeRewards[key] = [...rewardedUsers, user.id];
  }
  if (shouldRemoveReward) {
    likeRewards[key] = rewardedUsers.filter((item) => item !== user.id);
  }
  if (likeRewards[key] && !likeRewards[key].length) delete likeRewards[key];
  const users = staticUsers();
  const owner = users.find((item) => Number(item.id) === Number(target.user_id));
  if (owner && (shouldReward || shouldRemoveReward)) {
    owner.tokens = Math.max(Number(owner.tokens || 0) + (shouldReward ? 10 : -10), 0);
    writeJsonStorage(staticUsersKey, users);
  }
  writeJsonStorage(staticLikesKey, likes);
  writeJsonStorage(staticLikeRewardsKey, likeRewards);
  return { liked: nextLiked, likes: likes[key]?.length || 0 };
}

function sendStaticTokens(toUserId, amountValue) {
  const fromUser = staticCurrentUser();
  if (!fromUser) throw new Error(tx("loginRequired"));
  const toId = Number(toUserId || 0);
  const amount = Math.floor(Number(amountValue || 0));
  if (!toId || amount <= 0) throw new Error(tx("invalidTarget"));
  if (toId === Number(fromUser.id)) throw new Error(tx("cannotSendSelf"));
  const users = staticUsers();
  const sender = users.find((user) => Number(user.id) === Number(fromUser.id));
  const receiver = users.find((user) => Number(user.id) === toId && !user.banned);
  if (!sender || !receiver) throw new Error(tx("userNotFound"));
  if (Number(sender.tokens || 0) < amount) throw new Error(tx("notEnoughTokens"));
  sender.tokens = Number(sender.tokens || 0) - amount;
  receiver.tokens = Number(receiver.tokens || 0) + amount;
  writeJsonStorage(staticUsersKey, users);
  return { ok: true, message: tx("tokenSent") };
}

function sendStaticDm(toUserId, messageText, amountValue) {
  const fromUser = staticCurrentUser();
  if (!fromUser) throw new Error(tx("loginRequired"));
  const toId = Number(toUserId || 0);
  const amount = Math.floor(Number(amountValue || 0));
  const message = String(messageText || "").trim();
  if (!toId || (message.length < 1 && amount <= 0)) throw new Error(tx("invalidTarget"));
  if (toId === Number(fromUser.id)) throw new Error(tx("cannotSendSelf"));
  const users = staticUsers();
  const sender = users.find((user) => Number(user.id) === Number(fromUser.id));
  const receiver = users.find((user) => Number(user.id) === toId && !user.banned);
  if (!sender || !receiver) throw new Error(tx("userNotFound"));
  if (amount > 0) {
    if (Number(sender.tokens || 0) < amount) throw new Error(tx("notEnoughTokens"));
    sender.tokens = Number(sender.tokens || 0) - amount;
    receiver.tokens = Number(receiver.tokens || 0) + amount;
    writeJsonStorage(staticUsersKey, users);
  }
  const dms = staticDms();
  dms.push({
    id: nextId(dms),
    from_id: Number(sender.id),
    to_id: Number(receiver.id),
    body: message,
    token_amount: amount,
    created_at: Math.floor(Date.now() / 1000),
  });
  writeJsonStorage(staticDmsKey, dms);
  return { ok: true, message: tx("dmSent") };
}

function boostStaticQuestion(questionId) {
  const user = staticCurrentUser();
  if (!user) throw new Error(tx("loginRequired"));
  const questions = staticQuestions();
  const question = questions.find((item) => Number(item.id) === Number(questionId) && !item.hidden);
  if (!question) throw new Error(tx("questionNotFound"));
  const users = staticUsers();
  const payer = users.find((item) => Number(item.id) === Number(user.id));
  if (!payer) throw new Error(tx("userNotFound"));
  if (Number(payer.tokens || 0) < questionBoostCost) throw new Error(tx("notEnoughTokens"));
  payer.tokens = Number(payer.tokens || 0) - questionBoostCost;
  question.boost_until = Math.floor(Date.now() / 1000) + questionBoostSeconds;
  writeJsonStorage(staticUsersKey, users);
  writeJsonStorage(staticQuestionsKey, questions);
  return { ok: true, boost_until: question.boost_until, message: tx("boostDone") };
}

function shopCatalogForUser(user) {
  const onlineOwned = ownedIds(user?.owned_online_colors, "green");
  const postOwned = ownedIds(user?.owned_post_colors, "paper");
  return {
    online_colors: onlineColorItems.map((item) => ({
      ...item,
      name: itemName(item),
      owned: onlineOwned.includes(item.id),
      equipped: safeOnlineColorId(user?.online_color) === item.id,
    })),
    post_colors: postColorItems.map((item) => ({
      ...item,
      name: itemName(item),
      owned: postOwned.includes(item.id),
      equipped: false,
    })),
  };
}

function buyOrEquipShopItem(itemType, itemId) {
  const currentUser = staticCurrentUser();
  if (!currentUser) throw new Error(tx("loginRequired"));
  const cleanType = itemType === "post" ? "post" : "online";
  const catalog = cleanType === "post" ? postColorItems : onlineColorItems;
  const item = catalog.find((entry) => entry.id === String(itemId || ""));
  if (!item) throw new Error(tx("invalidTarget"));
  const users = staticUsers();
  const user = users.find((entry) => Number(entry.id) === Number(currentUser.id));
  if (!user) throw new Error(tx("userNotFound"));
  const ownedKey = cleanType === "post" ? "owned_post_colors" : "owned_online_colors";
  const equipKey = cleanType === "post" ? "post_color" : "online_color";
  const defaultId = cleanType === "post" ? "paper" : "green";
  const owned = ownedIds(user[ownedKey], defaultId);
  let message = cleanType === "post" ? tx("owned") : tx("shopEquipped");
  if (!owned.includes(item.id)) {
    if (Number(user.tokens || 0) < Number(item.price || 0)) throw new Error(tx("notEnoughTokens"));
    user.tokens = Number(user.tokens || 0) - Number(item.price || 0);
    owned.push(item.id);
    message = cleanType === "post" ? tx("shopAccessBought") : tx("shopBought");
  }
  user[ownedKey] = owned;
  if (cleanType !== "post") user[equipKey] = item.id;
  writeJsonStorage(staticUsersKey, users);
  return { ok: true, user: publicUser(user), message, catalog: shopCatalogForUser(user) };
}

function removeLikeBucket(likes, targetType, targetId) {
  delete likes[likeKey(targetType, targetId)];
}

function deleteStaticQuestion(questionId, userId) {
  const id = Number(questionId);
  const questions = staticQuestions();
  const question = questions.find((item) => item.id === id && !item.hidden);
  if (!question) throw new Error(tx("questionNotFound"));
  if (Number(question.user_id) !== Number(userId)) throw new Error(tx("invalidTarget"));
  const relatedAnswers = staticAnswers().filter((answer) => answer.question_id === id);
  const likes = staticLikes();
  const likeRewards = staticLikeRewards();
  removeLikeBucket(likes, "question", id);
  removeLikeBucket(likeRewards, "question", id);
  relatedAnswers.forEach((answer) => {
    removeLikeBucket(likes, "answer", answer.id);
    removeLikeBucket(likeRewards, "answer", answer.id);
  });
  writeJsonStorage(staticQuestionsKey, questions.filter((item) => item.id !== id));
  writeJsonStorage(staticAnswersKey, staticAnswers().filter((answer) => answer.question_id !== id));
  writeJsonStorage(staticChoicesKey, staticChoices().filter((choice) => choice.question_id !== id));
  writeJsonStorage(staticLikesKey, likes);
  writeJsonStorage(staticLikeRewardsKey, likeRewards);
  const users = staticUsers();
  const owner = users.find((item) => Number(item.id) === Number(userId));
  if (owner) {
    owner.tokens = Math.max(Number(owner.tokens || 0) - 5, 0);
    writeJsonStorage(staticUsersKey, users);
  }
}

function nextId(items) {
  return items.length ? Math.max(...items.map((item) => Number(item.id) || 0)) + 1 : 1;
}

function staticPublicQuestion(question) {
  const author = staticUsers().find((user) => user.id === question.user_id);
  const answers = staticAnswers().filter((answer) => answer.question_id === question.id && !answer.hidden);
  const likes = publicLikeInfo("question", question.id);
  return {
    ...question,
    author_id: author ? author.id : 0,
    author: author ? displayName(author) : tx("deletedUser"),
    author_icon: author ? safeProfilePhoto(author.icon) : "",
    author_online: author ? isOnlineUser(author) : false,
    author_subscriber_count: author ? subscriberCountForUser(author.id) : 0,
    author_online_color: author ? safeOnlineColorId(author.online_color) : "green",
    post_color: safePostColorId(question.post_color),
    photo: safeProfilePhoto(question.photo),
    answer_count: answers.length,
    like_count: likes.like_count,
    liked: likes.liked,
    is_boosted: Boolean(activeBoostUntil(question)),
    boost_until: activeBoostUntil(question),
    subscribed_author: isSubscribedToAuthor(question.user_id),
  };
}

function staticPublicAnswer(answer) {
  const author = staticUsers().find((user) => user.id === answer.user_id);
  const question = staticQuestions().find((item) => item.id === answer.question_id);
  const likes = publicLikeInfo("answer", answer.id);
  return {
    ...answer,
    author_id: author ? author.id : 0,
    author: author ? displayName(author) : tx("deletedUser"),
    author_icon: author ? safeProfilePhoto(author.icon) : "",
    author_online: author ? isOnlineUser(author) : false,
    author_subscriber_count: author ? subscriberCountForUser(author.id) : 0,
    author_online_color: author ? safeOnlineColorId(author.online_color) : "green",
    like_count: likes.like_count,
    liked: likes.liked,
    is_best: Number(question?.best_answer_id || 0) === Number(answer.id),
  };
}

function staticQuestionChoices(questionId) {
  const answers = staticAnswers().filter((answer) => answer.question_id === questionId && !answer.hidden);
  const userId = Number(localStorage.getItem(staticAuthKey));
  return staticChoices()
    .filter((choice) => choice.question_id === questionId)
    .map((choice) => ({
      ...choice,
      vote_count: answers.filter((answer) => answer.choice_id === choice.id).length,
      selected: Boolean(userId && answers.some((answer) => answer.choice_id === choice.id && answer.user_id === userId)),
    }));
}

function staticAdminCommandPassword() {
  return localStorage.getItem(staticAdminCommandPasswordKey) || "RATGPT";
}

function requireStaticAdminCommand(body) {
  if (String(body.command_password || "") !== staticAdminCommandPassword()) {
    throw new Error(tx("controlPasswordWrong"));
  }
  return staticCurrentUser();
}

function staticAdminPayload() {
  const questions = staticQuestions().map(staticPublicQuestion).sort((a, b) => b.created_at - a.created_at);
  const allQuestions = staticQuestions();
  const answers = staticAnswers()
    .map((answer) => ({
      ...staticPublicAnswer(answer),
      question_title: allQuestions.find((question) => question.id === answer.question_id)?.title || tx("deletedQuestion"),
    }))
    .sort((a, b) => b.created_at - a.created_at);
  const users = staticUsers().map(publicUser);
  return { questions, answers, users, ip_bans: staticIpBans(), device_id: currentDeviceId() };
}

function parseBody(options) {
  try {
    return JSON.parse(options.body || "{}");
  } catch {
    return {};
  }
}

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const dateText = (seconds) => new Date(seconds * 1000).toLocaleString(currentLanguage() === "ja" ? "ja-JP" : "en-US", {
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
});

async function api(path, options = {}) {
  if (isStaticPreview) return mockApi(path, options);
  let reachedJsonApi = false;
  try {
    const res = await fetch(path, {
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      ...options,
    });
    const contentType = res.headers.get("Content-Type") || "";
    if (!contentType.includes("application/json")) {
      isStaticPreview = true;
      return mockApi(path, options);
    }
    reachedJsonApi = true;
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || tx("networkError"));
    return data;
  } catch (error) {
    if (reachedJsonApi) throw error;
    isStaticPreview = true;
    return mockApi(path, options);
  }
}

async function mockApi(path, options = {}) {
  const url = new URL(path, "http://local.preview");
  const method = options.method || "GET";
  const body = parseBody(options);
  await new Promise((resolve) => setTimeout(resolve, 80));
  if (url.pathname === "/api/me") {
    applyDailyRankReward();
    const messageRecord = staticSiteMessageRecord();
    const timedOutUser = staticTimedOutUser();
    const user = touchStaticCurrentUser();
    return {
      user,
      dm_summary: user ? dmSummaryForUser(user.id) : null,
      site_message: hasSeenSiteMessage(messageRecord.id) ? "" : messageRecord.message,
      site_message_id: hasSeenSiteMessage(messageRecord.id) ? "" : messageRecord.id,
      timeout_until: timedOutUser?.timeout_until || 0,
    };
  }
  if (url.pathname === "/api/categories") {
    return { categories: fallbackCategories() };
  }
  if (url.pathname === "/api/ranking") {
    const users = rankedUsers(10).map(publicUser);
    return {
      users,
    };
  }
  if (url.pathname === "/api/shop") {
    const user = staticCurrentUser();
    if (!user) throw new Error(tx("loginRequired"));
    return { user, ...shopCatalogForUser(user) };
  }
  if (url.pathname === "/api/shop/equip") {
    return buyOrEquipShopItem(body.item_type, body.item_id);
  }
  if (url.pathname === "/api/dms") {
    const user = staticCurrentUser();
    if (!user) throw new Error(tx("loginRequired"));
    const users = staticUsers()
      .filter((item) => !item.banned && Number(item.id) !== Number(user.id))
      .map(publicUser)
      .sort((a, b) => String(a.name).localeCompare(String(b.name)));
    return { users, threads: dmPartnersForUser(user.id) };
  }
  if (url.pathname.startsWith("/api/dms/") && method === "GET") {
    const user = staticCurrentUser();
    if (!user) throw new Error(tx("loginRequired"));
    const partnerId = Number(url.pathname.split("/")[3]);
    const partner = staticUsers().find((item) => Number(item.id) === partnerId && !item.banned);
    if (!partner || Number(partner.id) === Number(user.id)) throw new Error(tx("userNotFound"));
    const messages = staticDms()
      .filter((message) => {
        const fromId = Number(message.from_id);
        const toId = Number(message.to_id);
        return (fromId === Number(user.id) && toId === partnerId) || (fromId === partnerId && toId === Number(user.id));
      })
      .sort((a, b) => Number(a.created_at || 0) - Number(b.created_at || 0));
    const latestAt = messages.reduce((latest, message) => Math.max(latest, Number(message.created_at || 0)), 0);
    if (latestAt) markDmRead(user.id, partnerId, latestAt);
    return { partner: publicUser(partner), messages };
  }
  if (url.pathname === "/api/dms/send") {
    return sendStaticDm(body.user_id, body.message, body.amount);
  }
  if (url.pathname.startsWith("/api/users/") && url.pathname.endsWith("/posts")) {
    const userId = Number(url.pathname.split("/")[3]);
    const user = staticUsers().find((item) => Number(item.id) === userId && !item.banned);
    if (!user) throw new Error(tx("userNotFound"));
    const questions = staticQuestions()
      .filter((item) => !item.hidden && Number(item.user_id) === userId)
      .map(staticPublicQuestion)
      .sort((a, b) => Number(b.created_at || 0) - Number(a.created_at || 0));
    return { user: publicUser(user), questions };
  }
  if (url.pathname === "/api/questions") {
    if (method === "POST") {
      const user = staticCurrentUser();
      if (!user) throw new Error(tx("loginRequired"));
      const questions = staticQuestions();
      const choices = staticChoices();
      const answerType = ["choice", "normal", "comment"].includes(body.answer_type) ? body.answer_type : "comment";
      const requestedPostColor = safePostColorId(body.post_color);
      const question = {
        id: nextId(questions),
        user_id: user.id,
        title: String(body.title || "").trim(),
        body: String(body.body || "").trim(),
        photo: safeProfilePhoto(body.photo),
        post_color: requestedPostColor,
        category: String(body.category || "").trim(),
        answer_type: answerType,
        best_answer_id: null,
        hidden: 0,
        created_at: Math.floor(Date.now() / 1000),
      };
      if (!question.title || question.body.length < 10 || !question.category) {
        throw new Error(tx("questionRequired"));
      }
      if (!ownedIds(user.owned_post_colors, "paper").includes(requestedPostColor)) throw new Error(tx("itemNotOwned"));
      const choiceLabels = answerType === "choice"
        ? (Array.isArray(body.choices) ? body.choices : [])
          .map((label) => String(label || "").trim())
          .filter(Boolean)
          .slice(0, 8)
        : [];
      if (answerType === "choice" && choiceLabels.length < 2) throw new Error(tx("choiceRequired"));
      if (requestedPostColor !== "paper") {
        const users = staticUsers();
        const payer = users.find((item) => Number(item.id) === Number(user.id));
        if (!payer) throw new Error(tx("userNotFound"));
        if (Number(payer.tokens || 0) < postColorApplyCost) throw new Error(tx("notEnoughTokens"));
        payer.tokens = Number(payer.tokens || 0) - postColorApplyCost;
        writeJsonStorage(staticUsersKey, users);
      }
      questions.push(question);
      if (answerType === "choice") {
        choiceLabels.forEach((label) => {
          choices.push({
            id: nextId(choices),
            question_id: question.id,
            label,
            created_at: question.created_at,
          });
        });
        writeJsonStorage(staticChoicesKey, choices);
      }
      writeJsonStorage(staticQuestionsKey, questions);
      return { id: question.id };
    }
    const q = url.searchParams.get("q") || "";
    const category = url.searchParams.get("category") || "";
    const questions = sortedQuestionFeed(staticQuestions().filter((item) => !item.hidden).filter((item) => {
      const matchesText = !q || item.title.includes(q) || item.body.includes(q);
      const matchesCategory = !category || item.category === category;
      return matchesText && matchesCategory;
    })).map(staticPublicQuestion);
    return { questions };
  }
  if (url.pathname.startsWith("/api/questions/") && method === "GET") {
    const questionId = Number(url.pathname.split("/")[3]);
    const question = staticQuestions().find((item) => item.id === questionId && !item.hidden);
    if (!question) throw new Error(tx("questionNotFound"));
    const answers = staticAnswers()
      .filter((answer) => answer.question_id === questionId && !answer.hidden)
      .map(staticPublicAnswer)
      .sort((a, b) => Number(b.is_best) - Number(a.is_best) || Number(a.created_at || 0) - Number(b.created_at || 0));
    return {
      question: staticPublicQuestion(question),
      answers,
      choices: staticQuestionChoices(questionId),
    };
  }
  if (url.pathname.startsWith("/api/questions/") && method === "DELETE") {
    const user = staticCurrentUser();
    if (!user) throw new Error(tx("loginRequired"));
    const questionId = Number(url.pathname.split("/")[3]);
    deleteStaticQuestion(questionId, user.id);
    return { ok: true, message: tx("postDeleted") };
  }
  if (url.pathname === "/api/like") {
    return toggleStaticLike(body.target_type, body.target_id);
  }
  if (url.pathname === "/api/subscribe") {
    return toggleStaticSubscription(body.author_id);
  }
  if (url.pathname === "/api/tokens/send") {
    return sendStaticTokens(body.user_id, body.amount);
  }
  if (url.pathname.startsWith("/api/questions/") && url.pathname.endsWith("/boost")) {
    const questionId = Number(url.pathname.split("/")[3]);
    return boostStaticQuestion(questionId);
  }
  if (url.pathname.includes("/answers")) {
    const user = staticCurrentUser();
    if (!user) throw new Error(tx("loginRequired"));
    const questionId = Number(url.pathname.split("/")[3]);
    const question = staticQuestions().find((item) => item.id === questionId && !item.hidden);
    if (!question) throw new Error(tx("questionNotFound"));
    const answers = staticAnswers();
    const isChoiceQuestion = isChoiceQuestionType(question.answer_type);
    const isNormalPost = isNormalPostType(question.answer_type);
    const isAnswerQuestion = isAnswerQuestionType(question.answer_type);
    if (isChoiceQuestion && answers.some((item) => item.question_id === questionId && item.user_id === user.id && !item.hidden)) {
      throw new Error(tx("alreadyVoted"));
    }
    if (isAnswerQuestion && answers.some((item) => item.question_id === questionId && item.user_id === user.id && !item.hidden)) {
      throw new Error(tx("alreadyAnswered"));
    }
    if (isChoiceQuestion && !staticChoices().some((choice) => choice.id === Number(body.choice_id) && choice.question_id === questionId)) {
      throw new Error(tx("invalidTarget"));
    }
    const answer = {
      id: nextId(answers),
      question_id: questionId,
      user_id: user.id,
      body: isChoiceQuestion ? "" : String(body.body || "").trim(),
      choice_id: body.choice_id ? Number(body.choice_id) : null,
      hidden: 0,
      created_at: Math.floor(Date.now() / 1000),
    };
    if (isChoiceQuestion && !answer.choice_id) throw new Error(tx("invalidTarget"));
    if (!isChoiceQuestion && answer.body.length < 10) throw new Error(isNormalPost ? tx("commentRequired") : tx("answerRequired"));
    answers.push(answer);
    writeJsonStorage(staticAnswersKey, answers);
    return { id: answer.id, earned_tokens: 0, message: isNormalPost ? tx("commentPosted") : tx("answerPosted") };
  }
  if (url.pathname.includes("/best")) {
    const user = staticCurrentUser();
    if (!user) throw new Error(tx("loginRequired"));
    const questionId = Number(url.pathname.split("/")[3]);
    const answerId = Number(body.answer_id || 0);
    const questions = staticQuestions();
    const question = questions.find((item) => item.id === questionId && !item.hidden);
    if (!question) throw new Error(tx("questionNotFound"));
    if (!isAnswerQuestionType(question.answer_type)) throw new Error(tx("invalidTarget"));
    if (question.user_id !== user.id) throw new Error(tx("adminRequired"));
    if (question.best_answer_id) throw new Error(tx("bestAlreadySelected"));
    const answer = staticAnswers().find((item) => item.id === answerId && item.question_id === questionId && !item.hidden);
    if (!answer) throw new Error(tx("answerRequired"));
    question.best_answer_id = answer.id;
    writeJsonStorage(staticQuestionsKey, questions);
    const users = staticUsers();
    const answerer = users.find((item) => item.id === answer.user_id);
    if (answerer) {
      answerer.tokens = Number(answerer.tokens || 0) + 30;
      writeJsonStorage(staticUsersKey, users);
    }
    return { ok: true };
  }
  if (url.pathname === "/api/login") {
    const loginId = String(body.name || "").trim();
    const user = staticUsers().find((item) => (item.login_id === loginId || item.name === loginId) && item.password === body.password);
    if (!user) throw new Error(tx("wrongLogin"));
    if (user.banned) throw new Error(tx("banned"));
    if (isTimedOut(user)) throw new Error(tx("timedOut"));
    if (isDeviceBanned()) throw new Error(tx("ipBanned"));
    localStorage.setItem(staticAuthKey, String(user.id));
    return { ok: true };
  }
  if (url.pathname === "/api/register") {
    const users = staticUsers();
    const loginId = String(body.name || "").trim();
    const name = String(body.display_name || body.name || "").trim();
    if (users.some((item) => item.login_id === loginId)) throw new Error(tx("nameTaken"));
    if (!name) throw new Error(tx("nameRequired"));
    const user = {
      id: users.length ? Math.max(...users.map((item) => item.id)) + 1 : 1,
      login_id: loginId || `user${Date.now().toString(36)}`,
      name,
      icon: "",
      password: body.password,
      tokens: 0,
      is_admin: false,
      banned: false,
      timeout_until: 0,
      created_at: Math.floor(Date.now() / 1000),
    };
    users.push(user);
    localStorage.setItem(staticUsersKey, JSON.stringify(users));
    localStorage.setItem(staticAuthKey, String(user.id));
    return { ok: true };
  }
  if (url.pathname === "/api/logout") {
    localStorage.removeItem(staticAuthKey);
    return { ok: true };
  }
  if (url.pathname === "/api/mypage") {
    const user = staticCurrentUser();
    if (!user) throw new Error(tx("loginRequired"));
    const users = staticUsers()
      .filter((item) => !item.banned && Number(item.id) !== Number(user.id))
      .map(publicUser)
      .sort((a, b) => String(a.name).localeCompare(String(b.name)));
    const questions = staticQuestions()
      .filter((question) => question.user_id === user.id)
      .map(staticPublicQuestion)
      .sort((a, b) => b.created_at - a.created_at);
    const allQuestions = staticQuestions();
    const answers = staticAnswers()
      .filter((answer) => answer.user_id === user.id)
      .map((answer) => ({
        ...staticPublicAnswer(answer),
        question_title: allQuestions.find((question) => question.id === answer.question_id)?.title || tx("deletedQuestion"),
      }))
      .sort((a, b) => b.created_at - a.created_at);
    return { questions, answers, users };
  }
  if (url.pathname === "/api/settings/profile") {
    const currentUser = staticCurrentUser();
    if (!currentUser) throw new Error(tx("loginRequired"));
    const users = staticUsers();
    const user = users.find((item) => Number(item.id) === Number(currentUser.id));
    if (!user) throw new Error(tx("userNotFound"));
    const name = String(body.name || "").trim();
    if (!name) throw new Error(tx("nameRequired"));
    const nextName = name.slice(0, 40);
    const nextIcon = safeProfilePhoto(body.icon) || user.icon || "";
    const changed = nextName !== user.name || nextIcon !== (user.icon || "");
    if (!changed) return { user: publicUser(user), message: tx("profileNoChange") };
    if (user.profile_change_free_used && Number(user.tokens || 0) < profileChangeCost) throw new Error(tx("notEnoughTokens"));
    if (user.profile_change_free_used) {
      user.tokens = Math.max(Number(user.tokens || 0) - profileChangeCost, 0);
    }
    user.name = nextName;
    user.icon = nextIcon;
    user.profile_change_free_used = true;
    writeJsonStorage(staticUsersKey, users);
    return { user: publicUser(user), message: tx("profileSaved") };
  }
  if (url.pathname === "/api/admin/posts") {
    if (!staticCurrentUser()?.is_admin) throw new Error(tx("adminRequired"));
    return staticAdminPayload();
  }
  if (url.pathname === "/api/control-a/open") {
    requireStaticAdminCommand(body);
    return staticAdminPayload();
  }
  if (url.pathname === "/api/admin/command") {
    const currentUser = requireStaticAdminCommand(body);
    const users = staticUsers();
    if (body.command === "ban") {
      const target = users.find((user) => user.id === Number(body.user_id));
      if (!target) throw new Error(tx("userNotFound"));
      if (currentUser && target.id === currentUser.id && body.banned) throw new Error(tx("cannotBanSelf"));
      if (body.banned) {
        deleteStaticUser(target.id);
        return { ok: true, message: tx("accountDeleted") };
      }
      target.banned = false;
      writeJsonStorage(staticUsersKey, users);
      return { ok: true };
    }
    if (body.command === "tokens") {
      const target = users.find((user) => user.id === Number(body.user_id));
      if (!target) throw new Error(tx("userNotFound"));
      target.tokens = Math.max(Number(target.tokens || 0) + Number(body.amount || 0), 0);
      writeJsonStorage(staticUsersKey, users);
      return { ok: true };
    }
    if (body.command === "gift_all") {
      users.filter((user) => !user.banned).forEach((user) => {
        user.tokens = Math.max(Number(user.tokens || 0) + Number(body.amount || 0), 0);
      });
      writeJsonStorage(staticUsersKey, users);
      if (String(body.message || "").trim()) setStaticSiteMessage(body.message);
      return { ok: true };
    }
    if (body.command === "timeout") {
      const target = users.find((user) => user.id === Number(body.user_id));
      if (!target) throw new Error(tx("userNotFound"));
      const days = Number(body.days || 0);
      target.timeout_until = days > 0 ? Math.floor(Date.now() / 1000) + Math.round(days * 86400) : 0;
      writeJsonStorage(staticUsersKey, users);
      return { ok: true, message: days > 0 ? tx("commandDone") : tx("timeoutRemoved") };
    }
    if (body.command === "ip_ban") {
      const value = String(body.ip_value || "").trim();
      if (!value) throw new Error(tx("invalidTarget"));
      const bans = staticIpBans();
      const existing = bans.find((item) => item.value === value);
      if (existing) {
        existing.banned = Boolean(body.banned);
        existing.updated_at = Math.floor(Date.now() / 1000);
      } else {
        bans.push({ value, banned: Boolean(body.banned), created_at: Math.floor(Date.now() / 1000), updated_at: Math.floor(Date.now() / 1000) });
      }
      writeJsonStorage(staticIpBansKey, bans);
      return { ok: true };
    }
    if (body.command === "site_message") {
      setStaticSiteMessage(body.message);
      return { ok: true };
    }
    if (body.command === "change_password") {
      const newPassword = String(body.new_password || "");
      if (newPassword.length < 4) throw new Error(tx("newPasswordShort"));
      localStorage.setItem(staticAdminCommandPasswordKey, newPassword);
      return { ok: true };
    }
    if (body.command === "toggle_visibility") {
      const targetType = String(body.target_type || "");
      const targetId = Number(body.target_id || 0);
      const hidden = Boolean(body.hidden);
      if (targetType === "question") {
        const questions = staticQuestions();
        const question = questions.find((item) => item.id === targetId);
        if (!question) throw new Error(tx("questionNotFound"));
        question.hidden = hidden ? 1 : 0;
        writeJsonStorage(staticQuestionsKey, questions);
        return { ok: true };
      }
      if (targetType === "answer") {
        const answers = staticAnswers();
        const answer = answers.find((item) => item.id === targetId);
        if (!answer) throw new Error(tx("answerRequired"));
        answer.hidden = hidden ? 1 : 0;
        writeJsonStorage(staticAnswersKey, answers);
        return { ok: true };
      }
      throw new Error(tx("invalidTarget"));
    }
    throw new Error(tx("invalidCommand"));
  }
  return {};
}

async function refreshMe() {
  const data = await api("/api/me");
  state.user = data.user;
  state.dmSummary = data.dm_summary || null;
  state.siteMessage = data.site_message || "";
  state.siteMessageId = data.site_message_id || "";
  state.timeoutUntil = Number(data.timeout_until || 0);
  renderShellText();
  renderAuth();
  renderTimeoutScreen();
  renderSiteMessage();
}

function renderShellText() {
  document.documentElement.lang = currentLanguage();
  document.title = `${pageTitle()} | QandA Hub`;
  document.querySelectorAll('a[href="/"]').forEach((el) => {
    if (!el.classList.contains("brand")) el.textContent = tx("navQuestions");
  });
  document.querySelectorAll('a[href="/ask"]').forEach((el) => { el.textContent = tx("navAsk"); });
  document.querySelectorAll('a[href="/mypage"]').forEach((el) => { el.textContent = tx("navMypage"); });
  document.querySelectorAll('a[href="/dm"]').forEach((el) => { el.textContent = tx("navDm"); });
  document.querySelectorAll('a[href="/shop"]').forEach((el) => { el.textContent = tx("navShop"); });
  document.querySelectorAll('a[href="/settings"]').forEach((el) => { el.textContent = tx("navSettings"); });
  document.querySelectorAll('a[href="/admin"]').forEach((el) => { el.textContent = tx("navControl"); });
}

function pageTitle() {
  const path = normalizePath(location.pathname);
  if (path === "/" || path === "/questions") return tx("questionsTitle");
  if (path.startsWith("/questions/")) return tx("questionDetailTitle");
  if (path.startsWith("/users/")) return tx("userPostsTitle");
  if (path === "/ask") return tx("askTitle");
  if (path === "/login") return tx("loginTitle");
  if (path === "/register") return tx("registerTitle");
  if (path === "/mypage") return tx("mypage");
  if (path === "/dm" || path.startsWith("/dm/")) return tx("dmTitle");
  if (path === "/shop") return tx("shopTitle");
  if (path === "/settings") return tx("settingsTitle");
  if (path === "/admin") return tx("navControl");
  return "QandA Hub";
}

function renderSiteMessage() {
  document.querySelector(".site-message-overlay")?.remove();
  if (state.timeoutUntil) return;
  if (!state.siteMessage) return;
  const el = document.createElement("div");
  el.className = "site-message-overlay";
  el.innerHTML = `
    <div class="site-message-box">
      <p class="eyebrow">${tx("adminMessage")}</p>
      <h1>${escapeHtml(state.siteMessage)}</h1>
      <button class="primary" data-action="close-site-message">OK</button>
    </div>
  `;
  document.body.append(el);
}

function renderTimeoutScreen() {
  document.querySelector(".timeout-overlay")?.remove();
  if (state.timeoutTimer) {
    clearInterval(state.timeoutTimer);
    state.timeoutTimer = null;
  }
  if (!state.timeoutUntil) return;
  const el = document.createElement("div");
  el.className = "timeout-overlay";
  el.innerHTML = `
    <div class="timeout-box">
      <p class="eyebrow">${tx("timeout")}</p>
      <h1>${tx("timeoutScreenTitle")}</h1>
      <p>${tx("timeoutRemaining")}</p>
      <strong id="timeout-countdown">${formatRemainingTime(state.timeoutUntil)}</strong>
    </div>
  `;
  document.body.append(el);
  const countdown = el.querySelector("#timeout-countdown");
  state.timeoutTimer = setInterval(() => {
    const remaining = Math.max(0, state.timeoutUntil - Math.floor(Date.now() / 1000));
    if (!remaining) {
      countdown.textContent = tx("timeoutExpired");
      clearInterval(state.timeoutTimer);
      state.timeoutTimer = null;
      return;
    }
    countdown.textContent = formatRemainingTime(state.timeoutUntil);
  }, 1000);
}

function openControlAPasswordScreen() {
  document.querySelector(".control-a-overlay")?.remove();
  const el = document.createElement("div");
  el.className = "control-a-overlay";
  el.innerHTML = `
    <form class="control-a-box" id="control-a-password-form">
      <label>
        <span>${tx("password")}</span>
        <input name="password" type="password" autocomplete="off" required />
      </label>
      <div class="actions">
        <button class="primary">${tx("open")}</button>
        <button type="button" data-action="close-control-a">${tx("close")}</button>
      </div>
    </form>
  `;
  document.body.append(el);
  el.querySelector("input")?.focus();
  el.querySelector("form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    const password = new FormData(event.currentTarget).get("password");
    sessionStorage.setItem(controlAPasswordDraftKey, String(password || ""));
    el.remove();
    navigate("/admin");
  });
}

function isTypingTarget(target) {
  return ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName) || target?.isContentEditable;
}

function renderAuth() {
  document.querySelectorAll(".admin-only").forEach((el) => {
    el.classList.toggle("hidden", !state.user?.is_admin);
  });
  if (!state.user) {
    authbox.innerHTML = `
      <a href="/login" data-link>${tx("login")}</a>
      <a class="button primary" href="/register" data-link>${tx("register")}</a>
    `;
    return;
  }
  authbox.innerHTML = `
    <span class="stat">${userNameHtml(state.user.name, state.user.icon, true, state.user.subscriber_count, state.user.id, state.user.online_color)} / ${tokenText(state.user.tokens)}</span>
    ${dmHeaderHtml()}
    <button class="link-button" data-action="logout">${tx("logout")}</button>
  `;
}

function dmHeaderHtml() {
  const summary = state.dmSummary || {};
  const latest = summary.latest;
  const unread = Number(summary.unread_count || 0);
  const badge = unread ? `<span class="dm-badge">${unread}</span>` : "";
  if (!latest?.partner) {
    return `<a class="dm-header-link" href="/dm" data-link><span>${tx("dmTitle")}</span>${badge}</a>`;
  }
  const preview = String(latest.preview || tx("dmTitle"));
  return `
    <a class="dm-header-link" href="/dm/${latest.partner.id}" data-link title="${escapeHtml(preview)}">
      <span class="dm-header-label">${tx("latestDm")}</span>
      <strong>${escapeHtml(latest.partner.name)}</strong>
      <span class="dm-header-preview">${escapeHtml(preview.slice(0, 42))}${preview.length > 42 ? "..." : ""}</span>
      ${badge}
    </a>
  `;
}

function toast(message) {
  const el = document.createElement("div");
  el.className = "toast";
  el.textContent = message;
  document.body.append(el);
  setTimeout(() => el.remove(), 3000);
}

function navigate(path) {
  if (usesStaticFileNavigation) {
    location.href = fileForRoute(path);
    return;
  }
  history.pushState({}, "", path);
  router();
}

function fileForRoute(path) {
  const cleanPath = path.split("?")[0];
  const files = {
    "/": "index.html",
    "/questions": "questions.html",
    "/ask": "ask.html",
    "/login": "login.html",
    "/register": "register.html",
    "/mypage": "mypage.html",
    "/dm": "dm.html",
    "/shop": "shop.html",
    "/settings": "settings.html",
    "/admin": "admin.html",
  };
  if (cleanPath.startsWith("/questions/")) return `question-detail.html?id=${cleanPath.split("/")[2] || 1}`;
  if (cleanPath.startsWith("/users/")) return `profile.html?id=${cleanPath.split("/")[2] || 1}`;
  if (cleanPath.startsWith("/dm/")) return `dm.html?id=${cleanPath.split("/")[2] || ""}`;
  return files[cleanPath] || "index.html";
}

document.addEventListener("click", async (event) => {
  const link = event.target.closest("[data-link]");
  if (link) {
    event.preventDefault();
    navigate(link.getAttribute("href"));
    return;
  }
  const action = event.target.closest("[data-action]")?.dataset.action;
  if (!action) return;
  try {
    if (action === "logout") {
      if (state.timeoutUntil) return;
      await api("/api/logout", { method: "POST", body: "{}" });
      await refreshMe();
      navigate("/");
    }
    if (action === "close-site-message") {
      markSiteMessageSeen(state.siteMessageId);
      state.siteMessage = "";
      state.siteMessageId = "";
      event.target.closest(".site-message-overlay")?.remove();
    }
    if (action === "close-control-a") {
      event.target.closest(".control-a-overlay")?.remove();
    }
    if (action === "like") {
      if (!state.user) return navigate("/login");
      const btn = event.target.closest("button");
      const data = await api("/api/like", {
        method: "POST",
        body: JSON.stringify({ target_type: btn.dataset.type, target_id: Number(btn.dataset.id) }),
      });
      btn.classList.toggle("liked", data.liked);
      btn.querySelector("span").textContent = data.likes;
    }
    if (action === "best") {
      const btn = event.target.closest("button");
      await api(`/api/questions/${btn.dataset.question}/best`, {
        method: "POST",
        body: JSON.stringify({ answer_id: Number(btn.dataset.answer) }),
      });
      toast(tx("bestToast"));
      router();
    }
    if (action === "delete-post") {
      const btn = event.target.closest("button");
      if (!confirm(tx("deletePostConfirm"))) return;
      const data = await api(`/api/questions/${btn.dataset.id}`, {
        method: "DELETE",
        body: "{}",
      });
      toast(data.message || tx("postDeleted"));
      await refreshMe();
      navigate("/questions");
    }
    if (action === "boost-question") {
      if (!state.user) return navigate("/login");
      const btn = event.target.closest("button");
      const data = await api(`/api/questions/${btn.dataset.id}/boost`, {
        method: "POST",
        body: "{}",
      });
      toast(data.message || tx("boostDone"));
      await refreshMe();
      router();
    }
    if (action === "subscribe-author") {
      if (!state.user) return navigate("/login");
      const btn = event.target.closest("button");
      const data = await api("/api/subscribe", {
        method: "POST",
        body: JSON.stringify({ author_id: Number(btn.dataset.author) }),
      });
      toast(data.message);
      await refreshMe();
      router();
    }
    if (action === "shop-equip") {
      if (!state.user) return navigate("/login");
      const btn = event.target.closest("button");
      const data = await api("/api/shop/equip", {
        method: "POST",
        body: JSON.stringify({ item_type: btn.dataset.type, item_id: btn.dataset.id }),
      });
      toast(data.message || tx("shopEquipped"));
      await refreshMe();
      renderShop();
    }
    if (action === "toggle-admin") {
      const btn = event.target.closest("button");
      const commandPassword = sessionStorage.getItem(controlAPasswordDraftKey);
      if (commandPassword) {
        await api("/api/admin/command", {
          method: "POST",
          body: JSON.stringify({
            command: "toggle_visibility",
            command_password: commandPassword,
            target_type: btn.dataset.type,
            target_id: Number(btn.dataset.id),
            hidden: btn.dataset.hidden !== "1",
          }),
        });
      } else {
        await api("/api/admin/toggle", {
          method: "POST",
          body: JSON.stringify({
            target_type: btn.dataset.type,
            target_id: Number(btn.dataset.id),
            hidden: btn.dataset.hidden !== "1",
          }),
        });
      }
      router();
    }
  } catch (error) {
    toast(error.message);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key !== "/" || event.metaKey || event.ctrlKey || event.altKey || isTypingTarget(event.target)) return;
  event.preventDefault();
  openControlAPasswordScreen();
});

window.addEventListener("popstate", router);

async function router() {
  const path = normalizePath(location.pathname);
  try {
    await refreshMe();
    if (path === "/") return state.user ? renderHome() : renderAuthForm("login");
    if (path === "/questions") return renderHome();
    if (path.startsWith("/questions/")) return renderQuestion(Number(path.split("/")[2]));
    if (path.startsWith("/users/")) return renderUserPosts(Number(path.split("/")[2]));
    if (path === "/ask") return renderAsk();
    if (path === "/login") return renderAuthForm("login");
    if (path === "/register") return renderAuthForm("register");
    if (path === "/mypage") return renderMypage();
    if (path === "/dm") return renderDm(0);
    if (path.startsWith("/dm/")) return renderDm(Number(path.split("/")[2]));
    if (path === "/shop") return renderShop();
    if (path === "/settings") return renderSettings();
    if (path === "/admin") return renderAdmin();
    renderNotFound();
  } catch (error) {
    app.innerHTML = `<div class="empty">${escapeHtml(error.message)}</div>`;
  }
}

function normalizePath(path) {
  if (path.endsWith("/index.html")) return "/";
  if (path.endsWith("/questions.html")) return "/questions";
  if (path.endsWith("/question-detail.html")) return `/questions/${new URLSearchParams(location.search).get("id") || 1}`;
  if (path.endsWith("/profile.html")) return `/users/${new URLSearchParams(location.search).get("id") || 1}`;
  if (path.endsWith("/ask.html")) return "/ask";
  if (path.endsWith("/login.html")) return "/login";
  if (path.endsWith("/register.html")) return "/register";
  if (path.endsWith("/mypage.html")) return "/mypage";
  if (path.endsWith("/dm.html")) {
    const id = new URLSearchParams(location.search).get("id");
    return id ? `/dm/${id}` : "/dm";
  }
  if (path.endsWith("/shop.html")) return "/shop";
  if (path.endsWith("/settings.html")) return "/settings";
  if (path.endsWith("/admin.html")) return "/admin";
  return path;
}

async function renderHome() {
  app.innerHTML = homeMarkup();
  await loadCategories();
  const searchInput = document.querySelector("#search-input");
  const categoryFilter = document.querySelector("#category-filter");
  categoryFilter.innerHTML = `<option value="">${tx("all")}</option>${state.categories.map((c) => `<option>${escapeHtml(c)}</option>`).join("")}`;
  const load = async () => {
    const params = new URLSearchParams();
    if (searchInput.value) params.set("q", searchInput.value);
    if (categoryFilter.value) params.set("category", categoryFilter.value);
    const data = await api(`/api/questions?${params}`);
    document.querySelector("#question-count").textContent = `${data.questions.length}${tx("countSuffix")}`;
    document.querySelector("#question-list").innerHTML = data.questions.length
      ? data.questions.map(questionCard).join("")
      : `<div class="empty">${tx("noQuestions")}</div>`;
  };
  searchInput.addEventListener("input", debounce(load, 250));
  categoryFilter.addEventListener("change", load);
  await Promise.all([load(), renderRanking()]);
}

async function renderUserPosts(userId) {
  const data = await api(`/api/users/${Number(userId || 0)}/posts`);
  app.innerHTML = `
    <section class="page-head">
      <h1>${tx("userPostsTitle")}</h1>
      <p>${userNameHtml(data.user.name, data.user.icon, data.user.online, data.user.subscriber_count, data.user.id, data.user.online_color)}</p>
      ${state.user && Number(state.user.id) !== Number(data.user.id) ? `<div class="actions"><a class="button primary" href="/dm/${data.user.id}" data-link>${tx("dmTitle")}</a></div>` : ""}
    </section>
    <section>
      <div class="section-title">
        <h2>${tx("questionsTitle")}</h2>
        <span>${data.questions.length}${tx("countSuffix")}</span>
      </div>
      <div class="question-list">
        ${data.questions.length ? data.questions.map(questionCard).join("") : `<div class="empty">${tx("noQuestions")}</div>`}
      </div>
    </section>
  `;
}

function homeMarkup() {
  return `
    <section class="toolbar">
      <label class="search">
        <span>${tx("search")}</span>
        <input id="search-input" type="search" placeholder="${tx("searchPlaceholder")}" />
      </label>
      <label>
        <span>${tx("category")}</span>
        <select id="category-filter"></select>
      </label>
    </section>
    <section class="layout">
      <div>
        <div class="section-title">
          <h2>${tx("questionsTitle")}</h2>
          <span id="question-count"></span>
        </div>
        <div id="question-list" class="question-list"></div>
      </div>
      <aside class="side-panel">
        <h2>${tx("top10Ranking")}</h2>
        <div id="ranking-list"></div>
      </aside>
    </section>
  `;
}

function questionCard(q) {
  const isChoice = isChoiceQuestionType(q.answer_type);
  const canHaveResponses = isAnswerQuestionType(q.answer_type) || isNormalPostType(q.answer_type) || isChoice;
  return `
    <article class="question-card ${q.is_boosted ? "boosted-card" : ""}" ${postCardStyle(q)}>
      <div class="meta">
        ${q.is_boosted ? `<span class="pill boost-pill">${tx("boosted")}</span>` : ""}
        <span class="pill">${escapeHtml(q.category)}</span>
        <span class="pill alt">${postTypeLabel(q.answer_type)}</span>
        ${userNameHtml(q.author, q.author_icon, q.author_online, q.author_subscriber_count, q.author_id, q.author_online_color)}
        <span>${dateText(q.created_at)}</span>
      </div>
      <h3><a href="/questions/${q.id}" data-link>${escapeHtml(q.title)}</a></h3>
      <p class="body-text">${escapeHtml(q.body).slice(0, 180)}${q.body.length > 180 ? "..." : ""}</p>
      ${postPhotoHtml(q.photo)}
      <div class="actions">
        <button class="like-button ${q.liked ? "liked" : ""}" data-action="like" data-type="question" data-id="${q.id}">${tx("like")} <span>${q.like_count}</span></button>
        ${canHaveResponses ? `<a class="button ghost" href="/questions/${q.id}" data-link>${cardDetailText(q)}</a>` : ""}
        ${canHaveResponses ? `<a class="stat" href="/questions/${q.id}" data-link>${cardCountText(q)} ${q.answer_count}</a>` : ""}
        ${isAnswerQuestionType(q.answer_type) && q.best_answer_id ? `<span class="stat">${tx("solved")}</span>` : ""}
        ${state.user ? `<span class="card-action-stack">
          ${subscribeButtonHtml(q)}
          <button class="boost-button" data-action="boost-question" data-id="${q.id}">${tx("boostQuestion")} / ${tokenText(questionBoostCost)}</button>
        </span>` : ""}
      </div>
    </article>
  `;
}

function responseText(q, answerKey, commentKey) {
  return tx(isNormalPostType(q.answer_type) ? commentKey : answerKey);
}

function cardDetailText(q) {
  if (isChoiceQuestionType(q.answer_type)) return tx("viewResults");
  return responseText(q, "viewAnswers", "viewComments");
}

function cardCountText(q) {
  if (isChoiceQuestionType(q.answer_type)) return tx("voteCount");
  return responseText(q, "answerCount", "commentCount");
}

function subscribeButtonHtml(q) {
  const authorId = Number(q.author_id || q.user_id || 0);
  if (!state.user || !authorId || Number(state.user.id) === authorId) return "";
  return `<button class="subscribe-button ${q.subscribed_author ? "subscribed" : ""}" data-action="subscribe-author" data-author="${authorId}">${q.subscribed_author ? tx("subscribed") : tx("subscribe")}</button>`;
}

function postPhotoHtml(photo) {
  const safePhoto = safeProfilePhoto(photo);
  return safePhoto ? `<figure class="post-photo"><img src="${escapeHtml(safePhoto)}" alt="" /></figure>` : "";
}

function postTypeLabel(answerType) {
  if (isChoiceQuestionType(answerType)) return tx("choiceType");
  if (isNormalPostType(answerType)) return tx("normalPostType");
  return tx("commentType");
}

async function renderQuestion(id) {
  const data = await api(`/api/questions/${id}`);
  const q = data.question;
  const isOwner = state.user && state.user.id === q.user_id;
  const isChoice = isChoiceQuestionType(q.answer_type);
  const isAnswerQuestion = isAnswerQuestionType(q.answer_type);
  const isNormalPost = isNormalPostType(q.answer_type);
  const hasTextResponses = isAnswerQuestion || isNormalPost;
  const hasVoted = isChoice && (data.choices || []).some((choice) => choice.selected);
  const myAnswer = isAnswerQuestion && state.user
    ? data.answers.find((answer) => Number(answer.user_id) === Number(state.user.id))
    : null;
  const hasCommented = Boolean(myAnswer);
  app.innerHTML = `
    <section class="question-detail">
      <article class="question-card ${q.is_boosted ? "boosted-card" : ""}" ${postCardStyle(q)}>
        <div class="meta">
          ${q.is_boosted ? `<span class="pill boost-pill">${tx("boosted")}</span>` : ""}
          <span class="pill">${escapeHtml(q.category)}</span>
          <span class="pill alt">${postTypeLabel(q.answer_type)}</span>
          ${userNameHtml(q.author, q.author_icon, q.author_online, q.author_subscriber_count, q.author_id, q.author_online_color)}
          <span>${dateText(q.created_at)}</span>
        </div>
        <h1>${escapeHtml(q.title)}</h1>
        <p class="body-text">${escapeHtml(q.body)}</p>
        ${postPhotoHtml(q.photo)}
        <div class="actions">
          <button class="like-button ${q.liked ? "liked" : ""}" data-action="like" data-type="question" data-id="${q.id}">${tx("like")} <span>${q.like_count}</span></button>
          ${subscribeButtonHtml(q)}
          ${state.user ? `<button class="boost-button" data-action="boost-question" data-id="${q.id}">${tx("boostQuestion")} / ${tokenText(questionBoostCost)}</button>` : ""}
          ${isOwner ? `<button class="danger-button" data-action="delete-post" data-id="${q.id}">${tx("deletePost")}</button>` : ""}
          ${isAnswerQuestion && q.best_answer_id ? `<span class="stat">${tx("bestSelected")}</span>` : ""}
        </div>
        ${state.user ? `<p class="meta">${tx("boostQuestionCost")}</p>` : ""}
      </article>
      ${isChoice ? choiceResultPanel(q, data.choices || []) : ""}
      ${hasTextResponses ? `<section>
        <div class="section-title"><h2>${responseText(q, "answers", "comments")}</h2><span>${data.answers.length}${tx("countSuffix")}</span></div>
        <div class="answer-list">
          ${data.answers.length ? data.answers.map((a) => answerCard(a, q, isOwner)).join("") : `<div class="empty">${responseText(q, "noAnswers", "noComments")}</div>`}
        </div>
      </section>` : ""}
      ${hasTextResponses || isChoice ? (state.user ? answerForm(q, data.choices || [], hasVoted, hasCommented, myAnswer) : `<div class="empty"><a href="/login" data-link>${tx("login")}</a> ${responseText(q, "loginToAnswer", "loginToComment")}</div>`) : ""}
    </section>
  `;
  document.querySelector("#answer-form")?.addEventListener("submit", submitAnswer);
}

function choiceResultPanel(question, choices) {
  const total = choices.reduce((sum, choice) => sum + Number(choice.vote_count || 0), 0);
  return `
    <section class="panel">
      <div class="section-title">
        <h2>${tx("choices")}</h2>
        <span>${total} ${tx("votes")}</span>
      </div>
      <div class="choice-results">
        ${choices.map((choice) => {
          const percent = total ? Math.round((choice.vote_count / total) * 100) : 0;
          return `
            <div class="choice-result ${choice.selected ? "selected" : ""}">
              <div class="choice-row">
                <strong>${escapeHtml(choice.label)}${choice.selected ? ` / ${tx("yourVote")}` : ""}</strong>
                <span>${choice.vote_count} ${tx("votes")} / ${percent}%</span>
              </div>
              <div class="meter"><span style="width:${percent}%"></span></div>
            </div>
          `;
        }).join("")}
      </div>
    </section>
  `;
}

function answerCard(a, q, isOwner) {
  const answerQuestion = isAnswerQuestionType(q.answer_type);
  return `
    <article class="answer-card ${answerQuestion && a.is_best ? "best" : ""}">
      <div class="meta">
        ${answerQuestion && a.is_best ? `<span class="best-label"><span class="crown-mark" aria-hidden="true">👑</span>${tx("bestAnswer")}</span>` : ""}
        ${userNameHtml(a.author, a.author_icon, a.author_online, a.author_subscriber_count, a.author_id, a.author_online_color)}
        <span>${dateText(a.created_at)}</span>
      </div>
      <p class="body-text">${escapeHtml(a.body)}</p>
      <div class="actions">
        ${answerQuestion ? `<button class="like-button ${a.liked ? "liked" : ""}" data-action="like" data-type="answer" data-id="${a.id}">${tx("like")} <span>${a.like_count}</span></button>` : ""}
        ${answerQuestion && isOwner && !q.best_answer_id ? `<button data-action="best" data-question="${q.id}" data-answer="${a.id}">${tx("makeBest")}</button>` : ""}
      </div>
    </article>
  `;
}

function answerForm(question, choices, hasVoted = false, hasCommented = false, myAnswer = null) {
  if (isChoiceQuestionType(question.answer_type)) {
    if (hasVoted) return `<div class="empty">${tx("alreadyVoted")} ${tx("yourVoteShown")}</div>`;
    return `
      <form id="answer-form" class="form-panel">
        <h2>${tx("answerByChoice")}</h2>
        <div class="choice-buttons">
          ${choices.map((choice) => `
            <button class="choice-button" name="choice_id" value="${choice.id}">
              ${escapeHtml(choice.label)}
            </button>
          `).join("")}
        </div>
        <input type="hidden" name="question_id" value="${question.id}" />
      </form>
    `;
  }
  if (hasCommented) return `
    <div class="answer-card">
      <div class="meta"><strong>${tx("yourAnswer")}</strong><span>${dateText(myAnswer.created_at)}</span></div>
      <p class="body-text">${escapeHtml(myAnswer.body)}</p>
    </div>
  `;
  return `
    <form id="answer-form" class="form-panel">
      <h2>${responseText(question, "answer", "comment")}</h2>
      <label>
        <span>${responseText(question, "answerBody", "commentBody")}</span>
        <textarea name="body" required minlength="10" placeholder="${responseText(question, "answerPlaceholder", "commentPlaceholder")}"></textarea>
      </label>
      <button class="primary">${responseText(question, "postAnswer", "postComment")}</button>
      <input type="hidden" name="question_id" value="${question.id}" />
    </form>
  `;
}

async function submitAnswer(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const questionId = form.question_id.value;
  const submitter = event.submitter;
  try {
    const data = await api(`/api/questions/${questionId}/answers`, {
      method: "POST",
      body: JSON.stringify({
        body: form.body?.value || "",
        choice_id: submitter?.name === "choice_id" ? Number(submitter.value) : undefined,
      }),
    });
    toast(data.message || tx("answerPosted"));
    renderQuestion(Number(questionId));
  } catch (error) {
    toast(error.message);
  }
}

async function renderAsk() {
  if (!state.user) return renderAuthForm("login");
  await loadCategories();
  app.innerHTML = `
    <div class="page-head">
      <h1>${tx("askTitle")}</h1>
      <p>${tx("askLead")}</p>
    </div>
    <form id="ask-form" class="form-panel">
      <label><span>${tx("title")}</span><input name="title" required /></label>
      <label><span>${tx("category")}</span><select name="category" required>${state.categories.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("")}</select></label>
      <label>
        <span>${tx("answerType")}</span>
        <select name="answer_type" id="answer-type">
          <option value="normal">${tx("normalPostType")}</option>
          <option value="comment">${tx("commentType")}</option>
          <option value="choice">${tx("choiceType")}</option>
        </select>
      </label>
      <label>
        <span>${tx("postColor")}</span>
        <select name="post_color">${postColorOptions(state.user)}</select>
        <span class="meta">${tx("postColorCost")}</span>
      </label>
      <div id="choice-fields" class="choice-fields hidden">
        <div id="choice-input-list" class="choice-input-list">
          ${choiceInputRow(1, tx("exampleYes"))}
          ${choiceInputRow(2, tx("exampleNo"))}
        </div>
        <div class="actions">
          <button type="button" data-action="add-choice">${tx("addChoice")}</button>
          <button type="button" data-action="remove-choice">${tx("removeChoice")}</button>
        </div>
      </div>
      <label><span>${tx("body")}</span><textarea name="body" required minlength="10" maxlength="4000"></textarea></label>
      <label>
        <span>${tx("postPhoto")}</span>
        <input name="post_photo" type="file" accept="image/*" />
        <span class="meta">${tx("postPhotoHint")}</span>
      </label>
      <button class="primary">${tx("submit")}</button>
    </form>
  `;
  document.querySelector("#answer-type").addEventListener("change", (event) => {
    document.querySelector("#choice-fields").classList.toggle("hidden", event.target.value !== "choice");
  });
  document.querySelector('[data-action="add-choice"]').addEventListener("click", () => {
    const list = document.querySelector("#choice-input-list");
    const count = list.querySelectorAll('input[name="choice"]').length;
    if (count >= 8) return;
    list.insertAdjacentHTML("beforeend", choiceInputRow(count + 1, tx("optional")));
  });
  document.querySelector('[data-action="remove-choice"]').addEventListener("click", () => {
    const rows = document.querySelectorAll("#choice-input-list label");
    if (rows.length <= 2) return;
    rows[rows.length - 1].remove();
  });
  document.querySelector("#ask-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const choices = Array.from(form.querySelectorAll('input[name="choice"]')).map((input) => input.value.trim()).filter(Boolean);
    try {
      const photo = await readImageInput(form.post_photo, 900, 0.78);
      const data = await api("/api/questions", {
        method: "POST",
        body: JSON.stringify({
          title: form.title.value,
          category: form.category.value,
          body: form.body.value,
          photo,
          post_color: form.post_color.value,
          answer_type: form.answer_type.value,
          choices,
        }),
      });
      navigate(`/questions/${data.id}`);
    } catch (error) {
      toast(error.message);
    }
  });
}

function choiceInputRow(index, placeholder) {
  return `<label><span>${tx("choiceOption")} ${index}</span><input name="choice" maxlength="80" placeholder="${placeholder}" /></label>`;
}

function postColorOptions(user) {
  const owned = ownedIds(user?.owned_post_colors, "paper");
  return postColorItems
    .filter((item) => owned.includes(item.id))
    .map((item) => {
      const cost = item.id === "paper" ? "" : ` / ${tokenText(postColorApplyCost)}`;
      const name = item.id === "paper" ? tx("noPostColor") : itemName(item);
      return `<option value="${escapeHtml(item.id)}">${escapeHtml(name)}${cost}</option>`;
    })
    .join("");
}

function renderAuthForm(mode) {
  const isLogin = mode === "login";
  const lang = currentLanguage();
  const copy = authCopy[lang];
  app.innerHTML = `
    ${isLogin ? `
      <section class="login-intro">
        <label class="language-select">
          <span>${copy.language}</span>
          <select id="language-select">
            <option value="en" ${lang === "en" ? "selected" : ""}>English</option>
            <option value="ja" ${lang === "ja" ? "selected" : ""}>日本語</option>
          </select>
        </label>
        <p class="eyebrow">${copy.heroEyebrow}</p>
        <h1>${copy.heroTitle}</h1>
        <p>${copy.heroText}</p>
      </section>
    ` : ""}
    <div class="page-head">
      <h1>${isLogin ? copy.loginTitle : copy.registerTitle}</h1>
      <p>${isLogin ? copy.loginLead : copy.registerLead}</p>
    </div>
    <form id="auth-form" class="form-panel">
      <label><span>${copy.name}</span><input name="name" required minlength="2" maxlength="40" autocomplete="username" /></label>
      ${!isLogin ? `<label><span>${copy.displayName}</span><input name="display_name" required minlength="2" maxlength="40" /></label>` : ""}
      <label><span>${copy.password}</span><input name="password" type="password" required minlength="8" /></label>
      <button class="primary">${isLogin ? copy.loginButton : copy.registerButton}</button>
      <p>${isLogin ? `${copy.toRegister}<a href="/register" data-link>${copy.registerLink}</a>` : `${copy.toLogin}<a href="/login" data-link>${copy.loginLink}</a>`}</p>
      ${isLogin ? `<p class="meta">${copy.demo}</p>` : ""}
    </form>
  `;
  document.querySelector("#language-select")?.addEventListener("change", (event) => {
    localStorage.setItem(languageKey, event.target.value);
    renderAuthForm(mode);
  });
  document.querySelector("#auth-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    try {
      const payload = { name: form.name.value, display_name: form.display_name?.value || form.name.value, password: form.password.value };
      await api(`/api/${isLogin ? "login" : "register"}`, { method: "POST", body: JSON.stringify(payload) });
      await refreshMe();
      navigate("/questions");
    } catch (error) {
      toast(error.message);
    }
  });
}

async function renderMypage() {
  if (!state.user) return renderAuthForm("login");
  const data = await api("/api/mypage");
  app.innerHTML = `
    <div class="page-head">
      <h1>${tx("mypage")}</h1>
      <p>${userNameHtml(state.user.name, state.user.icon, true, state.user.subscriber_count, state.user.id, state.user.online_color)} ${currentLanguage() === "ja" ? `${tx("myTokens")}: ${state.user.tokens}` : `${state.user.tokens} ${tx("myTokens")}`}</p>
      <p class="meta">${tx("privateSignInId")}: ${escapeHtml(state.user.login_id || state.user.name)}</p>
    </div>
    <section class="grid-two">
      <div class="panel">
        <h2>${tx("sendTokens")}</h2>
        <p class="meta">${tx("sendTokensLead")}</p>
        ${data.users.length ? `
          <form id="send-token-form" class="inline-form">
            <label><span>${tx("sendTo")}</span><select name="user_id">${tokenUserOptions(data.users)}</select></label>
            <label><span>${tx("sendAmount")}</span><input name="amount" type="number" min="1" step="1" value="10" /></label>
            <button class="primary">${tx("sendTokenButton")}</button>
          </form>
        ` : `<div class="empty">${tx("noSendTargets")}</div>`}
      </div>
      <div class="panel">
        <h2>${tx("dmTitle")}</h2>
        <p class="meta">${tx("dmLead")}</p>
        <a class="button primary" href="/dm" data-link>${tx("dmTitle")}</a>
      </div>
    </section>
    <section class="grid-two" style="margin-top:18px">
      <div class="panel">
        <h2>${tx("myAnswers")}</h2>
        ${data.answers.length ? data.answers.map((a) => `<div class="rank-row"><a href="/questions/${a.question_id}" data-link>${escapeHtml(a.question_title)}</a><span class="meta">${dateText(a.created_at)}</span></div>`).join("") : `<div class="empty">${tx("noMyAnswers")}</div>`}
      </div>
      <div class="panel">
        <h2>${tx("myQuestions")}</h2>
        ${data.questions.length ? data.questions.map((q) => `<div class="rank-row"><a href="/questions/${q.id}" data-link>${escapeHtml(q.title)}</a><span class="meta">${escapeHtml(q.category)} / ${q.is_boosted ? `${tx("boosted")} / ` : ""}${dateText(q.created_at)}</span></div>`).join("") : `<div class="empty">${tx("noMyQuestions")}</div>`}
      </div>
    </section>
  `;
  document.querySelector("#send-token-form")?.addEventListener("submit", submitTokenSend);
}

function tokenUserOptions(users) {
  return users.map((user) => `<option value="${user.id}">${escapeHtml(user.name)} (${tokenText(user.tokens)})</option>`).join("");
}

async function submitTokenSend(event) {
  event.preventDefault();
  const form = event.currentTarget;
  try {
    const data = await api("/api/tokens/send", {
      method: "POST",
      body: JSON.stringify({
        user_id: Number(form.user_id.value),
        amount: Number(form.amount.value),
      }),
    });
    toast(data.message || tx("tokenSent"));
    await refreshMe();
    renderMypage();
  } catch (error) {
    toast(error.message);
  }
}

async function renderDm(partnerId = 0) {
  if (!state.user) return renderAuthForm("login");
  const data = await api("/api/dms");
  const selectedId = Number(partnerId || data.threads[0]?.user?.id || data.users[0]?.id || 0);
  const thread = selectedId ? await api(`/api/dms/${selectedId}`) : null;
  if (thread) await refreshMe();
  app.innerHTML = `
    <div class="page-head">
      <h1>${tx("dmTitle")}</h1>
      <p>${tx("dmLead")}</p>
    </div>
    <section class="dm-layout">
      <aside class="panel dm-sidebar">
        <h2>${tx("startDm")}</h2>
        ${data.users.length ? `
          <form id="dm-open-form" class="inline-form">
            <label><span>${tx("chooseUser")}</span><select name="user_id">${tokenUserOptions(data.users)}</select></label>
            <button class="primary">${tx("openChat")}</button>
          </form>
        ` : `<div class="empty">${tx("noSendTargets")}</div>`}
        <h2>${tx("conversations")}</h2>
        <div class="dm-thread-list">
          ${data.threads.length ? data.threads.map((threadItem) => dmThreadRow(threadItem, selectedId)).join("") : `<div class="empty">${tx("noMessages")}</div>`}
        </div>
      </aside>
      <section class="panel dm-chat">
        ${thread ? dmChatHtml(thread) : `<div class="empty">${tx("noSendTargets")}</div>`}
      </section>
    </section>
  `;
  document.querySelector("#dm-open-form")?.addEventListener("submit", (event) => {
    event.preventDefault();
    navigate(`/dm/${event.currentTarget.user_id.value}`);
  });
  document.querySelector("#dm-send-form")?.addEventListener("submit", submitDm);
}

function dmThreadRow(threadItem, selectedId) {
  const latest = threadItem.latest || {};
  const text = latest.token_amount
    ? `${tokenText(latest.token_amount)}${latest.body ? ` / ${latest.body}` : ""}`
    : latest.body || "";
  return `
    <a class="dm-thread ${Number(threadItem.user.id) === Number(selectedId) ? "active" : ""}" href="/dm/${threadItem.user.id}" data-link>
      <strong>${userNameHtml(threadItem.user.name, threadItem.user.icon, threadItem.user.online, threadItem.user.subscriber_count, threadItem.user.id, threadItem.user.online_color)}</strong>
      <span class="meta">${escapeHtml(text.slice(0, 80))}${text.length > 80 ? "..." : ""}</span>
    </a>
  `;
}

function dmChatHtml(thread) {
  return `
    <div class="section-title">
      <h2>${userNameHtml(thread.partner.name, thread.partner.icon, thread.partner.online, thread.partner.subscriber_count, thread.partner.id, thread.partner.online_color)}</h2>
    </div>
    <div class="dm-messages">
      ${thread.messages.length ? thread.messages.map(dmMessageHtml).join("") : `<div class="empty">${tx("noMessages")}</div>`}
    </div>
    <form id="dm-send-form" class="inline-form dm-send-form">
      <label>
        <span>${tx("directMessage")}</span>
        <textarea name="message" maxlength="1000" placeholder="${tx("messagePlaceholder")}"></textarea>
      </label>
      <label>
        <span>${tx("tokenAmount")}</span>
        <input name="amount" type="number" min="0" step="1" value="0" />
      </label>
      <button class="primary">${tx("sendMessage")}</button>
      <input type="hidden" name="user_id" value="${thread.partner.id}" />
    </form>
  `;
}

function dmMessageHtml(message) {
  const mine = Number(message.from_id) === Number(state.user?.id);
  return `
    <article class="dm-message ${mine ? "mine" : ""}">
      ${message.body ? `<p class="body-text">${escapeHtml(message.body)}</p>` : ""}
      ${Number(message.token_amount || 0) > 0 ? `<strong class="token-chip">${tokenText(message.token_amount)}</strong>` : ""}
      <span class="meta">${dateText(message.created_at)}</span>
    </article>
  `;
}

async function submitDm(event) {
  event.preventDefault();
  const form = event.currentTarget;
  try {
    const data = await api("/api/dms/send", {
      method: "POST",
      body: JSON.stringify({
        user_id: Number(form.user_id.value),
        message: form.message.value,
        amount: Number(form.amount.value),
      }),
    });
    toast(data.message || tx("dmSent"));
    await refreshMe();
    renderDm(Number(form.user_id.value));
  } catch (error) {
    toast(error.message);
  }
}

async function renderShop() {
  if (!state.user) return renderAuthForm("login");
  const data = await api("/api/shop");
  app.innerHTML = `
    <div class="page-head">
      <h1>${tx("shopTitle")}</h1>
      <p>${tx("shopLead")}</p>
      <p class="meta">${userNameHtml(data.user.name, data.user.icon, true, data.user.subscriber_count, data.user.id, data.user.online_color)} / ${tokenText(data.user.tokens)}</p>
    </div>
    <section class="shop-section">
      <div class="section-title">
        <h2>${tx("onlineColors")}</h2>
      </div>
      ${shopGroupedItems("online", data.online_colors)}
    </section>
    <section class="shop-section">
      <div class="section-title">
        <h2>${tx("postColors")}</h2>
      </div>
      ${shopGroupedItems("post", data.post_colors)}
    </section>
  `;
}

function shopGroupedItems(type, items) {
  const groups = [
    { title: tx("shopColor"), items: items.filter((item) => !item.animation) },
    { title: tx("shopAnimatedColor"), items: items.filter((item) => item.animation) },
  ];
  return groups
    .filter((group) => group.items.length)
    .map((group) => `
      <div class="shop-group">
        <h3 class="shop-group-title">${group.title}</h3>
        <div class="shop-grid">
          ${group.items.map((item) => shopItemCard(type, item)).join("")}
        </div>
      </div>
    `)
    .join("");
}

function shopItemCard(type, item) {
  const isOnline = type === "online";
  const animation = item.animation ? `;--shop-animation:${item.animation}` : "";
  const previewStyle = isOnline
    ? `style="--shop-color:${item.color}${animation}"`
    : `style="--shop-bg:${item.bg};--shop-border:${item.border}${animation}"`;
  const buttonText = isOnline
    ? item.equipped
      ? tx("equipped")
      : item.owned
        ? tx("equip")
        : `${tx("buyAndEquip")} / ${tokenText(item.price)}`
    : item.owned
      ? tx("owned")
      : `${tx("buyAccess")} / ${tokenText(item.price)}`;
  const disabled = isOnline ? item.equipped : item.owned;
  return `
    <article class="shop-card ${(isOnline && item.equipped) || (!isOnline && item.owned) ? "equipped" : ""}">
      <div class="shop-preview ${isOnline ? "online-preview" : "post-preview"}" ${previewStyle}></div>
      <div class="shop-copy">
        <h3>${escapeHtml(item.name)}</h3>
        <p class="meta">${item.owned ? tx("owned") : tokenText(item.price)}</p>
      </div>
      <button class="primary" data-action="shop-equip" data-type="${type}" data-id="${escapeHtml(item.id)}" ${disabled ? "disabled" : ""}>${buttonText}</button>
    </article>
  `;
}

function renderSettings() {
  const lang = currentLanguage();
  const color = currentThemeColor();
  const user = state.user;
  app.innerHTML = `
    <div class="page-head">
      <h1>${tx("settingsTitle")}</h1>
      <p>${tx("settingsLead")}</p>
    </div>
    <form id="settings-form" class="form-panel settings-panel">
      ${user ? `
        <section class="profile-settings">
          <h2>${tx("profileSettings")}</h2>
          <div class="profile-preview">${userNameHtml(user.name, user.icon, true, user.subscriber_count, user.id, user.online_color)}</div>
          <p class="meta">${tx("profileChangeCost")}</p>
          <label><span>${tx("displayName")}</span><input name="profile_name" required minlength="2" maxlength="40" value="${escapeHtml(user.name)}" /></label>
          <label>
            <span>${tx("profileIcon")}</span>
            <input name="profile_photo" type="file" accept="image/*" />
            <span class="meta">${tx("profilePhotoHint")}</span>
          </label>
        </section>
      ` : ""}
      <label>
        <span>${tx("language")}</span>
        <select name="language">
          <option value="en" ${lang === "en" ? "selected" : ""}>English</option>
          <option value="ja" ${lang === "ja" ? "selected" : ""}>日本語</option>
        </select>
      </label>
      <fieldset class="color-options">
        <legend>${tx("imageColor")}</legend>
        ${Object.keys(themePalettes).map((key) => `
          <label class="color-option">
            <input type="radio" name="theme_color" value="${key}" ${color === key ? "checked" : ""} />
            <span class="color-swatch color-${key}"></span>
            <span>${tx(`color${key[0].toUpperCase()}${key.slice(1)}`)}</span>
          </label>
        `).join("")}
      </fieldset>
      <button class="primary">${tx("save")}</button>
    </form>
  `;
  document.querySelector("#settings-form").addEventListener("change", previewSettings);
  document.querySelector("#settings-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    try {
      previewSettings(event);
      let message = tx("settingsSaved");
      if (state.user) {
        const name = event.currentTarget.profile_name.value.trim();
        const hasPhoto = Boolean(event.currentTarget.profile_photo?.files?.[0]);
        const changed = name !== state.user.name || hasPhoto;
        if (changed) {
          const photo = await readProfilePhotoInput(event.currentTarget.profile_photo);
          const data = await api("/api/settings/profile", {
            method: "POST",
            body: JSON.stringify({
              name,
              icon: photo || state.user.icon || "",
            }),
          });
          message = data.message || tx("profileSaved");
          await refreshMe();
        }
      }
      toast(message);
      renderShellText();
      renderSettings();
    } catch (error) {
      toast(error.message);
    }
  });
}

function previewSettings(event) {
  const form = event.currentTarget;
  const previousLanguage = currentLanguage();
  localStorage.setItem(languageKey, form.language.value);
  localStorage.setItem(themeColorKey, form.theme_color.value);
  applyThemeColor();
  if (form.language.value !== previousLanguage) {
    renderShellText();
    renderSettings();
  }
}

function readProfilePhotoInput(input) {
  return readImageInput(input, 256, 0.82);
}

function readImageInput(input, maxSize = 900, quality = 0.78) {
  const file = input?.files?.[0];
  if (!file) return Promise.resolve("");
  if (!file.type.startsWith("image/")) return Promise.reject(new Error(tx("invalidTarget")));
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(tx("networkError")));
    reader.onload = () => resizeImageDataUrl(String(reader.result || ""), maxSize, quality, resolve, reject);
    reader.readAsDataURL(file);
  });
}

function resizeImageDataUrl(dataUrl, maxSize, quality, resolve, reject) {
  const image = new Image();
  image.onerror = () => reject(new Error(tx("invalidTarget")));
  image.onload = () => {
    const scale = Math.min(1, maxSize / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    resolve(canvas.toDataURL("image/jpeg", quality));
  };
  image.src = dataUrl;
}

async function renderRanking() {
  const data = await api("/api/ranking");
  document.querySelector("#ranking-list").innerHTML = data.users.map((u, i) => `
    <div class="rank-row">
      <strong>${i + 1}. ${userNameHtml(u.name, u.icon, u.online, u.subscriber_count, u.id, u.online_color)}</strong>
      <span class="meta">${tokenText(u.tokens)}</span>
    </div>
  `).join("");
}

async function renderAdmin() {
  const commandPassword = sessionStorage.getItem(controlAPasswordDraftKey) || "";
  let data;
  if (commandPassword) {
    try {
      data = await api("/api/control-a/open", {
        method: "POST",
        body: JSON.stringify({ command_password: commandPassword }),
      });
    } catch (error) {
      sessionStorage.removeItem(controlAPasswordDraftKey);
      app.innerHTML = `<div class="empty">${tx("enterPassword")}</div>`;
      toast(error.message);
      openControlAPasswordScreen();
      return;
    }
  } else {
    if (!state.user?.is_admin) {
      app.innerHTML = `<div class="empty">${tx("enterPassword")}</div>`;
      openControlAPasswordScreen();
      return;
    }
    data = await api("/api/admin/posts");
  }
  document.querySelector(".timeout-overlay")?.remove();
  if (state.timeoutTimer) {
    clearInterval(state.timeoutTimer);
    state.timeoutTimer = null;
  }
  app.innerHTML = `
    <div class="page-head"><h1>${tx("adminHead")}</h1><p>${tx("adminLead")}</p></div>
    <section class="panel admin-command">
      <div class="section-title">
        <h2>${tx("navControl")}</h2>
      </div>
      <label>
        <span>${tx("controlPassword")}</span>
        <input id="admin-command-password" type="password" autocomplete="off" value="${escapeHtml(sessionStorage.getItem(controlAPasswordDraftKey) || "")}" />
      </label>
      <div class="admin-command-grid">
        <form data-admin-command="ban">
          <h3>${tx("ban")}</h3>
          <label><span>${tx("user")}</span><select name="user_id">${adminUserOptions(data.users || [])}</select></label>
          <input name="banned" type="hidden" value="1" />
          <button class="primary">${tx("banUser")}</button>
        </form>
        <form data-admin-command="tokens">
          <h3>${tx("tokenPlusMinus")}</h3>
          <label><span>${tx("user")}</span><select name="user_id">${adminUserOptions(data.users || [])}</select></label>
          <label><span>${tx("amount")}</span><input name="amount" type="number" step="1" value="10" /></label>
          <button class="primary">${tx("apply")}</button>
        </form>
        <form data-admin-command="gift_all">
          <h3>${tx("giftAll")}</h3>
          <label><span>${tx("giftAmount")}</span><input name="amount" type="number" step="1" value="10" /></label>
          <label><span>${tx("giftMessage")}</span><textarea name="message" maxlength="500" placeholder="${tx("giftMessagePlaceholder")}"></textarea></label>
          <button class="primary">${tx("giftAllButton")}</button>
        </form>
        <form data-admin-command="timeout">
          <h3>${tx("timeout")}</h3>
          <label><span>${tx("user")}</span><select name="user_id">${adminUserOptions(data.users || [])}</select></label>
          <label><span>${tx("timeoutDays")}</span><input name="days" type="number" min="0" step="1" value="1" /></label>
          <button class="primary">${tx("timeoutButton")}</button>
        </form>
        <form data-admin-command="timeout">
          <h3>${tx("clearTimeout")}</h3>
          <label><span>${tx("user")}</span><select name="user_id">${adminUserOptions(data.users || [])}</select></label>
          <input name="days" type="hidden" value="0" />
          <button class="primary">${tx("clearTimeout")}</button>
        </form>
        <form data-admin-command="ip_ban">
          <h3>${tx("ipBan")}</h3>
          <label><span>${tx("ipBanValue")}</span><input name="ip_value" value="${escapeHtml(data.device_id || "")}" placeholder="${tx("ipBanPlaceholder")}" /></label>
          <label><span>${tx("status")}</span><select name="banned"><option value="1">${tx("ipBanButton")}</option><option value="0">${tx("ipUnbanButton")}</option></select></label>
          <button class="primary">${tx("run")}</button>
        </form>
        <form data-admin-command="site_message">
          <h3>${tx("entryMessage")}</h3>
          <label><span>${tx("entryMessageLabel")}</span><textarea name="message" maxlength="500" placeholder="${tx("emptyHides")}"></textarea></label>
          <button class="primary">${tx("save")}</button>
        </form>
        <form data-admin-command="change_password">
          <h3>${tx("changePassword")}</h3>
          <label><span>${tx("newControlPassword")}</span><input name="new_password" type="password" minlength="4" /></label>
          <button class="primary">${tx("change")}</button>
        </form>
      </div>
      <div>
        <h3>${tx("users")}</h3>
        <p class="meta">${tx("currentDevice")}: ${escapeHtml(data.device_id || "")}</p>
        <div class="admin-user-list">
          ${(data.users || []).map(adminUserRow).join("") || `<div class="empty">${tx("noUsers")}</div>`}
        </div>
        <h3>${tx("ipBan")}</h3>
        <div class="admin-user-list">
          ${(data.ip_bans || []).map(ipBanRow).join("") || `<div class="empty">${tx("noIpBans")}</div>`}
        </div>
      </div>
    </section>
    <section class="grid-two">
      <div class="panel">
        <h2>${tx("questions")}</h2>
        ${data.questions.map((q) => adminRow("question", q, q.title)).join("") || `<div class="empty">${tx("noAdminQuestions")}</div>`}
      </div>
      <div class="panel">
        <h2>${tx("adminAnswers")}</h2>
        ${data.answers.map((a) => adminRow("answer", a, currentLanguage() === "ja" ? `${a.question_title} ${tx("answerTo")}` : `${tx("answerTo")} ${a.question_title}`)).join("") || `<div class="empty">${tx("noAdminAnswers")}</div>`}
      </div>
    </section>
  `;
  document.querySelectorAll("[data-admin-command]").forEach((form) => {
    form.addEventListener("submit", submitAdminCommand);
  });
}

function adminUserOptions(users) {
  return users.map((user) => `
    <option value="${user.id}">${escapeHtml(user.name)} (${tokenText(user.tokens)}${user.banned ? ` / ${tx("ban")}` : ""})</option>
  `).join("");
}

function adminUserRow(user) {
  const timeoutText = Number(user.timeout_until || 0) > Math.floor(Date.now() / 1000)
    ? ` / ${tx("timeoutUntil")}: ${dateText(user.timeout_until)}`
    : "";
  return `
    <div class="admin-row">
      <strong>${userNameHtml(user.name, user.icon, user.online, user.subscriber_count, user.id, user.online_color)}</strong>
      <span class="meta">${tokenText(user.tokens)} / ${user.is_admin ? tx("navControl") : tx("general")} / ${user.banned ? tx("bannedStatus") : tx("using")}${timeoutText}</span>
    </div>
  `;
}

function ipBanRow(item) {
  return `
    <div class="admin-row">
      <strong>${escapeHtml(item.value)}</strong>
      <span class="meta">${item.banned ? tx("bannedStatus") : tx("using")} / ${dateText(item.updated_at || item.created_at)}</span>
    </div>
  `;
}

async function submitAdminCommand(event) {
  event.preventDefault();
  const form = event.currentTarget;
  const command = form.dataset.adminCommand;
  const values = Object.fromEntries(new FormData(form).entries());
  const payload = {
    command,
    command_password: document.querySelector("#admin-command-password")?.value || "",
    ...values,
  };
  if ("user_id" in payload) payload.user_id = Number(payload.user_id);
  if ("amount" in payload) payload.amount = Number(payload.amount);
  if ("days" in payload) payload.days = Number(payload.days);
  if ("banned" in payload) payload.banned = payload.banned === "1";
  const data = await api("/api/admin/command", { method: "POST", body: JSON.stringify(payload) });
  if (command === "change_password" && payload.new_password) {
    sessionStorage.setItem(controlAPasswordDraftKey, String(payload.new_password));
  }
  toast(data.message || tx("commandDone"));
  await refreshMe();
  renderAdmin();
}

function adminRow(type, item, title) {
  return `
    <div class="admin-row">
      <strong>${escapeHtml(title)}</strong>
      <span class="meta">${userNameHtml(item.author, item.author_icon, item.author_online, item.author_subscriber_count, item.author_id, item.author_online_color)} / ${dateText(item.created_at)} / ${item.hidden ? tx("hidden") : tx("visible")}</span>
      <button data-action="toggle-admin" data-type="${type}" data-id="${item.id}" data-hidden="${item.hidden}">${item.hidden ? tx("show") : tx("hide")}</button>
    </div>
  `;
}

async function loadCategories() {
  const data = await api("/api/categories");
  state.categories = Array.from(new Set([...data.categories, ...fallbackCategories()]));
}

function debounce(fn, wait) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), wait);
  };
}

function renderNotFound() {
  app.innerHTML = `<div class="empty">${tx("notFound")}</div>`;
}

applyThemeColor();
router();
