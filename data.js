//card battle master data
const GAME_CONFIG = {
    baseMaxMana: 8,
    maxHand: 7,
    maxTraps: 2
  };
  
  //leaders (11 main members)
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
        desc: "【常時】HP30。ダメージを受けるたびシールド+1（1ターン最大2回まで）。"
      },
      {
        id: "fire",
        name: "ファイアー",
        role: "理事長 / 鯖創設者",
        hp: 25,
        emoji: "🔥",
        image: "images/faia.png",
        skillType: "heroPower",
        badge: "ヒロパ",
        badgeClass: "badge-hp",
        skillCost: 2,
        skillName: "数を打つ",
        desc: "【毎ターン1回 / 2マナ】1ダメージを3〜4回（相手が状態異常なら+1回）与える。バフ・場・あめんぼ化は1発目に加算。"
      },
      {
        id: "chacha",
        name: "ちゃちゃ",
        role: "精神年齢5歳児 / ドパガキ",
        hp: 22,
        emoji: "⚡",
        image: "images/chacha.png",
        maxManaBonus: 1,
        skillType: "ultimate",
        badge: "必殺技",
        badgeClass: "badge-ult",
        skillCost: 0,
        maxUses: 1,
        skillName: "どぱーーーー",
        desc: "【試合中1回 / 0マナ】3枚ドロー＆マナ+3。さらにこのターン中、自分が使う全カードのコストを-1（下限0）。"
      },
    {
        id: "taiga",
        name: "たいが",
        role: "企画担当 / 鯖で一番のまとも枠",
        hp: 25,
        emoji: "🎤",
        image: "images/taiga.png",
        skillType: "passive",
        badge: "パッシブ",
        badgeClass: "badge-pas",
        skillCost: 0,
        skillName: "いつか大きな財産になる",
        desc: "【常時】捨札12枚以上で攻撃ダメ+1。25枚以上で攻撃ダメ+2＆毎ターン最初の攻撃カードコスト-1（最低1）。"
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
        skillCost: 3,
        skillName: "でかいケツで解決！",
        desc: "【毎ターン1回 / 3マナ】HP10以上：シールド+3＆相手にあめんぼ化現象を付与。HP10未満：シールド+5。"
      },
      {
        id: "kyabana",
        name: "キャバナ",
        role: "妖精さん / ニート志望",
        hp: 20,
        emoji: "🧚",
        image: "images/kyabana.png",
        maxHand: 8,
        skillType: "ultimate",
        badge: "必殺技",
        badgeClass: "badge-ult",
        skillCost: 0,
        maxUses: 1,
        skillName: "キャバナ本気出すわ！",
        desc: "【試合中1回 / 0マナ】状態異常を全回復しHP+7＆2ドロー。相手に4ダメージ＆このターン攻撃カードのダメージ+3。"
      },
    {
        id: "horumon",
        name: "ホルモン",
        role: "ボイコット / マイペース",
        hp: 25,
        emoji: "🎤",
        image: "images/horumon.png",
        skillType: "passive",
        badge: "パッシブ",
        badgeClass: "badge-pas",
        skillCost: 0,
        skillName: "飽き性で横転",
        desc: "【常時】最大マナは最初から8。ただし3・6・9…ターン目は飽きて行動不能になる（ドローと既存トラップは有効）。"
      },
      {
        id: "uzucha",
        name: "うづちゃ",
        role: "学校のかめ / APEX最強",
        hp: 28,
        emoji: "🐢",
        image: "images/uducha.png",
        maxHand: 6,
        skillType: "heroPower",
        badge: "ヒロパ",
        badgeClass: "badge-hp",
        skillCost: 2,
        skillName: "APEX最強",
        desc: "【毎ターン1回 / 2マナ】相手に3択を迫る：①相手が4ダメ ②相手がランダム2枚捨て ③自分にシールド+4。"
      },
      {
        id: "renzan",
        name: "連山",
        role: "人生 / ニート経験者",
        hp: 25,
        emoji: "🍜",
        image: "images/renzan.png",
        skillType: "ultimate",
        badge: "必殺技",
        badgeClass: "badge-ult",
        skillCost: 0,
        maxUses: 1,
        skillName: "人生",
        desc: "【試合中1回 / 0マナ】相手に6ダメージ＆自分のマナを最大値まで全回復。次の自分のターンに「二日酔い」になる。"
      },
    {
        id: "ruika",
        name: "るいか",
        role: "共感モンスター / 檀黎斗",
        hp: 22,
        emoji: "⚡",
        image: "images/ruika.png",
        kurotoImage: "images/ruika_kuroto.png",
        skillType: "passive",
        badge: "パッシブ",
        badgeClass: "badge-pas",
        skillCost: 0,
        skillName: "檀黎斗神の恵みを受け取れぇ！",
        desc: "【常時】1試合に1回、致死ダメージをHP1で耐えてHP+3回復し「檀黎斗モード」に変身する。"
      },
      {
        id: "rimuchi",
        name: "りむち",
        role: "鯖のあかちゃん",
        hp: 20,
        emoji: "🍼",
        image: "images/rimuchi.png",
        skillType: "heroPower",
        badge: "ヒロパ",
        badgeClass: "badge-hp",
        skillCost: 2,
        skillName: "赤ちゃんだからしょうがない",
        desc: "【毎ターン1回 / 2マナ】自分と相手の手札をランダムに1枚ずつ捨て、自分は2枚ドローする。"
      },
  ];
  
  //cards (73 total: 43 action / 21 trap / 9 field)
  const CARD_TEMPLATES = [
    //action cards (cost 1)
    {
      id: "act_knife", name: "おもちゃのナイフ", type: "action", cost: 1, count: 2, emoji: "🔪", image: "images/おもちゃのナイフ.png",
      short: "3ダメージ", desc: "相手に3ダメージを与える。",
      flavor: "ちゃちゃがいつも振り回している。",
      effect: { damage: 3 }
    },
    {
      id: "act_ramen_holic", name: "ラーメン屋ホリック", type: "action", cost: 1, count: 2, emoji: "🍜", image: "images/ラーメン屋ホリック.png",
      short: "次ターンマナ+2", desc: "次の自分のターン開始時、マナが+2される。",
      flavor: "バイトし続けた連山の給料",
      effect: { nextTurnMana: 2 }
    },
    {
      id: "act_atm", name: "みんなのATM", type: "action", cost: 1, count: 2, emoji: "🏧", image: "images/みんなのATM.png",
      short: "2枚ドロー", desc: "山札からカードを2枚引く。",
      flavor: "ファミの財布が開けばみんな笑顔。",
      effect: { draw: 2 }
    },
    {
      id: "act_uzukun", name: "うづくんだよー", type: "action", cost: 1, count: 2, emoji: "🐢", image: "images/うづくんだよー.png",
      short: "盾+2＆HP+2", desc: "自分にシールド+2、HPを2回復する。",
      flavor: "メロいお兄さん(by連山)の癒やしステータス。",
      effect: { shield: 2, heal: 2 }
    },
    {
      id: "act_kyabakyaba", name: "ｷｬﾊﾞｷｬﾊﾞ", type: "action", cost: 1, count: 2, emoji: "✨", image: "images/ｷｬﾊﾞｷｬﾊﾞ.png",
      short: "2ダメ＆1ドロー", desc: "相手に2ダメージを与え、カードを1枚引く。",
      flavor: "妖精さんの鳴き声",
      effect: { damage: 2, draw: 1 }
    },
    {
      id: "act_masha_mouth", name: "マシャの開口", type: "action", cost: 1, count: 2, emoji: "😮", image: "images/マシャの開口.png",
      short: "次ターン1ドロー＆マナ+1", desc: "次の自分のターン開始時、追加で1枚ドロー＆マナ+1。",
      flavor: "何か考え事をしていると不思議と口が開いている。",
      effect: { nextTurnDraw: 1, nextTurnMana: 1 }
    },
    {
      id: "act_ikeike", name: "いけいけいけいけ！", type: "action", cost: 1, count: 2, emoji: "📣", image: "images/いけいけいけいけ！.png",
      short: "このターン攻撃+1＆1ドロー", desc: "このターン、自分の攻撃カードのダメージをすべて+1し、カードを1枚引く。",
      flavor: "るいホルお得意のスプラコール",
      effect: { turnAttackBonus: 1, draw: 1 }
    },
    {
      id: "act_generic", name: "ジェネリック〇〇", type: "action", cost: 1, count: 2, emoji: "🧪", image: "images/ジェネリック○○.png",
      short: "直前のコスト2以下を再発動", desc: "このターン直前に使ったコスト2以下のアクションカードの効果を再発動する（対象なしなら1ドロー）。",
      flavor: "だいたい同じ成分なので実質本人。",
      effect: { copyLastAction: true, copyMaxCost: 2 }
    },
    {
      id: "act_arigatou", name: "まずはありがとう", type: "action", cost: 1, count: 2, emoji: "🙏", image: "images/まずはありがとう.png",
      short: "HP+2（2枚以上使用済でマナ+2）", desc: "自分のHPを2回復する。このターンすでにカードを2枚以上使っていれば、追加でマナ+2。",
      flavor: "感謝を忘れないのがコンボの基本。",
      effect: { heal: 2, comboManaBonus: { minPlayedBefore: 2, amount: 2 } }
    },
    {
        id: "act_joudan", name: "冗談ですやん", type: "action", cost: 2, count: 2, emoji: "😅", image: "images/冗談ですやん.png",
        short: "相手トラップ1枚破壊＆破壊時1ドロー", desc: "相手のトラップを1枚選んで破壊する。破壊できた場合、カードを1枚引く。",
        flavor: "本気にしないでくださいよ、冗談ですやん。",
        effect: { destroyOppTrapAndDraw: true }
      },
      {
        id: "act_unnamed_mulligan", name: "ちょっと本気出すわ", type: "action", cost: 2, count: 2, emoji: "🔄", image: "images/ちょっと本気出すわ.png",
        short: "手札最大2枚入替＆1ダメ", desc: "手札を最大2枚選んで捨てる。捨てた枚数だけカードを引き、さらに相手に1ダメージを与える。",
        flavor: "ましゃの得意台詞",
        effect: { selfChooseDiscardAndDraw: 2, damage: 1 }
      },
  
    //action cards (cost 2)
    {
      id: "action_tansansui", name: "炭酸水", type: "action", cost: 2, count: 2, emoji: "🫧", image: "images/炭酸水.png",
      short: "二日酔い解除／非発症時HP+4", desc: "自分の二日酔いを解除する（二日酔い中でも確定発動）。二日酔いでない場合は自分のHPを4回復する。",
      flavor: "炭酸を飲めば酔いも覚める",
      effect: { cureHangoverOrHeal: 4 }
    },
    {
        id: "act_dekaketsu_car", name: "けつがデカすぎて車に乗れない", type: "action", cost: 2, count: 2, emoji: "🚗", image: "images/ケツがデカすぎて車に乗れない.png",
        short: "シールド+5", desc: "自分にシールドを5付与する。",
        flavor: "物理的に乗車拒否される圧倒的防御力。",
        effect: { shield: 5 }
      },
    {
        id: "act_azusa_quake", name: "あずさの囁き", type: "action", cost: 2, count: 2, emoji: "💐", image: "images/あずさの囁き.png",
        short: "HP+4", desc: "自分のHPを4回復する。",
        flavor: "「坊っちゃん」呼びされるメロお姉さん枠。",
        effect: { heal: 4 }
      },
    {
      id: "act_nemu", name: "学級委員長の模範解答", type: "action", cost: 2, count: 2, emoji: "📘", image: "images/学級委員長の模範解答.png",
      short: "2ドロー＆盾+2", desc: "カードを2枚引き、自分にシールドを2付与する。",
      flavor: "暇人のプリプリ学校で最も優秀な優等生・ねむ。",
      effect: { draw: 2, shield: 2 }
    },
    {
      id: "act_queen_return", name: "女王の帰還", type: "action", cost: 2, count: 2, emoji: "👑", image: "images/女王の帰還.png",
      short: "捨て札から2枚回収", desc: "捨て札からランダムにカードを2枚手札に戻す。",
      flavor: "彼氏と揉めると鯖に帰ってくるレアキャラ・はくあ。",
      effect: { recoverDiscard: 2 }
    },
    {
        id: "act_paribu_chicken", name: "チキンパリブ", type: "action", cost: 3, count: 2, emoji: "🐔", image: "images/チキンパリブ.png",
        short: "盾+3＆次相手ターン与ダメ-1", desc: "自分にシールド+3。さらに次の相手ターン中、相手が与えるダメージをすべて-1する。",
        flavor: "ホテルまで送って一切手を出さなかった伝説。",
        effect: { shield: 3, oppNextTurnDamageMinus: 1 }
      },
    {
      id: "act_x_flame", name: "Xの大炎上", type: "action", cost: 2, count: 2, emoji: "🔥", image: "images/Xの大炎上.png",
      short: "場破壊＆お互い2ダメ", desc: "場のフィールドを破壊し、お互いに2ダメージを与える。",
      flavor: "マシャのタイムラインは今日も燃えている。",
      effect: { destroyField: true, damage: 2, selfDamage: 2 }
    },
    {
      id: "act_capybara", name: "カピバラ", type: "action", cost: 2, count: 2, emoji: "🦫", image: "images/カピバラ.png",
      short: "HP+3＆盾+2", desc: "自分のHPを3回復し、シールドを2付与する。",
      flavor: "りむちはカピバラの赤ちゃんの匂いがするらしい。",
      effect: { heal: 3, shield: 2 }
    },
    {
      id: "act_negaeri", name: "りむちの寝返り", type: "action", cost: 2, count: 2, emoji: "💤", image: "images/りむちの寝返り.png",
      short: "次カードコスト-2＆1ドロー", desc: "このターン次に使うカードのコストを2減らし（最低0）、カードを1枚引く。",
      flavor: "寝落ちしたチャンネルをみんなで変えまくった事件。",
      effect: { nextCardCostMinus: 2, draw: 1 }
    },
    {
      id: "act_lover_hand", name: "ましゃの恋人繋ぎ", type: "action", cost: 2, count: 2, emoji: "🤝", image: "images/マシャの恋人繋ぎ.png",
      short: "お互いHP+3＆2ドロー", desc: "お互いのHPを3回復し、自分はカードを2枚引く。",
      flavor: "極限の疲労状態で発動したあおやとの奇跡。",
      effect: { heal: 3, oppHeal: 3, draw: 2 }
    },
    {
      id: "act_hihou", name: "【悲報】", type: "action", cost: 2, count: 2, emoji: "📢", image: "images/【悲報】.png",
      short: "1ダメ＆相手を病み期", desc: "相手に1ダメージを与え、「病み期」を付与する。",
      flavor: "だいたいロクでもない報告が始まる合図。",
      effect: { damage: 1, inflictOppStatus: "yamiki" }
    },
  
    //action cards (cost 3)
    {
      id: "act_otokoron", name: "独自の『漢論』", type: "action", cost: 3, count: 2, emoji: "🚬", image: "images/独自の『漢論』.png",
      short: "このターン使用枚数×2ダメ", desc: "このターン自分が使ったカード1枚につき（このカード含む）、相手に2ダメージを与える。",
      flavor: "熱く語って非難した直後、自分が非難されるパリブ。",
      effect: { damagePerCardPlayed: 2 }
    },
    {
      id: "act_sora_truth", name: "儚い正論", type: "action", cost: 3, count: 2, emoji: "🪶", image: "images/儚い正論.png",
      short: "盾全破壊＆3ダメ", desc: "相手のシールドをすべて破壊し、3ダメージを与える。",
      flavor: "おっとりしつつも物事をはっきり言うそらの言葉。",
      effect: { breakAllShield: true, damage: 3 }
    },
    {
      id: "act_honoka_dark", name: "悪意なき闇属性", type: "action", cost: 3, count: 2, emoji: "🖤", image: "images/悪意なき闇属性.png",
      short: "6ダメ（自傷2）", desc: "相手に6ダメージを与える。自分も2ダメージ受ける。",
      flavor: "ほのかに悪気がないのが一番怖い。",
      effect: { damage: 6, selfDamage: 2 }
    },
    {
      id: "act_obk48", name: "OBK48結成", type: "action", cost: 3, count: 2, emoji: "🎤", image: "images/OBK結成.png",
      short: "お互い手札を山札に戻し引き直し", desc: "お互いの手札を山札にランダムに戻してシャッフルし、同じ枚数だけ引き直す。",
      flavor: "ちゃちゃ・ファミ・ましゃの3人組（ホルモンは拒否）。",
      effect: { shuffleHandToDeckBoth: true }
    },
    {
      id: "act_hocho", name: "包丁刺し女", type: "action", cost: 3, count: 2, emoji: "🩹", image: "images/包丁刺し女.png",
      short: "3ダメ（相手状態異常で6ダメ）", desc: "相手に3ダメージ。相手がいずれかの状態異常中なら代わりに6ダメージを与える。",
      flavor: "あおやのお腹に残る壮絶なエピソード。",
      effect: { damage: 3, statusBonusDamage: 6 }
    },
    {
      id: "act_kakumei", name: "革命起こす幕開けのﾖﾙｯ", type: "action", cost: 3, count: 2, emoji: "🎸", image: "images/革命起こす幕開けのﾖﾙｯ.png",
      short: "4ダメ（劣勢時8）", desc: "相手に4ダメージ。自分のHPが相手より低いなら代わりに8ダメージ。",
      flavor: "カラオケでマストの替え歌MOROHA。",
      effect: { damage: 4, comebackDamage: 8 }
    },
    {
      id: "act_soran", name: "キャバナのソーラン節", type: "action", cost: 3, count: 2, emoji: "🌊", image: "images/キャバナのソーラン節.png",
      short: "2ダメ×2〜4回", desc: "相手に2ダメージを2〜4回ランダムに与える。",
      flavor: "急に踊り出す異常行動。",
      effect: { randomMultiDamage: { minHits: 2, maxHits: 4, amount: 2 } }
    },
    {
        id: "act_diamond", name: "歓楽街のダイヤモンド", type: "action", cost: 3, count: 2, emoji: "💎", image: "images/歓楽街のダイヤモンド.png",
        short: "盾無視4ダメ", desc: "相手のシールドを無視して4ダメージを与える。",
        flavor: "ジョイポリスのホスト面談で授かったたいがの二つ名。",
        effect: { pierceDamage: 4 }
      },
    {
      id: "act_jubutsu", name: "特級呪物", type: "action", cost: 3, count: 2, emoji: "💇", image: "images/特級呪物.png",
      short: "2ダメ＆相手を病み期", desc: "相手に2ダメージを与え、「病み期」を付与する。",
      flavor: "ビンゴ大会の景品として再利用されたRefaのアイロン。",
      effect: { damage: 2, inflictOppStatus: "yamiki" }
    },
    {
      id: "act_mefa", name: "初めてのオフ会", type: "action", cost: 3, count: 2, emoji: "🍺", image: "images/初めてのオフ会.png",
      short: "2ダメ＆相手を二日酔い", desc: "相手に2ダメージを与え、「二日酔い」を付与する。",
      flavor: "テンションが上がりすぎて飲みすぎた記念すべき夜。",
      effect: { damage: 2, inflictOppStatus: "hangover" }
    },
    {
      id: "act_kazuya", name: "最強の利敵行為", type: "action", cost: 3, count: 2, emoji: "🎮", image: "images/最強の利敵行為.png",
      short: "6ダメ＆相手3ドロー", desc: "相手に6ダメージを与える。相手はカードを3枚引く。",
      flavor: "鯖最強のスプラプレイヤー・かずやの野良ムーブ。",
      effect: { damage: 6, oppDraw: 3 }
    },
  
    //action cards (cost 4)
    {
      id: "act_truck", name: "あおやはトラック", type: "action", cost: 4, count: 2, emoji: "🚚", image: "",
      short: "6ダメージ", desc: "相手に6ダメージを与える。",
      flavor: "避けられない大型車両のインパクト。",
      effect: { damage: 6 }
    },
    {
      id: "act_hime", name: "エゴイストの蹂躙", type: "action", cost: 4, count: 2, emoji: "👠", image: "",
      short: "5ダメ（優勢時+2）", desc: "相手に5ダメージ。自分のHPが相手より多ければさらに+2ダメージ。",
      flavor: "自我が強く他者を叩きのめすひめ。",
      effect: { damage: 5, bullyBonus: 2 }
    },
    {
      id: "act_fire_fart", name: "ファイアーのおなら", type: "action", cost: 4, count: 2, emoji: "💨", image: "",
      short: "場破壊＆3ダメ", desc: "場のフィールドを破壊し、相手に3ダメージを与える。",
      flavor: "「近づくとかけるぞ」という脅しから定着。",
      effect: { destroyField: true, damage: 3 }
    },
  
    //action cards (cost 5)
    {
      id: "act_kyushu", name: "九州地方を吸収", type: "action", cost: 5, count: 1, emoji: "🦈", image: "",
      short: "場＆相手トラップ全破壊×3ダメ＆回復", desc: "場のフィールドと相手のトラップをすべて破壊。破壊枚数×3ダメージを相手に与え、自分のHPを破壊枚数×2回復。",
      flavor: "温泉シャークより。場が凍る迷言。",
      effect: { absorbBoard: true }
    },
    {
      id: "act_diva", name: "歌姫", type: "action", cost: 5, count: 1, emoji: "🎵", image: "",
      short: "状態異常全解除＆HP+5＆盾+4＆ドロー", desc: "自分の状態異常をすべて解除し、HP+5＆シールド+4。さらにこのターン使ったカード枚数ぶんドロー（最大3枚）。",
      flavor: "うますぎてびっくりする鯖No.1の歌唱力。",
      effect: { cureAllStatus: true, heal: 5, shield: 4, drawPerCardPlayedMax: 3 }
    },
    {
      id: "act_imaginary_ruika", name: "イマジナリーるいか", type: "action", cost: 5, count: 1, emoji: "⚡", image: "",
      short: "HP+6＆このターン与ダメ2倍", desc: "自分のHPを6回復し、このターン相手が受けるダメージを2倍にする。",
      flavor: "脳内に住み着いた共感モンスターが背中を押す。",
      effect: { heal: 6, doubleDamageThisTurn: true }
    },
    {
      id: "act_hitori_de_yokunai", name: "もうあの人1人でよくないですか？", type: "action", cost: 5, count: 1, emoji: "💥", image: "",
      short: "場＆全トラップ破壊×2ダメ＆ドロー", desc: "場のフィールドとお互いのトラップをすべて破壊。破壊した合計枚数×2ダメージを相手に与え、破壊数ぶんドロー。",
      flavor: "盤面ごと全部まとめて1人で片付けてしまう一言。",
      effect: { wipeAllBoard: true }
    },
    {
      id: "act_yoi_warui", name: "世の中には良い〇〇と悪い〇〇がある", type: "action", cost: 5, count: 1, emoji: "🎭", image: "",
      short: "4ダメ＆相手へ状態異常ランダム2種", desc: "相手に4ダメージを与え、「病み期」「あめんぼ化現象」「二日酔い」からランダムに2つ付与する。",
      flavor: "だいたい悪い方が押し付けられる世の理。",
      effect: { damage: 4, inflictRandomOppStatuses: 2 }
    },
  
    //action cards (cost 6)
    {
      id: "act_spla_convert", name: "なんでもスプラ換算", type: "action", cost: 5, count: 2, emoji: "🦑", image: "",
      short: "4ダメ＆相手手札2枚選んで破棄", desc: "相手に4ダメージを与え、相手の手札を見て2枚選んで破棄させる。",
      flavor: "「XPが低いやつは運転が下手」",
      effect: { damage: 4, chooseOppDiscard: 2 }
    },
  
    //trap cards (cost 1)
    {
      id: "trap_naniwo", name: "「何をされてる方なの」", type: "trap", cost: 1, count: 1, emoji: "❓", image: "",
      trigger: "onActionDraw", short: "アクションドロー反応：同数ドロー",
      desc: "【トラップ】相手がドロー効果を持つアクションカードでドローした時、相手が引いた数だけ自分もドローする。",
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
      trigger: "onSecondCard", short: "2枚目使用反応：次マナ+1＆1ドロー",
      desc: "【トラップ】相手がそのターン2枚目のカードを使った時、自分の次ターン開始時にマナ+1＆追加1ドロー。",
      flavor: "控えめながらも古参の貫禄を見せるゆめち。"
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
      id: "trap_doshitan", name: "どしたん話聞こか", type: "trap", cost: 1, count: 1, emoji: "💬", image: "",
      trigger: "onHealOrStatus", short: "回復/状態異常反応：1ドロー＆次マナ+1",
      desc: "【トラップ】相手が回復または状態異常付与カードを使った時、自分は1枚ドロー＆次ターンマナ+1。",
      flavor: "絶妙なタイミングで距離を詰めてくる魔法の言葉。"
    },
  
    //trap cards (cost 2)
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
      id: "trap_btype", name: "「俺B型の人と仲良くできないんだよね」", type: "trap", cost: 2, count: 1, emoji: "🩸", image: "",
      trigger: "onAttack", short: "攻撃反応：お互い4ダメ",
      desc: "【トラップ】相手が攻撃した時、ブチギレてお互いに4ダメージを与える。",
      flavor: "血液型で人を決めつけてはいけない（たいが談）。"
    },
    {
      id: "trap_flying", name: "空飛ぶきゃばな", type: "trap", cost: 2, count: 1, emoji: "🕊️", image: "",
      trigger: "onAttack", short: "攻撃無効＆1ドロー",
      desc: "【トラップ】相手が攻撃した時、スローモーションで回避（無効化）し1枚ドロー。",
      flavor: "実際にはただのジャンプである。"
    },
    {
      id: "trap_yamemashou", name: "ピロピロピロピロ", type: "trap", cost: 2, count: 1, emoji: "🛑", image: "",
      trigger: "onAttack", short: "攻撃半減＆相手を病み期",
      desc: "【トラップ】相手が攻撃した時、ダメージを半減し、相手に「病み期」を付与する。",
      flavor: "耳から離れない謎の音が相手の心をじわじわ削る。"
    },
  
    //trap cards (cost 3)
    {
      id: "trap_suzuro", name: "「我すずろにせり？」", type: "trap", cost: 3, count: 1, emoji: "📜", image: "",
      trigger: "onSecondAttack", short: "2回目攻撃被弾時：2ドロー",
      desc: "【トラップ】1ターンの中で2回目の攻撃を受けた時、自分はカードを2枚引く。",
      flavor: "3月の学校オフ会で生まれた古語ネタ。"
    },
    {
      id: "trap_ryunen", name: "留年の危機", type: "trap", cost: 3, count: 1, emoji: "📉", image: "",
      trigger: "onHighCost", short: "4コス以上反応：次マナ半分",
      desc: "【トラップ】相手が4コスト以上のカードを使った時、相手の次ターンのマナを半分（切り上げ）にする。",
      flavor: "るいか・ファイアー・あずさ・ゆめちが歩んだ道。"
    },
  
    //field cards (cost 2)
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
  
    //field cards (cost 3)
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
    },
    {
        id: "action_deck_search",
        name: "ですこれ！",
        type: "action",
        cost: 2,
        count: 2,
        emoji: "🔍",
        short: "山札上5枚から1枚選択",
        desc: "山札の上から5枚を見て、好きなカードを1枚手札に加える。残りは山札に戻してシャッフルする。",
        flavor: "欲しいカードは自力で引き寄せる。",
        effect: { scryDeckTop5Pick1: true }
      },
      {
        id: "action_status_mirror",
        name: "お前も道連れだ",
        type: "action",
        cost: 2,
        count: 2,
        emoji: "🪞",
        short: "状態異常コピー/1ドロー2ダメ",
        desc: "自分の状態異常をすべて相手にコピーして付与する。自分に状態異常がない場合は1枚ドロー＆相手に2ダメージ。",
        flavor: "苦しみは分かち合うのがプリプリ学校流。",
        effect: { copySelfStatusesOrDrawDmg: true }
      },
      {
        id: "act_amenbo_frenzy", name: "あめんぼの狂乱", type: "action", cost: 2, count: 2, emoji: "🍑", image: "",
        short: "自分か相手をあめんぼ化", desc: "自分か相手のどちらかを選び、「あめんぼ化現象」（2ターン：攻撃+2・被ダメ+2）を付与する。",
        flavor: "敵も味方も関係なく、ただ狂乱の渦へ。",
        effect: { chooseAmenboTarget: true }
      }
  ];