// =========================================================
// 暇人のプリプリ学校 カードバトル：データ定義
// =========================================================

const GAME_CONFIG = {
    baseMaxMana: 8,
    maxHand: 7,
    maxTraps: 2
  };
  
  // ---------------------------------------------------------
  // リーダー一覧（メインメンバー11人）
  // ---------------------------------------------------------
  const LEADERS = [
    {
      id: "aoya",
      name: "あおや",
      role: "教頭 / みんなのパパ",
      hp: 30,
      emoji: "🐻",
      image: "images/aoya.png",
      skillType: "passive",
      badge: "パッシブ",
      badgeClass: "badge-pas",
      skillCost: 0,
      skillName: "みんなが幸せなら俺は嬉しいよ",
      desc: "【常時】HP30。ダメージを受けるたびシールド+1."
    },
    {
      id: "fire",
      name: "ファイアー",
      role: "理事長 / 創設者",
      hp: 25,
      emoji: "🔥",
      image: "images/faia.png",
      skillType: "heroPower",
      badge: "ヒロパ",
      badgeClass: "badge-hp",
      skillCost: 2,
      skillName: "数を打つ",
      desc: "【毎ターン1回 / 2マナ】相手に1ダメージを1〜3回ランダムに与える。"
    },
    {
      id: "chacha",
      name: "ちゃちゃ",
      role: "OG / ドパガキ",
      hp: 22,
      emoji: "🦈",
      image: "images/chacha.png",
      skillType: "ultimate",
      badge: "必殺技",
      badgeClass: "badge-ult",
      skillCost: 0,
      maxUses: 1,
      maxManaBonus: 1,
      skillName: "どぱーーーー",
      desc: "【試合中1回 / 0マナ】2枚ドロー＋マナ+2＋相手に2ダメージ。"
    },
    {
      id: "taiga",
      name: "たいが",
      role: "企画担当 / 名言メイカー",
      hp: 25,
      emoji: "🎤",
      image: "images/taiga.png",
      skillType: "passive",
      badge: "パッシブ",
      badgeClass: "badge-pas",
      skillCost: 0,
      skillName: "いつか大きな財産になる",
      desc: "【常時】捨て札が10枚以上ある間、自分の攻撃カードのダメージ+1（20枚以上で+2）。"
    },
    {
      id: "amenbo",
      name: "あめんぼ",
      role: "校長 / でかけつ",
      hp: 25,
      emoji: "🍑",
      image: "images/amenbo.png",
      skillType: "heroPower",
      badge: "ヒロパ",
      badgeClass: "badge-hp",
      skillCost: 2,
      skillName: "でかいけつで解決！",
      desc: "【毎ターン1回 / 2マナ】自分にシールドを3付与する。"
    },
    {
      id: "kyabana",
      name: "キャバナ",
      role: "妖精さん（142cm⇔2m）",
      hp: 20,
      emoji: "🧚",
      image: "images/kyabana.png",
      skillType: "ultimate",
      badge: "必殺技",
      badgeClass: "badge-ult",
      skillCost: 0,
      maxUses: 1,
      initialHandBonus: 1,
      skillName: "キャバナ本気出すわ！",
      desc: "【試合中1回 / 0マナ】2mの妖精に覚醒！相手に4ダメージ＆以降ずっと攻撃+2。"
    },
    {
      id: "horumon",
      name: "ホルモン",
      role: "歌最強 / マイペース",
      hp: 25,
      emoji: "🍜",
      image: "images/horumon.png",
      skillType: "heroPower",
      badge: "ヒロパ",
      badgeClass: "badge-hp",
      skillCost: 2,
      skillName: "飽き性で横転",
      desc: "【毎ターン1回 / 2マナ】手札をランダムに1枚捨てて2枚引き、相手に1ダメージ。"
    },
    {
      id: "uzucha",
      name: "うづちゃ",
      role: "学校のかめ / APEX最強",
      hp: 28,
      emoji: "🐢",
      image: "images/uducha.png",
      skillType: "heroPower",
      badge: "ヒロパ",
      badgeClass: "badge-hp",
      skillCost: 2,
      slowStart: true,
      skillName: "APEX最強",
      desc: "【毎ターン1回 / 2マナ】シールドを無視して相手に2ダメージ。"
    },
    {
      id: "renzan",
      name: "連山",
      role: "『人生』 / バイト三昧",
      hp: 25,
      emoji: "🍶",
      image: "images/renzan.png",
      skillType: "ultimate",
      badge: "必殺技",
      badgeClass: "badge-ult",
      skillCost: 0,
      maxUses: 1,
      skillName: "人生",
      desc: "【試合中1回 / 0マナ】相手に6ダメージ＋マナ全回復。ただし自分も3ダメージ受ける。"
    },
    {
      id: "ruika",
      name: "るいか",
      role: "共感モンスター / 檀黎斗",
      hp: 22,
      emoji: "⚡",
      image: "images/ruika.png",
      skillType: "passive",
      badge: "パッシブ",
      badgeClass: "badge-pas",
      skillCost: 0,
      skillName: "檀黎斗神の恵みを受け取れぇ！",
      desc: "【常時】1試合に1回だけ、HPが0になるダメージをHP1で耐え、HPを3回復する。"
    },
    {
      id: "rimuchi",
      name: "りむち",
      role: "鯖のあかちゃん",
      hp: 20,
      emoji: "🍼",
      image: "images/rimuchi.png",
      skillType: "passive",
      badge: "パッシブ",
      badgeClass: "badge-pas",
      skillCost: 0,
      skillName: "赤ちゃんだからしょうがない",
      desc: "【常時】HP20。ダメージを受けるたびシールド+2を獲得する。"
    }
  ];
  
  // ---------------------------------------------------------
  // カード一覧（全69種：アクション40 / トラップ20 / フィールド9）
  // ---------------------------------------------------------
  const CARD_TEMPLATES = [
    // ==================== アクション（コスト1） ====================
    {
      id: "act_knife", name: "おもちゃのナイフ", type: "action", cost: 1, count: 2, emoji: "🔪", image: "",
      short: "3ダメージ", desc: "相手に3ダメージを与える。",
      flavor: "ちゃちゃがいつも振り回している。",
      effect: { damage: 3 }
    },
    {
      id: "act_ramen_holic", name: "ラーメン屋ホリック", type: "action", cost: 1, count: 2, emoji: "🍜", image: "",
      short: "次ターンマナ+2", desc: "次の自分のターン開始時、マナが+2される。",
      flavor: "バイト三昧の果てに行き着いた境地。",
      effect: { nextTurnMana: 2 }
    },
    {
      id: "act_atm", name: "みんなのATM", type: "action", cost: 1, count: 2, emoji: "🏧", image: "",
      short: "2枚ドロー", desc: "山札からカードを2枚引く。",
      flavor: "ファミの財布が開けばみんな笑顔。",
      effect: { draw: 2 }
    },
    {
      id: "act_uzukun", name: "うづくんだよー", type: "action", cost: 1, count: 2, emoji: "🐢", image: "",
      short: "盾+2＆HP+2", desc: "自分にシールド+2、HPを2回復する。",
      flavor: "メロいお兄さんの癒やしステータス。",
      effect: { shield: 2, heal: 2 }
    },
    {
      id: "act_kyabakyaba", name: "キャバキャバ", type: "action", cost: 1, count: 2, emoji: "✨", image: "",
      short: "2ダメ＆1ドロー", desc: "相手に2ダメージを与え、カードを1枚引く。",
      flavor: "妖精さんの口癖。",
      effect: { damage: 2, draw: 1 }
    },
    {
      id: "act_masha_mouth", name: "マシャの開口", type: "action", cost: 1, count: 2, emoji: "😮", image: "",
      short: "次ターン1ドロー＆マナ+1", desc: "次の自分のターン開始時、追加で1枚ドロー＆マナ+1。",
      flavor: "何か考え事をしていると不思議と口が開いている。",
      effect: { nextTurnDraw: 1, nextTurnMana: 1 }
    },
    {
      id: "act_himajin_domain", name: "暇人の絶対領域", type: "action", cost: 1, count: 2, emoji: "🛌", image: "",
      short: "場破壊＆1ドロー", desc: "場のフィールドを破壊し、カードを1枚引く。",
      flavor: "そもそも待ち合わせ場所に行かないという選択。",
      effect: { destroyField: true, draw: 1 }
    },
  
    // ==================== アクション（コスト2） ====================
    {
      id: "act_sputtery", name: "スパッタリーの咆哮", type: "action", cost: 2, count: 2, emoji: "🔫", image: "",
      short: "2ダメ×2回", desc: "相手に2ダメージを2回与える（計4ダメージ）。",
      flavor: "たいが愛用のブキ。距離が近い。",
      effect: { multiDamage: { hits: 2, amount: 2 } }
    },
    {
      id: "act_dekaketsu_car", name: "けつがデカすぎて車に乗れない", type: "action", cost: 2, count: 2, emoji: "🚗", image: "",
      short: "シールド+6", desc: "自分にシールドを6付与する。",
      flavor: "物理的に乗車拒否される圧倒的防御力。",
      effect: { shield: 6 }
    },
    {
      id: "act_fukuromen", name: "袋麺ラーメン", type: "action", cost: 2, count: 2, emoji: "🍥", image: "",
      short: "HP+4", desc: "自分のHPを4回復する。",
      flavor: "ホルモンが一時期毎日食べていた主食。",
      effect: { heal: 4 }
    },
    {
      id: "act_collar", name: "女の子に首輪", type: "action", cost: 2, count: 2, emoji: "⛓️", image: "",
      short: "3ダメ＆盾-2", desc: "相手のシールドを2削り、相手に3ダメージを与える。",
      flavor: "りむちの謎発言がカード化。",
      effect: { reduceShield: 2, damage: 3 }
    },
    {
      id: "act_azusa_quake", name: "あずさの地響き", type: "action", cost: 2, count: 2, emoji: "💐", image: "",
      short: "HP+5", desc: "自分のHPを5回復する。",
      flavor: "「坊っちゃん」呼びされるメロお姉さん枠。",
      effect: { heal: 5 }
    },
    {
      id: "act_nemu", name: "学級委員長の模範解答", type: "action", cost: 2, count: 2, emoji: "📘", image: "",
      short: "2ドロー＆盾+2", desc: "カードを2枚引き、自分にシールドを2付与する。",
      flavor: "暇人のプリプリ学校で最も優秀な優等生・ねむ。",
      effect: { draw: 2, shield: 2 }
    },
    {
      id: "act_queen_return", name: "女王の帰還", type: "action", cost: 2, count: 2, emoji: "👑", image: "",
      short: "捨て札から2枚回収", desc: "捨て札からランダムにカードを2枚手札に戻す。",
      flavor: "彼氏と揉めると鯖に帰ってくるレアキャラ・はくあ。",
      effect: { recoverDiscard: 2 }
    },
    {
      id: "act_kocho_madness", name: "校長の御乱心", type: "action", cost: 2, count: 2, emoji: "💸", image: "",
      short: "全マナ消費×2ダメ", desc: "残りマナをすべて消費し、消費した合計マナ×2ダメージを与える。",
      flavor: "止まらない散財と暴走。",
      effect: { spendAllManaDamage: 2 }
    },
    {
      id: "act_paribu_chicken", name: "パリブのチキン", type: "action", cost: 2, count: 2, emoji: "🐔", image: "",
      short: "盾+5（攻撃不可）", desc: "自分にシールド+5。このターン自分は攻撃カードを使えない。",
      flavor: "ホテルまで送って一切手を出さなかった伝説。",
      effect: { shield: 5, lockAttackThisTurn: true }
    },
    {
      id: "act_neet", name: "ニート経験", type: "action", cost: 2, count: 2, emoji: "🛋️", image: "",
      short: "HP+3＆1ドロー", desc: "自分のHPを3回復し、カードを1枚引く。",
      flavor: "ちゃちゃと連山が歩んだ休息の極み。",
      effect: { heal: 3, draw: 1 }
    },
    {
      id: "act_x_flame", name: "Xの大炎上", type: "action", cost: 2, count: 2, emoji: "🔥", image: "",
      short: "場破壊＆お互い2ダメ", desc: "場のフィールドを破壊し、お互いに2ダメージを与える。",
      flavor: "マシャのタイムラインは今日も燃えている。",
      effect: { destroyField: true, damage: 2, selfDamage: 2 }
    },
    {
      id: "act_capybara", name: "カピバラ", type: "action", cost: 2, count: 2, emoji: "🦫", image: "",
      short: "HP+3＆盾+2", desc: "自分のHPを3回復し、シールドを2付与する。",
      flavor: "りむちはカピバラの赤ちゃんの匂いがするらしい。",
      effect: { heal: 3, shield: 2 }
    },
    {
      id: "act_negaeri", name: "りむちの寝返り", type: "action", cost: 2, count: 2, emoji: "💤", image: "",
      short: "場破壊＆手札1枚交換", desc: "場のフィールドを破壊し、お互いの手札を1枚ずつランダムに交換する。",
      flavor: "寝落ちしたチャンネルをみんなで変えまくった事件。",
      effect: { destroyField: true, swapRandomHand: true }
    },
    {
      id: "act_fire_fart", name: "ファイアーのおなら", type: "action", cost: 2, count: 2, emoji: "💨", image: "",
      short: "場破壊＆3ダメ", desc: "場のフィールドを破壊し、相手に3ダメージを与える。",
      flavor: "「近づくとかけるぞ」という脅しから定着。",
      effect: { destroyField: true, damage: 3 }
    },
    {
      id: "act_lover_hand", name: "ましゃの恋人繋ぎ", type: "action", cost: 2, count: 2, emoji: "🤝", image: "",
      short: "お互いHP+3＆2ドロー", desc: "お互いのHPを3回復し、自分はカードを2枚引く。",
      flavor: "極限の疲労状態で発動したあおやとの奇跡。",
      effect: { heal: 3, oppHeal: 3, draw: 2 }
    },
  
    // ==================== アクション（コスト3） ====================
    {
      id: "act_kyushu", name: "九州地方を吸収", type: "action", cost: 3, count: 2, emoji: "🦈", image: "",
      short: "4ダメ＆HP+2", desc: "相手に4ダメージを与え、自分のHPを2回復する。",
      flavor: "温泉シャークより。場が凍る迷言。",
      effect: { damage: 4, heal: 2 }
    },
    {
      id: "act_spla_convert", name: "なんでもスプラ換算", type: "action", cost: 3, count: 2, emoji: "🦑", image: "",
      short: "4ダメ＆相手1枚破棄", desc: "相手に4ダメージを与え、相手の手札を1枚ランダムに捨てさせる。",
      flavor: "「XPが低いやつは運転が下手」",
      effect: { damage: 4, oppDiscard: 1 }
    },
    {
      id: "act_sora_truth", name: "儚い正論", type: "action", cost: 3, count: 2, emoji: "🪶", image: "",
      short: "盾全破壊＆3ダメ", desc: "相手のシールドをすべて破壊し、3ダメージを与える。",
      flavor: "おっとりしつつも物事をはっきり言うそらの言葉。",
      effect: { breakAllShield: true, damage: 3 }
    },
    {
      id: "act_honoka_dark", name: "悪意なき闇属性", type: "action", cost: 3, count: 2, emoji: "🖤", image: "",
      short: "6ダメ（自傷2）", desc: "相手に6ダメージを与える。自分も2ダメージ受ける。",
      flavor: "ほのかに悪気がないのが一番怖い。",
      effect: { damage: 6, selfDamage: 2 }
    },
    {
      id: "act_obk48", name: "OBK48結成", type: "action", cost: 3, count: 2, emoji: "🎤", image: "",
      short: "お互い手札引き直し", desc: "お互いの手札をすべて捨て、同じ枚数だけ引き直す。",
      flavor: "ちゃちゃ・ファミ・ましゃの3人組（ホルモンは拒否）。",
      effect: { redrawBoth: true }
    },
    {
      id: "act_hocho", name: "包丁刺し女", type: "action", cost: 3, count: 2, emoji: "🩹", image: "",
      short: "7ダメ（自傷2）", desc: "相手に7ダメージを与える。自分のHPも2減る。",
      flavor: "あおやのお腹に残る壮絶なエピソード。",
      effect: { damage: 7, selfDamage: 2 }
    },
    {
      id: "act_otokoron", name: "独自の『漢論』", type: "action", cost: 3, count: 2, emoji: "🚬", image: "",
      short: "5ダメ（自傷2）", desc: "相手に5ダメージを与える。その後、自分も2ダメージ受ける。",
      flavor: "熱く語って非難した直後、自分が非難されるパリブ。",
      effect: { damage: 5, selfDamage: 2 }
    },
    {
      id: "act_diva", name: "ホルモンの歌姫", type: "action", cost: 3, count: 2, emoji: "🎵", image: "",
      short: "HP+4＆盾+3", desc: "自分のHPを4回復し、シールドを3付与する。",
      flavor: "うますぎてびっくりする鯖No.1の歌唱力。",
      effect: { heal: 4, shield: 3 }
    },
    {
      id: "act_aoya_bear", name: "あおやは熊", type: "action", cost: 3, count: 2, emoji: "🐻", image: "",
      short: "場破壊＆4ダメ", desc: "場のフィールドを破壊し、相手に4ダメージを与える。",
      flavor: "80kgまで痩せてもなお残る圧倒的フィジカル。",
      effect: { destroyField: true, damage: 4 }
    },
    {
      id: "act_kakumei", name: "革命起こす幕開けのﾖﾙｯ", type: "action", cost: 3, count: 2, emoji: "🎸", image: "",
      short: "4ダメ（劣勢時8）", desc: "相手に4ダメージ。自分のHPが相手より低いなら代わりに8ダメージ。",
      flavor: "カラオケでマストの替え歌MOROHA。",
      effect: { damage: 4, comebackDamage: 8 }
    },
    {
      id: "act_soran", name: "キャバナのソーラン節", type: "action", cost: 3, count: 2, emoji: "🌊", image: "",
      short: "2ダメ×2〜4回", desc: "相手に2ダメージを2〜4回ランダムに与える。",
      flavor: "急に踊り出す異常行動。",
      effect: { randomMultiDamage: { minHits: 2, maxHits: 4, amount: 2 } }
    },
    {
      id: "act_diamond", name: "歓楽街のダイヤモンド", type: "action", cost: 3, count: 2, emoji: "💎", image: "",
      short: "盾無視5ダメ", desc: "相手のシールドを無視して5ダメージを与える。",
      flavor: "ジョイポリスのホスト面談で授かったたいがの二つ名。",
      effect: { pierceDamage: 5 }
    },
    {
      id: "act_jubutsu", name: "特級呪物", type: "action", cost: 3, count: 2, emoji: "💇", image: "",
      short: "6ダメ（50%相手+2）", desc: "相手に6ダメージ。50%の確率で相手のHPを2回復してしまう。",
      flavor: "ビンゴ大会の景品として再利用されたRefaのアイロン。",
      effect: { damage: 6, chanceOppHeal: { prob: 0.5, amount: 2 } }
    },
  
    // ==================== アクション（コスト4） ====================
    {
      id: "act_truck", name: "あおやはトラック", type: "action", cost: 4, count: 2, emoji: "🚚", image: "",
      short: "7ダメージ", desc: "相手に7ダメージを与える。",
      flavor: "避けられない大型車両のインパクト。",
      effect: { damage: 7 }
    },
    {
      id: "act_kazuya", name: "最強の利敵行為", type: "action", cost: 4, count: 2, emoji: "🎮", image: "",
      short: "8ダメ＆相手1ドロー", desc: "相手に8ダメージを与える。相手はカードを1枚引く。",
      flavor: "鯖最強のスプラプレイヤー・かずやの野良ムーブ。",
      effect: { damage: 8, oppDraw: 1 }
    },
    {
      id: "act_hime", name: "エゴイストの蹂躙", type: "action", cost: 4, count: 2, emoji: "👠", image: "",
      short: "7ダメ（優勢時+2）", desc: "相手に7ダメージ。自分のHPが相手より多ければさらに+2ダメージ。",
      flavor: "自我が強く他者を叩きのめすひめ。",
      effect: { damage: 7, bullyBonus: 2 }
    },
    {
      id: "act_reiwa_shark", name: "令和シャーク", type: "action", cost: 4, count: 2, emoji: "🦈", image: "",
      short: "6ダメ（50%で+3）", desc: "相手に6ダメージ。50%の確率でさらに+3ダメージ。",
      flavor: "ちゃちゃ＆りむち大好物のB級サメ映画。",
      effect: { damage: 6, chanceBonusDamage: { prob: 0.5, amount: 3 } }
    },
    {
      id: "act_okada", name: "岡田和也", type: "action", cost: 4, count: 2, emoji: "👽", image: "",
      short: "5〜9ランダムダメ", desc: "相手に5〜9ダメージをランダムに与える。",
      flavor: "鯖外から勧誘され続ける異常人間。",
      effect: { randomDamage: { min: 5, max: 9 } }
    },
  
    // ==================== トラップ（コスト1） ====================
    {
      id: "trap_naniwo", name: "「何をされてる方なの」", type: "trap", cost: 1, count: 1, emoji: "❓", image: "",
      trigger: "onSkill", short: "スキル反応：2ドロー",
      desc: "【トラップ】相手がリーダーのスキルを使った時、自分はカードを2枚引く。",
      flavor: "たいがが生み出した名言の一つ。"
    },
    {
      id: "trap_keiken", name: "「これも経験じゃない？」", type: "trap", cost: 1, count: 1, emoji: "🌱", image: "",
      trigger: "onDamaged", short: "被ダメ時：次マナ+2",
      desc: "【トラップ】自分がダメージを受けた時、次のターンのマナを+2する。",
      flavor: "どんな痛手も前向きに捉える姿勢。"
    },
    {
      id: "trap_hontoni", name: "「ほんとにそれで！」", type: "trap", cost: 1, count: 1, emoji: "🙌", image: "",
      trigger: "onHeal", short: "回復反応：自分も回復",
      desc: "【トラップ】相手が回復した時、自分も同じ量だけHPを回復する。",
      flavor: "1mmでも共感すると発動するるいかの共感力。"
    },
    {
      id: "trap_akachan", name: "「りむちは赤ちゃんだからしょうがない」", type: "trap", cost: 1, count: 1, emoji: "🍼", image: "",
      trigger: "onDamaged", short: "被ダメ時：盾+4",
      desc: "【トラップ】自分がダメージを受けた時、シールドを4獲得する。",
      flavor: "すべての幼い行動を許す魔法の言葉。"
    },
    {
      id: "trap_yumechi", name: "シャイな静観", type: "trap", cost: 1, count: 1, emoji: "🎧", image: "",
      trigger: "onDrawOrSkill", short: "ドロー/スキル反応：1ドロー＆HP+2",
      desc: "【トラップ】相手がカードを引くかスキルを使った時、1枚ドロー＆HP+2。",
      flavor: "控えめながらも古参の貫禄を見せるゆめち。"
    },
    {
      id: "trap_suzuro", name: "「我すずろにせり？」", type: "trap", cost: 1, count: 1, emoji: "📜", image: "",
      trigger: "onAnyCard", short: "カード使用反応：2ドロー",
      desc: "【トラップ】相手がカードを使った時、自分はカードを2枚引く。",
      flavor: "3月の学校オフ会で生まれた古語ネタ。"
    },
    {
      id: "trap_naninani", name: "「なになに？！」", type: "trap", cost: 1, count: 1, emoji: "👀", image: "",
      trigger: "onDraw", short: "ドロー反応：1ドロー＆2ダメ",
      desc: "【トラップ】相手がカード効果でドローした時、自分も1枚ドロー＆相手に2ダメージ。",
      flavor: "キャバナからるいかへ伝染した口癖。"
    },
    {
      id: "trap_kaisan", name: "「解散！」", type: "trap", cost: 1, count: 1, emoji: "🚪", image: "",
      trigger: "onField", short: "場展開反応：即破壊＆2ダメ",
      desc: "【トラップ】相手がフィールドを出した時、即座に破壊し相手に2ダメージ。",
      flavor: "空気を一瞬で終わらせる一言。"
    },
    {
      id: "trap_taiyaki", name: "たいやきは信用するな", type: "trap", cost: 1, count: 1, emoji: "🐟", image: "",
      trigger: "onTrapSet", short: "トラップ伏せ反応：破壊＆2ダメ",
      desc: "【トラップ】相手がトラップを伏せた時、そのトラップを破壊し相手に2ダメージ。",
      flavor: "人狼とアモアスで信用を完全に失った男。"
    },
  
    // ==================== トラップ（コスト2） ====================
    {
      id: "trap_nukeru", name: "「俺もう鯖抜けるわ！」", type: "trap", cost: 2, count: 1, emoji: "💨", image: "",
      trigger: "onAttack", short: "攻撃無効＆反撃2",
      desc: "【トラップ】相手が攻撃した時、ダメージを無効化し相手に2ダメージ。",
      flavor: "あおやの定番ムーブ（絶対に抜けない）。"
    },
    {
      id: "trap_hiroshima", name: "「広島焼き」", type: "trap", cost: 2, count: 1, emoji: "🍳", image: "",
      trigger: "onAttack", short: "攻撃反応：反撃4ダメ",
      desc: "【トラップ】相手が攻撃した時、相手に4ダメージの強烈な反撃。",
      flavor: "広島県民ファイアーの前で絶対に言ってはいけない言葉。"
    },
    {
      id: "trap_yousei", name: "「キャバナは妖精だから」", type: "trap", cost: 2, count: 1, emoji: "🧚", image: "",
      trigger: "onAttack", short: "攻撃半減＆HP+3",
      desc: "【トラップ】相手が攻撃した時、ダメージを半減し自分のHPを3回復。",
      flavor: "恋愛対象から華麗に回避される切ない盾。"
    },
    {
      id: "trap_oten", name: "「横転」", type: "trap", cost: 2, count: 1, emoji: "🤸", image: "",
      trigger: "onSecondCard", short: "2枚目使用反応：3ダメ",
      desc: "【トラップ】相手がそのターン2枚目のカードを使った時、相手に3ダメージ。",
      flavor: "会話をオトすときに使うホルモンのキラーワード。"
    },
    {
      id: "trap_nankashita", name: "「今日俺なんかした？」", type: "trap", cost: 2, count: 1, emoji: "🥺", image: "",
      trigger: "onAttack", short: "攻撃半減＆盾+3",
      desc: "【トラップ】相手が攻撃した時、ダメージを半減しシールドを3獲得。",
      flavor: "いじられすぎたパリブの同情アピール。"
    },
    {
      id: "trap_shogai", name: "「障害やん！」", type: "trap", cost: 2, count: 1, emoji: "💢", image: "",
      trigger: "onAttack", short: "攻撃無効＆反撃3",
      desc: "【トラップ】相手が攻撃した時、ダメージを無効化し相手に3ダメージ。",
      flavor: "たんたんのキレのある口癖。"
    },
    {
      id: "trap_babubabu", name: "「りむちばぶばぶだねー」", type: "trap", cost: 2, count: 1, emoji: "👶", image: "",
      trigger: "onShield", short: "盾獲得反応：破壊＆3ダメ",
      desc: "【トラップ】相手がシールドを獲得した時、そのシールドを破壊し3ダメージ。",
      flavor: "授乳室事件から生まれたホルモンの名言。"
    },
    {
      id: "trap_horror", name: "りむちのホラー嫌い", type: "trap", cost: 2, count: 1, emoji: "👻", image: "",
      trigger: "onHeavyAttack", short: "5ダメ以上を完全無効",
      desc: "【トラップ】相手が5ダメージ以上の攻撃をした時、ダメージを完全無効化する。",
      flavor: "怖いものからは全力で目を背ける。"
    },
    {
      id: "trap_btype", name: "「俺B型の人と仲良くできないんだよね」", type: "trap", cost: 2, count: 1, emoji: "🩸", image: "",
      trigger: "onAttack", short: "攻撃反応：お互い4ダメ",
      desc: "【トラップ】相手が攻撃した時、ブチギレてお互いに4ダメージを与える。",
      flavor: "血液型で人を決めつけてはいけない（たいが談）。"
    },
    {
      id: "trap_ryunen", name: "留年の危機", type: "trap", cost: 2, count: 1, emoji: "📉", image: "",
      trigger: "onHighCost", short: "4コス以上反応：次マナ-2",
      desc: "【トラップ】相手が4コスト以上のカードを使った時、相手の次ターンマナを-2する。",
      flavor: "るいか・ファイアー・あずさ・ゆめちが歩んだ道。"
    },
    {
      id: "trap_flying", name: "空飛ぶきゃばな", type: "trap", cost: 2, count: 1, emoji: "🕊️", image: "",
      trigger: "onAttack", short: "攻撃無効＆1ドロー",
      desc: "【トラップ】相手が攻撃した時、スローモーションで回避（無効化）し1枚ドロー。",
      flavor: "実際にはただのジャンプである。"
    },
  
    // ==================== フィールド（コスト2） ====================
    {
      id: "fld_aomori", name: "青森県", type: "field", cost: 2, count: 1, emoji: "🍎", image: "",
      short: "お互い回復無効", desc: "【フィールド】場にある間、お互いの回復効果が無効になる。",
      flavor: "人が住んでいないと噂されるキャバナの地元。",
      fieldEffect: "noHeal"
    },
    {
      id: "fld_awaodori", name: "阿波踊り会場", type: "field", cost: 2, count: 1, emoji: "🏮", image: "",
      short: "毎ターン盾+2", desc: "【フィールド】ターン開始時、ターンプレイヤーにシールド+2。",
      flavor: "やっとさー、やっとやっと！",
      fieldEffect: "turnShield2"
    },
    {
      id: "fld_kobe", name: "山暮らしのルイカッティ", type: "field", cost: 2, count: 1, emoji: "⛰️", image: "",
      short: "カード使用でHP-1", desc: "【フィールド】カードを使うたび、使用者のHPが1減る。",
      flavor: "最寄り駅から家までの過酷な登山。",
      fieldEffect: "cardTax1"
    },
    {
      id: "fld_nursing", name: "授乳室", type: "field", cost: 2, count: 1, emoji: "🍼", image: "",
      short: "毎ターンHP+2", desc: "【フィールド】ターン開始時、ターンプレイヤーのHPを2回復する。",
      flavor: "りむちが一瞬のためらいもなく入っていった安らぎの空間。",
      fieldEffect: "regen2"
    },
    {
      id: "fld_buzzword", name: "流行語大賞", type: "field", cost: 2, count: 1, emoji: "🏆", image: "",
      short: "トラップコスト-1", desc: "【フィールド】場にある間、お互いのトラップカードのコストが-1される（最低0）。",
      flavor: "あおや企画の大盛り上がりイベント。",
      fieldEffect: "trapCostMinus1"
    },
    {
      id: "fld_dogeza", name: "大阪駅の土下座スポット", type: "field", cost: 2, count: 1, emoji: "🙇", image: "",
      short: "毎ターンマナ-1", desc: "【フィールド】場にある間、お互いのターン開始時のマナが-1される（最低1）。",
      flavor: "二日酔いで予定を半日削ったたいがの聖地。",
      fieldEffect: "manaMinus1"
    },
  
    // ==================== フィールド（コスト3） ====================
    {
      id: "fld_kyoto", name: "京都オフ会", type: "field", cost: 3, count: 1, emoji: "⛩️", image: "",
      short: "全攻撃ダメージ+2", desc: "【フィールド】場にある間、すべての攻撃ダメージが+2される。",
      flavor: "『人生』が誕生した伝説の酒の席。",
      fieldEffect: "damagePlus2"
    },
    {
      id: "fld_matsuri", name: "暇人夏祭り", type: "field", cost: 3, count: 1, emoji: "🎆", image: "",
      short: "毎ターン追加1ドロー", desc: "【フィールド】ターン開始時、ターンプレイヤーは追加で1枚ドローする。",
      flavor: "マイクラ内に会場を作る鉄板の夏の行事。",
      fieldEffect: "extraDraw1"
    },
    {
      id: "fld_miracle", name: "暇人学校の奇跡", type: "field", cost: 3, count: 1, emoji: "🏫", image: "",
      short: "全カードコスト-1", desc: "【フィールド】場にある間、すべてのカードのコストが-1される（最低1）。",
      flavor: "3月に実際の教室を借りて開催した史上最大の神イベント。",
      fieldEffect: "allCostMinus1"
    }
  ];