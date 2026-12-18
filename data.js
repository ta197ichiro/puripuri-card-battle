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
        image: "images/aoya.jpg",
        skillType: "passive",
        badge: "パッシブ",
        badgeClass: "badge-pas",
        skillCost: 0,
        skillName: "みんなが幸せなら俺は嬉しいよ",
        desc: "【常時】HP30。ダメージを受けるたびシールド+1（1ターン最大2回）。シールドが1以上の状態でターン開始時、1枚ドロー。",
        traitVoice: "sounds/俺もう死のうかな.mp3",
        startVoice:"sounds/aoya_taisenn.mp3",
        winVoice:"sounds/aoya_tai.mp3",
        passiveVoice:"sounds/transu.mp3"
      },
      {
        id: "fire",
        name: "ファイアー",
        role: "理事長 / 鯖創設者",
        hp: 25,
        emoji: "🔥",
        image: "images/faia.jpg",
        skillType: "heroPower",
        badge: "ヒロパ",
        badgeClass: "badge-hp",
        skillCost: 2,
        skillName: "数を打つ",
        desc: "【毎ターン1回 / 2マナ】1ダメージを3〜4回（相手が状態異常なら+1回）与える。バフ・場・あめんぼ化は1発目に加算。",
        startVoice:"sounds/fire_taisenn.m4a",
        winVoice:"sounds/fire_uti.m4a",
        heroPowerVoice:"sounds/kazu.m4a"
      },
      {
        id: "chacha",
        name: "ちゃちゃ",
        role: "精神年齢5歳児 / ドパガキ",
        hp: 22,
        emoji: "⚡",
        image: "images/chacha.jpg",
        maxManaBonus: 1,
        skillType: "ultimate",
        badge: "必殺技",
        badgeClass: "badge-ult",
        skillCost: 0,
        maxUses: 1,
        skillName: "どぱーーーー",
        desc: "【4ターンに1回 / 0マナ】3枚ドロー＆マナ+3。さらにこのターン中、自分が使う全カードのコストを-1（下限1）。",
        startVoice:"sounds/chacha_taisenn.mp3",
        winVoice:"sounds/dopa.mp3",
        ultimateVoice:"sounds/dopaa.mp3"

      },
    {
        id: "taiga",
        name: "たいが",
        role: "企画担当 / 鯖で一番のまとも枠",
        hp: 25,
        emoji: "🎤",
        image: "images/taiga.jpg",
        skillType: "passive",
        badge: "パッシブ",
        badgeClass: "badge-pas",
        skillCost: 0,
        skillName: "いつか大きな財産になる",
        desc: "【常時】捨札12枚以上で攻撃ダメ+1。25枚以上で攻撃ダメ+2＆毎ターン+1ドロー＆毎ターン最初の攻撃カードコスト-1（最低1）。",
        passiveVoice:"sounds/zaisan1.m4a",
        passiveVoiceMax:"sounds/zaisan2.m4a",
        startVoice:"sounds/taiga_taisenn.m4a",
        winVoice:"sounds/taigawin.m4a",
        startVoiceVolume:0.8,
        winVoiceVolume:0.8,
        passiveVoiceVolume:0.8,
        passiveVoiceMaxVolume:0.8

      },
      {
        id: "amenbo",
        name: "あめんぼ",
        role: "校長 / でかけつ",
        hp: 25,
        emoji: "🍑",
        image: "images/amenbo.jpg",
        skillType: "heroPower",
        badge: "ヒロパ",
        badgeClass: "badge-hp",
        skillCost: 2,
        skillName: "でかいケツで解決！",
        desc: "【毎ターン1回 / 2マナ】相手を「あめんぼ化現象」にするか選べる。さらに使用時シールドが5以上なら全消費してその数値ぶんダメージ、5未満ならシールド+2。",
        startVoice:"sounds/koutyou.mp3",
        winVoice:"sounds/amenbo_win.mp3",
        heroPowerVoice:"sounds/dekaketu.mp3"
      },
      {
        id: "kyabana",
        name: "キャバナ",
        role: "妖精さん / ニート志望",
        hp: 20,
        emoji: "🧚",
        image: "images/kyabana.jpg",
        maxHand: 8,
        skillType: "ultimate",
        badge: "必殺技",
        badgeClass: "badge-ult",
        skillCost: 0,
        maxUses: 1,
        skillName: "キャバナ本気出すわ！",
        desc: "【4ターンに1回 / 0マナ】状態異常を全回復しHP+7＆2ドロー。相手に4ダメージ＆このターン攻撃カードのダメージ+3。",
        startVoice:"sounds/kyabanadayo.m4a",
        winVoice:"sounds/kyaba_win.m4a",
        ultimateVoice:"sounds/kyaba_win.m4a"
      },
    {
        id: "horumon",
        name: "ホルモン",
        role: "ボイコット / マイペース",
        hp: 25,
        emoji: "🎤",
        image: "images/horumon.jpg",
        skillType: "passive",
        badge: "パッシブ",
        badgeClass: "badge-pas",
        skillCost: 0,
        skillName: "飽き性で横転",
        desc: "【常時】最大マナは最初から8。ただし3・6・9…ターン目は飽きて行動不能になる代わりに2枚ドローする（既存トラップは有効）。",
        startVoice:"sounds/konnitiha.m4a",
        winVoice:"sounds/horu_win.m4a",
        passiveVoice:"sounds/outen.m4a"
      },
      {
        id: "uzucha",
        name: "うづちゃ",
        role: "学校のかめ / APEX最強",
        hp: 28,
        emoji: "🐢",
        image: "images/uducha.jpg",
        maxHand: 6,
        skillType: "heroPower",
        badge: "ヒロパ",
        badgeClass: "badge-hp",
        skillCost: 2,
        skillName: "APEX最強",
        desc: "【毎ターン1回 / 2マナ】相手に3択を迫る：①相手が4ダメ ②相手がランダム2枚捨て ③自分にシールド+4。",
        startVoice:"sounds/data.m4a",
        winVoice:"sounds/udu_win.m4a",
        heroPowerVoice:"sounds/low.m4a"
      },
      {
        id: "renzan",
        name: "連山",
        role: "人生 / ニート経験者",
        hp: 25,
        emoji: "🍜",
        image: "images/renzan.jpg",
        skillType: "ultimate",
        badge: "必殺技",
        badgeClass: "badge-ult",
        skillCost: 0,
        maxUses: 1,
        skillName: "人生",
        desc: "【4ターンに1回 / 0マナ】相手に6ダメージを与え、2枚ドロー＆マナを全回復する。ただし次の自分のターン開始時に「二日酔い」になる。",
        startVoice:"sounds/madajinnsei.mp3",
        winVoice:"sounds/jinseijanai.mp3",
        ultimateVoice:"sounds/jinseijanai.mp3"
      },
    {
        id: "ruika",
        name: "るいか",
        role: "共感モンスター / 檀黎斗",
        hp: 22,
        emoji: "⚡",
        image: "images/ruika.jpg",
        kurotoImage: "images/ruika_kuroto.png",
        skillType: "passive",
        badge: "パッシブ",
        badgeClass: "badge-pas",
        skillCost: 0,
        skillName: "檀黎斗神の恵みを受け取れぇ！",
        desc: "【常時】1試合に1回、致死ダメージをHP1で耐えてHP+6回復し「檀黎斗モード」に変身する。",
        startVoice:"sounds/ruika_taisenn.m4a",
        winVoice:"sounds/tensai.m4a",
        passiveVoice:"sounds/buuun.m4a"
      },
      {
        id: "rimuchi",
        name: "りむち",
        role: "鯖のあかちゃん",
        hp: 20,
        emoji: "🍼",
        image: "images/rimuchi.jpg",
        skillType: "heroPower",
        badge: "ヒロパ",
        badgeClass: "badge-hp",
        skillCost: 2,
        skillName: "赤ちゃんだからしょうがない",
        desc: "【毎ターン1回 / 2マナ】泣き出して相手に2択を迫る（①りむちに手札をランダムに1枚あげる / ②りむちのHPを3回復してあやす）。",
        startVoice:"sounds/yaho.m4a",
        winVoice:"sounds/rimuti_win.m4a",
        heroPowerVoice:"sounds/oreaka.m4a"
      },
  ];
  
  //cards (73 total: 43 action / 21 trap / 9 field)
  const CARD_TEMPLATES = [
    //action cards (cost 1)
    {
      id: "act_knife", name: "おもちゃのナイフ", type: "action", cost: 1, count: 2, emoji: "🔪", image: "images/おもちゃのナイフ.jpg",
      short: "3ダメージ", desc: "相手に3ダメージを与える。",
      flavor: "ちゃちゃがいつも振り回している。",
      effect: { damage: 3 },
      voice:"sounds/dopa.mp3"
    },
    {
      id: "act_ramen_holic", name: "ラーメン屋ホリック", type: "action", cost: 1, count: 2, emoji: "🍜", image: "images/ラーメン屋ホリック.jpg",
      short: "次ターンマナ+2", desc: "次の自分のターン開始時、マナが+2される。",
      flavor: "バイトし続けた連山の給料",
      effect: { nextTurnMana: 2 },
      voice:"sounds/ramen.mp3"
    },
    {
      id: "act_atm", name: "みんなのATM", type: "action", cost: 1, count: 2, emoji: "🏧", image: "images/みんなのATM.jpg",
      short: "2枚ドロー", desc: "山札からカードを2枚引く。",
      flavor: "ファミの財布が開けばみんな笑顔。",
      effect: { draw: 2 },
      voice:"sounds/ATM.mp3"
    },
    {
      id: "act_uzukun", name: "うづくんだよー", type: "action", cost: 1, count: 2, emoji: "🐢", image: "images/udu.jpg",
      short: "盾+2＆HP+2", desc: "自分にシールド+2、HPを2回復する。",
      flavor: "メロいお兄さん(by連山)の癒やしステータス。",
      effect: { shield: 2, heal: 2 },
      voice:"sounds/data.m4a"
    },
    {
      id: "act_kyabakyaba", name: "ｷｬﾊﾞｷｬﾊﾞ", type: "action", cost: 2, count: 2, emoji: "✨", image: "images/ｷｬﾊﾞｷｬﾊﾞ.jpg",
      short: "2ダメ＆HP+2", desc: "相手に2ダメージを与え、自分のHPを2回復する。",
      flavor: "妖精さんの鳴き声",
      effect: { damage: 2, heal: 2 },
      voice:"sounds/pi.m4a"
    },
    {
      id: "act_masha_mouth", name: "マシャの開口", type: "action", cost: 1, count: 2, emoji: "😮", image: "images/マシャの開口.jpg",
      short: "次ターン1ドロー＆マナ+1", desc: "次の自分のターン開始時、追加で1枚ドロー＆マナ+1。",
      flavor: "何か考え事をしていると不思議と口が開いている。",
      effect: { nextTurnDraw: 1, nextTurnMana: 1 },
      voice:"sounds/sine.mp3",
    },
    {
      id: "act_ikeike", name: "いけいけいけいけ！", type: "action", cost: 1, count: 2, emoji: "📣", image: "images/いけいけいけいけ！.jpg",
      short: "このターン攻撃+1＆1ドロー", desc: "このターン、自分の攻撃カードのダメージをすべて+1し、カードを1枚引く。",
      flavor: "るいホルお得意のスプラコール",
      effect: { turnAttackBonus: 1, draw: 1 },
      voice:["sounds/ikeike.m4a","sounds/ikeike_horu.m4a"]
    },
    {
      id: "act_generic", name: "ジェネリック〇〇", type: "action", cost: 1, count: 2, emoji: "🧪", image: "images/jene.jpg",
      short: "直前のコスト2以下を再発動", desc: "このターン直前に使ったコスト2以下のアクションカードの効果を再発動する（対象なしなら1ドロー）。",
      flavor: "だいたい同じ成分なので実質本人。",
      effect: { copyLastAction: true, copyMaxCost: 2 },
      voice:"sounds/ruika_makasete.m4a",
      voiceVolume:0.8
    },
    {
      id: "act_arigatou", name: "まずはありがとう", type: "action", cost: 1, count: 2, emoji: "🙏", image: "images/arigato.jpg",
      short: "HP+2（2枚以上使用済でマナ+2）", desc: "自分のHPを2回復する。このターンすでにカードを2枚以上使っていれば、追加でマナ+2。",
      flavor: "感謝を忘れないのがコンボの基本。",
      effect: { heal: 2, comboManaBonus: { minPlayedBefore: 2, amount: 2 } },
      voice:"sounds/arigato.m4a",
      voiceVolume: 0.8
    },
    {
        id: "act_joudan", name: "冗談ですやん", type: "action", cost: 2, count: 2, emoji: "😅", image: "images/jodan.jpg",
        short: "相手トラップ1枚破壊＆破壊時1ドロー", desc: "相手のトラップを1枚選んで破壊する。破壊できた場合、カードを1枚引く。",
        flavor: "本気にしないでくださいよ、冗談ですやん。",
        effect: { destroyOppTrapAndDraw: true },
        voice:"sounds/jodan.mp3",
        voiceVolume: 0.6
      },
      {
        id: "act_unnamed_mulligan", name: "ちょっと本気出すわ", type: "action", cost: 2, count: 2, emoji: "🔄", image: "images/ちょっと本気出すわ.jpg",
        short: "手札最大2枚入替", desc: "手札を最大2枚選んで捨てる。捨てた枚数だけカードを引く。",
        flavor: "ましゃの得意台詞",
        effect: { selfChooseDiscardAndDraw: 2 },
        voice:"sounds/honnki.mp3"
      },
  
    //action cards (cost 2)
    {
      id: "action_tansansui", name: "炭酸水", type: "action", cost: 2, count: 2, emoji: "🫧", image: "images/炭酸水.jpg",
      short: "二日酔い解除／非発症時HP+4", desc: "自分の二日酔いを解除する（二日酔い中でも確定発動）。二日酔いでない場合は自分のHPを4回復する。",
      flavor: "炭酸を飲めば酔いも覚める",
      effect: { cureHangoverOrHeal: 4 },
      voice:"sounds/tansan.m4a",
      voiceVolume: 0.8
    },
    {
        id: "act_dekaketsu_car", name: "けつがデカすぎて車に乗れない", type: "action", cost: 2, count: 2, emoji: "🚗", image: "images/ketudeka.jpg",
        short: "シールド+5", desc: "自分にシールドを5付与する。",
        flavor: "物理的に乗車拒否される圧倒的防御力。",
        effect: { shield: 5 },
        voice:"sounds/kuruma.mp3"
      },
    {
        id: "act_azusa_quake", name: "あずさの囁き", type: "action", cost: 2, count: 2, emoji: "💐", image: "images/azusa.jpg",
        short: "HP+4", desc: "自分のHPを4回復する。",
        flavor: "「坊っちゃん」呼びされるメロお姉さん枠。",
        effect: { heal: 4 },
        voice:"sounds/azusa.mp3"
      },
    {
      id: "act_nemu", name: "学級委員長の模範解答", type: "action", cost: 2, count: 2, emoji: "📘", image: "images/学級委員長の模範解答.jpg",
      short: "2ドロー＆盾+2", desc: "カードを2枚引き、自分にシールドを2付与する。",
      flavor: "暇人のプリプリ学校で最も優秀な優等生・ねむ。",
      effect: { draw: 2, shield: 2 },
      voice:"sounds/nemu.mp3"
    },
    {
      id: "act_queen_return", name: "女王の帰還", type: "action", cost: 2, count: 2, emoji: "👑", image: "images/女王の帰還.jpg",
      short: "捨て札から2枚回収", desc: "捨て札からランダムにカードを2枚手札に戻す。",
      flavor: "彼氏と揉めると鯖に帰ってくるレアキャラ・はくあ。",
      effect: { recoverDiscard: 2 },
      voice:"sounds/hakua.mp3"
    },
    {
        id: "act_paribu_chicken", name: "チキンパリブ", type: "action", cost: 3, count: 2, emoji: "🐔", image: "images/tikin.jpg",
        short: "盾+3＆次相手ターン与ダメ-1", desc: "自分にシールド+3。さらに次の相手ターン中、相手が与えるダメージをすべて-1する。",
        flavor: "ホテルまで送って一切手を出さなかった伝説。",
        effect: { shield: 3, oppNextTurnDamageMinus: 1 },
        voice:"sounds/otoko.mp3",
        voiceVolume: 0.6
      },
      {
        id: "act_x_flame", name: "Xの大炎上", type: "action", cost: 2, count: 2, emoji: "🔥", image: "images/Xの大炎上.jpg",
        short: "次相手ターン全コスト+1", desc: "次の相手ターン中、相手が使うすべてのカードのコストを+1する。",
        flavor: "マシャのタイムラインは今日も燃えている。",
        effect: { oppNextTurnCostPlus: 1 },
        voice:"sounds/sine.mp3"
      },
      {
        id: "act_capybara", name: "カピバラ", type: "action", cost: 2, count: 2, emoji: "🦫", image: "images/kapibara.jpg",
        short: "最大HP+3＆HP+3", desc: "自分の最大HPを3増やし、HPを3回復する。",
        flavor: "りむちはカピバラの赤ちゃんの匂いがするらしい。",
        effect: { maxHpUpAndHeal: 3 },
        voice:"sounds/kapibara.mp3"
      },
      {
        id: "act_negaeri", name: "りむちの寝返り", type: "action", cost: 3, count: 2, emoji: "💤", image: "images/りむちの寝返り.jpg",
        short: "相手の手札から1枚選んで奪う", desc: "相手の手札を見て1枚選び、自分の手札に加える。",
        flavor: "寝落ちしたチャンネルをみんなで変えまくった事件。",
        effect: { stealOppHandCard: 1 },
        voice:"sounds/baka.m4a"
      },
    {
      id: "act_lover_hand", name: "ましゃの恋人繋ぎ", type: "action", cost: 2, count: 2, emoji: "🤝", image: "images/koibito.jpg",
      short: "お互いHP+3＆2ドロー", desc: "お互いのHPを3回復し、自分はカードを2枚引く。",
      flavor: "極限の疲労状態で発動したあおやとの奇跡。",
      effect: { heal: 3, oppHeal: 3, draw: 2 },
      voice:"sounds/sine.mp3"
    },
    {
      id: "act_hihou", name: "【悲報】", type: "action", cost: 2, count: 2, emoji: "📢", image: "images/【悲報】.jpg",
      short: "1ダメ＆相手を病み期", desc: "相手に1ダメージを与え、「病み期」を付与する。",
      flavor: "だいたいロクでもない報告が始まる合図。",
      effect: { damage: 1, inflictOppStatus: "yamiki" },
      voice:"sounds/hiho.mp3"
    },
  
    //action cards (cost 3)
    {
      id: "act_otokoron", name: "独自の『漢論』", type: "action", cost: 3, count: 2, emoji: "🚬", image: "images/独自の『漢論』.jpg",
      short: "このターン使用枚数×2ダメ", desc: "このターン自分が使ったカード1枚につき（このカード含む）、相手に2ダメージを与える。",
      flavor: "熱く語って非難した直後、自分が非難されるパリブ。",
      effect: { damagePerCardPlayed: 2 },
      voice:"sounds/otoko.mp3",
      voiceVolume: 0.6
    },
    {
      id: "act_sora_truth", name: "儚い正論", type: "action", cost: 3, count: 2, emoji: "🪶", image: "images/儚い正論.jpg",
      short: "盾全破壊＆3ダメ", desc: "相手のシールドをすべて破壊し、3ダメージを与える。",
      flavor: "おっとりしつつも物事をはっきり言うそらの言葉。",
      effect: { breakAllShield: true, damage: 3 },
      voice:"sounds/sora.mp3"
    },
    {
      id: "act_honoka_dark", name: "悪意なき闇属性", type: "action", cost: 3, count: 2, emoji: "🖤", image: "images/悪意なき闇属性.jpg",
      short: "6ダメ（自傷2）", desc: "相手に6ダメージを与える。自分も2ダメージ受ける。",
      flavor: "ほのかに悪気がないのが一番怖い。",
      effect: { damage: 6, selfDamage: 2 },
      voice:"sounds/honoka.mp3"
    },
    {
      id: "act_obk48", name: "OBK48結成", type: "action", cost: 1, count: 2, emoji: "🎤", image: "images/OBK結成.jpg",
      short: "自分の手札を全入替", desc: "自分の手札をすべて山札に戻してシャッフルし、同じ枚数だけ引き直す。",
      flavor: "ちゃちゃ・ファミ・ましゃの3人組（ホルモンは拒否）。",
      effect: { shuffleOwnHandToDeck: true },
      voice:"sounds/OBK.mp3",
      voiceVolume:6.0
    },
    {
      id: "act_hocho", name: "包丁刺し女", type: "action", cost: 3, count: 2, emoji: "🩹", image: "images/hocho.jpg",
      short: "3ダメ（相手状態異常で6ダメ）", desc: "相手に3ダメージ。相手がいずれかの状態異常中なら代わりに6ダメージを与える。",
      flavor: "あおやのお腹に残る壮絶なエピソード。",
      effect: { damage: 3, statusBonusDamage: 6 },
      voice:"sounds/hocho.mp3"
    },
    {
      id: "act_kakumei", name: "革命起こす幕開けのﾖﾙｯ", type: "action", cost: 3, count: 2, emoji: "🎸", image: "images/革命起こす幕開けのﾖﾙｯ.jpg",
      short: "4ダメ（劣勢時8）", desc: "相手に4ダメージ。自分のHPが相手より低いなら代わりに8ダメージ。",
      flavor: "カラオケでマストの替え歌MOROHA。",
      effect: { damage: 4, comebackDamage: 8 },
      voice:"sounds/kakumei.m4a",
      voiceVolume: 0.8
    },
    {
      id: "act_soran", name: "キャバナのソーラン節", type: "action", cost: 2, count: 2, emoji: "🌊", image: "images/soran.jpg",
      short: "1ダメ×2〜4回", desc: "相手に1ダメージを2〜4回ランダムに与える。",
      flavor: "急に踊り出す異常行動。",
      effect: { randomMultiDamage: { minHits: 2, maxHits: 4, amount: 1 } },
      voice:"sounds/soran.m4a",
    },
    {
        id: "act_diamond", name: "歓楽街のダイヤモンド", type: "action", cost: 3, count: 2, emoji: "💎", image: "images/dia.jpg",
        short: "盾無視4ダメ", desc: "相手のシールドを無視して4ダメージを与える。",
        flavor: "ジョイポリスのホスト面談で授かったたいがの二つ名。",
        effect: { pierceDamage: 4 },
        voice:"sounds/dia.m4a",
        voiceVolume: 0.8
      },
      {
        id: "act_jubutsu", name: "特級呪物", type: "action", cost: 3, count: 2, emoji: "💇", image: "images/特級呪物.jpg",
        short: "相手を病み期（既なら盾無視6ダメ）", desc: "相手を「病み期」にする。相手がすでに病み期なら、代わりにシールドを無視して6ダメージを与える。",
        flavor: "ビンゴ大会の景品として再利用されたRefaのアイロン。",
        effect: { yamikiOrPierceDamage: 6 },
        voice:"sounds/oremou.mp3"
      },
    {
      id: "act_mefa", name: "初めてのオフ会", type: "action", cost: 3, count: 2, emoji: "🍺", image: "images/hajimete.jpg",
      short: "2ダメ＆相手を二日酔い", desc: "相手に2ダメージを与え、「二日酔い」を付与する。",
      flavor: "テンションが上がりすぎて飲みすぎた記念すべき夜。",
      effect: { damage: 2, inflictOppStatus: "hangover" },
      voice:"sounds/osaka.m4a",
      voiceVolume: 0.8
    },
    {
      id: "act_kazuya", name: "最強の利敵行為", type: "action", cost: 3, count: 2, emoji: "🎮", image: "images/最強の利敵行為.jpg",
      short: "6ダメ＆相手3ドロー", desc: "相手に6ダメージを与える。相手はカードを3枚引く。",
      flavor: "鯖最強のスプラプレイヤー・かずやの野良ムーブ。",
      effect: { damage: 6, oppDraw: 3 },
      voice:"sounds/kazuya.mp3"
    },
  
    //action cards (cost 4)
    {
      id: "act_truck", name: "あおやはトラック", type: "action", cost: 4, count: 2, emoji: "🚚", image: "images/あおやはトラック.jpg",
      short: "6ダメージ", desc: "相手に6ダメージを与える。",
      flavor: "避けられない大型車両のインパクト。",
      effect: { damage: 6 },
      voice:"sounds/transu.mp3"
    },
    {
      id: "act_hime", name: "エゴイストの蹂躙", type: "action", cost: 4, count: 2, emoji: "👠", image: "images/ego.jpg",
      short: "5ダメ（優勢時+2）", desc: "相手に5ダメージ。自分のHPが相手より多ければさらに+2ダメージ。",
      flavor: "自我が強く他者を叩きのめすひめ。",
      effect: { damage: 5, bullyBonus: 2 },
      voice:"sounds/ego.mp3"
    },
    {
      id: "act_fire_fart", name: "ファイアーのおなら", type: "action", cost: 4, count: 2, emoji: "💨", image: "images/ファイアーのおなら.jpg",
      short: "場破壊＆3ダメ", desc: "場のフィールドを破壊し、相手に3ダメージを与える。",
      flavor: "「近づくとかけるぞ」という脅しから定着。",
      effect: { destroyField: true, damage: 3 },
      voice:"sounds/onara.m4a"
    },
  
    //action cards (cost 5)
    {
      id: "act_kyushu", name: "九州地方を吸収", type: "action", cost: 5, count: 1, emoji: "🦈", image: "images/kyusyu.jpg",
      short: "場＆相手トラップ全破壊×3ダメ＆回復", desc: "場のフィールドと相手のトラップをすべて破壊。破壊枚数×3ダメージを相手に与え、自分のHPを破壊枚数×2回復。",
      flavor: "温泉シャークより。場が凍る迷言。",
      effect: { absorbBoard: true },
      voice:"sounds/kyusyu.mp3"
    },
    {
      id: "act_diva", name: "歌姫", type: "action", cost: 5, count: 1, emoji: "🎵", image: "images/歌姫.jpg",
      short: "状態異常全解除＆HP+5＆盾+4＆ドロー", desc: "自分の状態異常をすべて解除し、HP+5＆シールド+4。さらにこのターン使ったカード枚数ぶんドロー（最大3枚）。",
      flavor: "うますぎてびっくりする鯖No.1の歌唱力。",
      effect: { cureAllStatus: true, heal: 5, shield: 4, drawPerCardPlayedMax: 3 },
      voice:"sounds/horu_win.m4a"
    },
    {
      id: "act_imaginary_ruika", name: "イマジナリーるいか", type: "action", cost: 5, count: 1, emoji: "⚡", image: "images/imaginary.jpg",
      short: "HP+6＆このターン与ダメ2倍", desc: "自分のHPを6回復し、このターン相手が受けるダメージを2倍にする。",
      flavor: "脳内に住み着いた共感モンスターが背中を押す。",
      effect: { heal: 6, doubleDamageThisTurn: true },
      voice:"sounds/imaginary.m4a",
      voiceVolume: 0.8
    },
    {
      id: "act_hitori_de_yokunai", name: "もうあの人1人でよくないですか？", type: "action", cost: 4, count: 1, emoji: "💥", image: "images/anohito.jpg",
      short: "3コス以上を任意枚数破棄×4ダメ", desc: "自分の手札にあるコスト3以上のカードを好きな枚数選んで捨てる。捨てた枚数×4ダメージを相手に与える。",
      flavor: "盤面ごと全部まとめて1人で片付けてしまう一言。",
      effect: { discardHighCostForDamage: { minCost: 3, dmgPerCard: 4 } },
      voice:"sounds/anohito.m4a"
    },
    {
      id: "act_yoi_warui", name: "世の中には良い〇〇と悪い〇〇がある", type: "action", cost: 5, count: 1, emoji: "🎭", image: "images/世の中にはいい.jpg",
      short: "4ダメ＆相手へ状態異常ランダム2種", desc: "相手に4ダメージを与え、「病み期」「あめんぼ化現象」「二日酔い」からランダムに2つ付与する。",
      flavor: "だいたい悪い方が押し付けられる世の理。",
      effect: { damage: 4, inflictRandomOppStatuses: 2 },
      voice:"sounds/iirimuti.m4a"
    },
  
    //action cards (cost 6)
    {
      id: "act_spla_convert", name: "なんでもスプラ換算", type: "action", cost: 5, count: 2, emoji: "🦑", image: "images/spla.jpg",
      short: "4ダメ＆相手手札2枚選んで破棄", desc: "相手に4ダメージを与え、相手の手札を見て2枚選んで破棄させる。",
      flavor: "「XPが低いやつは運転が下手」",
      effect: { damage: 4, chooseOppDiscard: 2 },
      voice:"sounds/XP.mp3"
    },
  
    //trap cards (cost 1)
    {
      id: "trap_naniwo", name: "「何をされてる方なの」", type: "trap", cost: 1, count: 1, emoji: "❓", image: "images/何をされてる方なの.jpg",
      trigger: "onActionDraw", short: "アクションドロー反応：同数ドロー＆相手次マナ-1",
      desc: "【トラップ】相手がドロー効果を持つアクションカードでドローした時、同じ数だけ自分もドローし、相手の次ターンマナを-1する。",
      flavor: "たいがが生み出した名言の一つ。",
      voice:"sounds/nani.m4a",
      voiceVolume: 0.8
    },
    {
      id: "trap_keiken", name: "「これも経験じゃない？」", type: "trap", cost: 1, count: 1, emoji: "🌱", image: "images/keikenn.jpg",
      trigger: "onDamaged", short: "被ダメ時：次マナ+2＆1ドロー",
      desc: "【トラップ】自分がダメージを受けた時、次のターンのマナを+2し、カードを1枚引く。",
      flavor: "どんな痛手も前向きに捉える姿勢。",
      voice:"sounds/keiken.mp3"
    },
    {
      id: "trap_hontoni", name: "「ほんとにそれで！」", type: "trap", cost: 1, count: 1, emoji: "🙌", image: "images/honsore.jpg",
      trigger: "onHeal", short: "回復反応：同量回復(最低3)＆1ドロー",
      desc: "【トラップ】相手が回復した時、自分も同じ量（最低3）だけHPを回復し、カードを1枚引く。",
      flavor: "1mmでも共感すると発動するるいかの共感力。",
      voice:"sounds/honsore.m4a",
    },
    {
      id: "trap_akachan", name: "「りむちは赤ちゃんだからしょうがない」", type: "trap", cost: 1, count: 1, emoji: "🍼", image: "images/rimuaka.jpg",
      trigger: "onDamaged", short: "被ダメ時：盾+4＆被ダメ半分回復",
      desc: "【トラップ】自分がダメージを受けた時、シールドを4獲得し、受けたダメージの半分（切り上げ）だけHPを回復する。",
      flavor: "すべての幼い行動を許す魔法の言葉。",
      voice:"sounds/oreaka.m4a"
    },
    {
      id: "trap_yumechi", name: "シャイな静観", type: "trap", cost: 1, count: 1, emoji: "🎧", image: "images/シャイな静観.jpg",
      trigger: "onSecondCard", short: "2枚目使用反応：次マナ+2＆盾+3",
      desc: "【トラップ】相手がそのターン2枚目のカードを使った時、自分の次ターン開始時にマナ+2＆シールド+3。",
      flavor: "控えめながらも古参の貫禄を見せるゆめち。",
      voice:"sounds/yumeti.mp3"
    },
    {
      id: "trap_naninani", name: "「なになに？！」", type: "trap", cost: 1, count: 1, emoji: "👀", image: "images/なになに？！.jpg",
      trigger: "onDraw", short: "ドロー反応：1ドロー＆2ダメ＆相手1枚破棄",
      desc: "【トラップ】相手がカード効果でドローした時、自分も1枚ドロー＆相手に2ダメージを与え、相手の手札をランダムに1枚捨てさせる。",
      flavor: "キャバナからるいかへ伝染した口癖。",
      voice:["sounds/ruika__nani.m4a","sounds/kyaba_nani.m4a"],
    },
    {
      id: "trap_kaisan", name: "もうマスオTV見ません", type: "trap", cost: 1, count: 1, emoji: "🚪", image: "images/もうマスオTV見ません.jpg",
      trigger: "onField", short: "場展開反応：即破壊＆2ダメ",
      desc: "【トラップ】相手がフィールドを出した時、即座に破壊し相手に2ダメージ。",
      flavor: "全てのオチに使われる一言。",
      voice:"sounds/masuo.m4a",
      voiceVolume: 0.8
    },
    {
      id: "trap_doshitan", name: "どしたん話聞こか", type: "trap", cost: 1, count: 1, emoji: "💬", image: "images/dosi.jpg",
      trigger: "onHealOrStatus", short: "回復/状態異常反応：状態異常解除＆1ドロー＆次マナ+1",
      desc: "【トラップ】相手が回復または状態異常付与カードを使った時、自分の状態異常をすべて解除し、1枚ドロー＆次ターンマナ+1。",
      flavor: "絶妙なタイミングで距離を詰めてくる魔法の言葉。",
      voice:"sounds/hanasi.mp3",
      voiceVolume: 0.6
    },

    //trap cards (cost 2)
    {
      id: "trap_hiroshima", name: "「広島焼き」", type: "trap", cost: 2, count: 1, emoji: "🍳", image: "images/広島焼き.jpg",
      trigger: "onAttack", short: "攻撃反応：反撃5ダメ＆あめんぼ化",
      desc: "【トラップ】相手が攻撃した時、相手に5ダメージの強烈な反撃を与え、「あめんぼ化現象」を付与する。",
      flavor: "広島県民ファイアーの前で絶対に言ってはいけない言葉。",
      voice:"sounds/hirosima.m4a",
    },
    {
      id: "trap_yousei", name: "「キャバナは妖精だから」", type: "trap", cost: 2, count: 1, emoji: "🧚", image: "images/yosei.jpg",
      trigger: "onAttack", short: "攻撃半減＆HP+3",
      desc: "【トラップ】相手が攻撃した時、ダメージを半減し自分のHPを3回復。",
      flavor: "恋愛対象から華麗に回避される切ない盾。",
      voice:"sounds/yosei.m4a",
    },
    {
      id: "trap_shogai", name: "「障害やん！」", type: "trap", cost: 2, count: 1, emoji: "💢", image: "images/障害やん！.jpg",
      trigger: "onAttack", short: "攻撃無効＆反撃3",
      desc: "【トラップ】相手が攻撃した時、ダメージを無効化し相手に3ダメージ。",
      flavor: "たんたんのキレのある口癖。",
      voice:"sounds/shogai.mp3"
    },
    {
      id: "trap_babubabu", name: "「りむちばぶばぶだねー」", type: "trap", cost: 2, count: 1, emoji: "👶", image: "images/rimutibabu.jpg",
      trigger: "onShield", short: "盾獲得反応：破壊＆3ダメ",
      desc: "【トラップ】相手がシールドを獲得した時、そのシールドを破壊し3ダメージ。",
      flavor: "授乳室事件から生まれたホルモンの名言。",
      voice:"sounds/babubabu.m4a"
    },
    {
      id: "trap_btype", name: "「俺B型の人と仲良くできないんだよね」", type: "trap", cost: 2, count: 1, emoji: "🩸", image: "images/bgata.jpg",
      trigger: "onAttack", short: "攻撃反応：お互い4ダメ＆相手残マナ0",
      desc: "【トラップ】相手が攻撃した時、ブチギレてお互いに4ダメージを与え、相手のこのターンの残りマナを0にする。",
      flavor: "血液型で人を決めつけてはいけない（たいが談）。",
      voice:"sounds/bgata.mp3"
    },
    {
      id: "trap_flying", name: "空飛ぶきゃばな", type: "trap", cost: 2, count: 1, emoji: "🕊️", image: "images/soratobu.jpg",
      trigger: "onAttack", short: "攻撃無効＆1ドロー",
      desc: "【トラップ】相手が攻撃した時、スローモーションで回避（無効化）し1枚ドロー。",
      flavor: "実際にはただのジャンプである。",
      voice:"sounds/kyaba.m4a"
    },
    {
      id: "trap_yamemashou", name: "ピロピロピロピロ", type: "trap", cost: 2, count: 1, emoji: "🛑", image: "images/piro.jpg",
      trigger: "onAttack", short: "攻撃半減＆相手を病み期",
      desc: "【トラップ】相手が攻撃した時、ダメージを半減し、相手に「病み期」を付与する。",
      flavor: "耳から離れない謎の音が相手の心をじわじわ削る。",
      voice:"sounds/piro.m4a",
      voiceVolume: 0.4
    },
    {
      id: "trap_suzuro", name: "「我すずろにせり？」", type: "trap", cost: 2, count: 1, emoji: "📜", image: "images/ware.jpg",
      trigger: "onSecondAttack", short: "2回目攻撃反応：無効＆2ドロー＆2ダメ",
      desc: "【トラップ】1ターンの中で2回目の攻撃を受けた時、その攻撃を無効化し、自分は2枚ドロー＆相手に2ダメージを与える。",
      flavor: "3月の学校オフ会で生まれた古語ネタ。",
      voice:"sounds/ware.mp3"
    },
    {
      id: "trap_ryunen", name: "留年の危機", type: "trap", cost: 2, count: 1, emoji: "📉", image: "images/留年の危機.jpg",
      trigger: "onHighCost", short: "3コス以上反応：次マナ半分＆相手1枚破棄",
      desc: "【トラップ】相手が3コスト以上のカードを使った時、相手の次ターンのマナを半分（切り上げ）にし、手札をランダムに1枚捨てさせる。",
      flavor: "るいか・ファイアー・あずさ・ゆめちが歩んだ道。",
      voice:"sounds/faia.m4a"
    },
    //field cards (cost 1)
    {
      id: "fld_aomori", name: "青森県", type: "field", cost: 1, count: 1, emoji: "🍎", image: "images/青森県.jpg",
      short: "お互い回復無効/展開時1ドロー", desc: "【フィールド】展開時1枚ドロー。場にある間、お互いの回復効果が無効になる。",
      flavor: "人が住んでいないと噂されるキャバナの地元。",
      fieldEffect: "noHeal"
    },
    {
      id: "fld_kobe", name: "山暮らしのルイカッティ", type: "field", cost: 1, count: 1, emoji: "⛰️", image: "images/山暮らしのルイカッティ.jpg",
      short: "カード使用でHP-1/展開時1ドロー", desc: "【フィールド】展開時1枚ドロー。場にある間、カードを使うたび使用者のHPが1減る。",
      flavor: "最寄り駅から家までの過酷な登山。",
      fieldEffect: "cardTax1"
    },
    {
      id: "fld_buzzword", name: "流行語大賞", type: "field", cost: 1, count: 1, emoji: "🏆", image: "images/流行語大賞.jpg",
      short: "トラップコスト-1/展開時1ドロー", desc: "【フィールド】展開時1枚ドロー。場にある間、お互いのトラップカードのコストが-1される（最低0）。",
      flavor: "あおや企画の大盛り上がりイベント。",
      fieldEffect: "trapCostMinus1"
    },
    {
      id: "fld_dogeza", name: "大阪駅の土下座スポット", type: "field", cost: 1, count: 1, emoji: "🙇", image: "images/osaka.jpg",
      short: "毎ターンマナ-1/展開時1ドロー", desc: "【フィールド】展開時1枚ドロー。場にある間、お互いのターン開始時のマナが-1される（最低1）。",
      flavor: "二日酔いで予定を半日削ったたいがの聖地。",
      fieldEffect: "manaMinus1"
    },

    //field cards (cost 2)
    {
      id: "fld_awaodori", name: "阿波踊り会場", type: "field", cost: 2, count: 1, emoji: "🏮", image: "images/阿波踊り会場.jpg",
      short: "展開時＆毎ターン盾+2", desc: "【フィールド】展開時と毎ターン開始時、ターンプレイヤーにシールド+2。",
      flavor: "やっとさー、やっとやっと！",
      fieldEffect: "turnShield2"
    },
    {
      id: "fld_nursing", name: "授乳室", type: "field", cost: 2, count: 1, emoji: "🍼", image: "images/授乳室.jpg",
      short: "展開時＆毎ターンHP+2", desc: "【フィールド】展開時と毎ターン開始時、ターンプレイヤーのHPを2回復する。",
      flavor: "りむちが一瞬のためらいもなく入っていった安らぎの空間。",
      fieldEffect: "regen2"
    },
    {
      id: "fld_kyoto", name: "京都オフ会", type: "field", cost: 2, count: 1, emoji: "⛩️", image: "images/京都オフ会.jpg",
      short: "全攻撃ダメージ+2/展開時1ドロー", desc: "【フィールド】展開時1枚ドロー。場にある間、すべての攻撃ダメージが+2される。",
      flavor: "『人生』が誕生した伝説の酒の席。",
      fieldEffect: "damagePlus2"
    },
    {
      id: "fld_matsuri", name: "暇人夏祭り", type: "field", cost: 2, count: 1, emoji: "🎆", image: "images/暇人夏祭り.jpg",
      short: "展開時＆毎ターン追加1ドロー", desc: "【フィールド】展開時と毎ターン開始時、ターンプレイヤーは追加で1枚ドローする。",
      flavor: "マイクラ内に会場を作る鉄板の夏の行事。",
      fieldEffect: "extraDraw1"
    },
    {
      id: "fld_miracle", name: "暇人学校の奇跡", type: "field", cost: 2, count: 1, emoji: "🏫", image: "images/暇人学校の奇跡.jpg",
      short: "全カードコスト-1/展開時1ドロー", desc: "【フィールド】展開時1枚ドロー。場にある間、すべてのカードのコストが-1される（最低1）。",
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
        image:"images/desu.jpg",
        short: "山札上5枚から1枚選択",
        desc: "山札の上から5枚を見て、好きなカードを1枚手札に加える。残りは山札に戻してシャッフルする。",
        flavor: "欲しいカードは自力で引き寄せる。",
        effect: { scryDeckTop5Pick1: true },
        voice:"sounds/desukore.m4a",
      },
      {
        id: "action_status_mirror",
        name: "めふぁってる",
        type: "action",
        cost: 2,
        count: 2,
        emoji: "🪞",
        image:"images/めふぁってる.jpg",
        short: "状態異常コピー/1ドロー2ダメ",
        desc: "自分の状態異常をすべて相手にコピーして付与する。自分に状態異常がない場合は1枚ドロー＆相手に2ダメージ。",
        flavor: "苦しみは分かち合うのがプリプリ学校流。",
        effect: { copySelfStatusesOrDrawDmg: true },
        voice:"sounds/mefa.m4a"
      },
      {
        id: "act_amenbo_frenzy", name: "あめんぼの狂乱", type: "action", cost: 2, count: 2, emoji: "🍑", image: "images/kyoran.jpg",
        short: "自分か相手をあめんぼ化", desc: "自分か相手のどちらかを選び、「あめんぼ化現象」（2ターン：攻撃+2・被ダメ+2）を付与する。",
        flavor: "敵も味方も関係なく、ただ狂乱の渦へ。",
        effect: { chooseAmenboTarget: true }
      }
  ];