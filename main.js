//sound manager (plays mp3 if available, falls back to web audio api)
const sound = {
    muted: false,
    bgm: null,
    titleBgm: null,
    audioCtx: null,
    seCache: {},
    lastPlayedAt: {},
    currentVoice: null,
    unlocked: false,
    sePool: [],
    sePoolIdx: 0,
    voicePool: [],
    voicePoolIdx: 0,
    actionVoiceVolume: 1.0, // アクションカード使用ボイスの基準音量（0.0〜1.0）
    trapVoiceVolume: 1.0,   // トラップ発動ボイスの基準音量（0.0〜1.0）
    winVoiceVolume: 1.0,    // 勝利時ボイスの基準音量（0.0〜1.0）
    startVoiceVolume: 1.0,  // 対戦開始ボイスの基準音量（0.0〜1.0）
    passiveVoiceVolume: 1.0,   // パッシブ発動ボイスの基準音量（0.0〜1.0）
    ultimateVoiceVolume: 1.0,  // 必殺技発動ボイスの基準音量（0.0〜1.0）
    heroPowerVoiceVolume: 1.0, // ヒロパ発動ボイスの基準音量（0.0〜1.0）

    fileMap: {
      play: "sounds/se_play.mp3",
      draw: "sounds/se_draw.mp3",
      button: "sounds/se_button.mp3",
      skill: "sounds/se_skill.mp3",
      damage: "sounds/se_damage.mp3",
      hangover_fail: "sounds/se_hangover_fail.mp3",
      heal: "sounds/se_heal.mp3",
      shield: "sounds/se_shield.mp3",
      status_amenbo: "sounds/amennboka.mp3",
      trap: "sounds/se_trap.mp3",
      status_debuff: "sounds/se_status_debuff.mp3",
      battle_start: "sounds/se_battle_start.mp3",
      win: "sounds/se_win.mp3"
    },

    init() {
      if (!this.bgm) {
        this.bgm = new Audio("sounds/bgm.mp3");
        this.bgm.loop = true;
        this.bgm.volume = 0.3;
        this.bgm.preload = "auto";
      }
      if (!this.titleBgm) {
        this.titleBgm = new Audio("sounds/bgm_title.mp3");
        this.titleBgm.loop = true;
        this.titleBgm.volume = 0.35;
        this.titleBgm.preload = "auto";
      }
      Object.entries(this.fileMap).forEach(([key, src]) => {
        if (!this.seCache[key]) {
          const audioItem = new Audio(src);
          audioItem.preload = "auto";
          this.seCache[key] = audioItem;
          this.lastPlayedAt[key] = 0;
        }
      });
    },

    //スマホの自動再生ブロックを解除（最初のタップ時に1回だけ実行）
    unlock() {
      if (this.unlocked) return;
      this.unlocked = true;
      this.init();

      //完全に無音のWAVデータだけでSE用・ボイス用プールを解錠（本物の効果音は一切鳴らさない）
      const silentWav = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
      if (this.sePool.length === 0) {
        for (let i = 0; i < 6; i++) {
          this.sePool.push(new Audio(silentWav));
        }
      }
      if (this.voicePool.length === 0) {
        for (let i = 0; i < 8; i++) {
          this.voicePool.push(new Audio(silentWav));
        }
      }

      [...this.sePool, ...this.voicePool].forEach(a => {
        const p = a.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            a.pause();
            a.currentTime = 0;
          }).catch(() => {});
        }
      });
    },

    startTitleBgm() {
      this.init();
      this.stopBgm();
      if (!this.muted) {
        this.titleBgm.play().catch(() => {});
      }
    },

    stopTitleBgm() {
      if (!this.titleBgm) return;
      this.titleBgm.pause();
      this.titleBgm.currentTime = 0;
    },

    startBgm() {
      this.init();
      this.stopTitleBgm();
      if (!this.muted) {
        this.bgm.play().catch(() => {});
      }
    },

    stopBgm() {
      if (!this.bgm) return;
      this.bgm.pause();
      this.bgm.currentTime = 0;
    },

    switchBgm(src, volume = 0.3, syncOnline = true) {
      if (!src) return;
      if (syncOnline && typeof online !== "undefined" && online.isHost()) {
        online.pushEvent("bgm", { src, volume });
      }
      this.stopBgm();
      this.stopTitleBgm();
      this.bgm = new Audio(src);
      this.bgm.loop = true;
      this.bgm.volume = Math.max(0, Math.min(1, volume));
      this.bgm.preload = "auto";
      if (!this.muted) {
        this.bgm.play().catch(() => {});
      }
    },
  
    playSe(typeOrPath, onEnded = null, syncOnline = true) {
      if (this.muted || !typeOrPath) return;
      if (syncOnline && typeof online !== "undefined" && online.isHost() && typeOrPath !== "button") {
        online.pushEvent("se", { key: typeOrPath });
      }
      const src = this.fileMap[typeOrPath] || typeOrPath;
      let audio = this.sePool.find(a => a.paused || a.ended);
      if (!audio) {
        audio = this.sePool.length > 0
          ? this.sePool[(this.sePoolIdx++) % this.sePool.length]
          : new Audio();
      }
      audio.pause();
      audio.muted = false;
      audio.src = src;
      audio.volume = 0.55;
      audio.currentTime = 0;
      if (onEnded) {
        audio.addEventListener("ended", onEnded, { once: true });
      }
      audio.play().catch(() => {
        if (this.fileMap[typeOrPath]) this.playBeep(typeOrPath);
        if (onEnded) setTimeout(onEnded, 250);
      });
    },

      playVoice(src, category = "action", customVolume = null, syncOnline = true) {
        if (this.muted || !src) return;
        if (syncOnline && typeof online !== "undefined" && online.isHost()) {
          online.pushEvent("voice", { src, category, volume: customVolume });
        }
  
        const baseVol =
          category === "trap" ? this.trapVoiceVolume
          : category === "win" ? this.winVoiceVolume
          : category === "start" ? this.startVoiceVolume
          : category === "passive" ? this.passiveVoiceVolume
          : category === "ultimate" ? this.ultimateVoiceVolume
          : category === "heroPower" ? this.heroPowerVoiceVolume
          : this.actionVoiceVolume;
        const finalVol = Math.max(0, Math.min(1, typeof customVolume === "number" ? customVolume : baseVol));
  
        // 配列ならすべて同時に再生、単体ならそのまま再生
        const sources = Array.isArray(src) ? src : [src];
        sources.forEach(item => {
          const path = typeof item === "string" ? item : item.src;
          const vol = typeof item === "object" && typeof item.volume === "number" ? item.volume : finalVol;
          const delay = typeof item === "object" && typeof item.delay === "number" ? item.delay : 0;
          if (!path) return;
  
          const playOne = () => {
            let audio = this.voicePool.find(a => a.paused || a.ended);
            if (!audio) {
              audio = this.voicePool.length > 0
                ? this.voicePool[(this.voicePoolIdx++) % this.voicePool.length]
                : new Audio();
            }
            audio.pause();
            audio.muted = false;
            audio.src = path;
            audio.volume = Math.max(0, Math.min(1, vol));
            audio.currentTime = 0;
            audio.play().catch(() => {});
          };
  
          if (delay > 0) setTimeout(playOne, delay);
          else playOne();
        });
      },
  
    playBeep(type) {
      try {
        if (!this.audioCtx) {
          this.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        const ctx = this.audioCtx;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
  
        const now = ctx.currentTime;
        if (type === "damage" || type === "hangover_fail") {
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(180, now);
          osc.frequency.exponentialRampToValueAtTime(60, now + 0.14);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.start(now);
          osc.stop(now + 0.15);
        } else if (type === "heal" || type === "shield" || type === "status_amenbo") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(780, now + 0.14);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.start(now);
          osc.stop(now + 0.15);
        } else if (type === "trap" || type === "status_debuff" || type === "battle_start") {
          osc.type = "square";
          osc.frequency.setValueAtTime(440, now);
          osc.frequency.setValueAtTime(660, now + 0.08);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.start(now);
          osc.stop(now + 0.22);
        } else {
          osc.type = "triangle";
          osc.frequency.setValueAtTime(380, now);
          gain.gain.setValueAtTime(0.08, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
          osc.start(now);
          osc.stop(now + 0.08);
        }
      } catch (_) {}
    }
  };

//game state
const state = {
    turn: 1,
    firstPlayer: "player",
    current: "player",
    deck: [],
    discard: [],
    field: null,
    selectedIndex: null,
    busy: false,
    over: false,
    player: null,
    cpu: null
  };

  function getOppLabel() {
    return (typeof online !== "undefined" && online.enabled) ? "相手" : "CPU";
  }

  let isSkillConfirm = false;

  function createParticipant(leader) {
    return {
      leader,
      hp: leader.hp,
      maxHp: leader.hp,
      shield: 0,
      mana: 0,
      maxMana: 0,
      hand: [],
      traps: [],
      skillUsedThisTurn: false,
      skillUsesLeft: leader.maxUses ?? Infinity,
      ultimateCooldown: 0,
      awakened: false,
      ruikaRevived: false,
      kurotoMode: false,
      kurotoNextAttackPlus3: false,
      aoyaShieldTriggersThisTurn: 0,
      taigaMilestone12Shown: false,
      taigaMilestone25Shown: false,
      taigaFirstAttackUsedThisTurn: false,
      nextTurnManaBonus: 0,
      nextTurnDrawBonus: 0,
      nextTurnManaHalved: false,
      attackLockedThisTurn: false,
      cardsPlayedThisTurn: 0,
      attacksThisTurn: 0,
      turnAttackBonus: 0,
      nextCardCostMinus: 0,
      doubleNextLowCost: false,
      doubleDamageThisTurn: false,
      firstActionDoubledThisTurn: false,
      lastActionCard: null,
      turnsTaken: 0,
      playedActions: [],
      statuses: {
        yamiki: false,
        amenbo: 0,
        hangover: null
      },
      turnAllCostMinus: 0,
      nextTurnHangover: false,
      nextTurnDamageDealtMinus: 0,
      damageDealtMinusThisTurn: 0,
      nextTurnCostPlus: 0,
      turnCostPlus: 0
    };
  }
  //effective leader info (handles ruika's kuroto mode transformation)
function getEffectiveLeader(actor) {
    const base = actor.leader;
    if (base.id === "ruika" && actor.kurotoMode) {
      return {
        ...base,
        name: "檀黎斗",
        role: "神の恵み / 檀黎斗モード",
        image: base.kurotoImage || "images/ruika_kuroto.png",
        skillType: "heroPower",
        badge: "ヒロパ",
        badgeClass: "badge-hp",
        skillCost: 2,
        skillName: "神の恵み",
        desc: "【毎ターン1回 / 2マナ】HPを2回復＆1枚ドローし、次に使う攻撃カードのダメージを+3する。",
        winVoice:"sounds/kuroto_win.mp3",
        heroPowerVoice:"sounds/kurotowin.m4a"
      };
    }
    return base;
  }
  
  function getTaigaAttackBonus(actor) {
    if (!actor || actor.leader.id !== "taiga") return 0;
    if (state.discard.length >= 25) return 2;
    if (state.discard.length >= 12) return 1;
    return 0;
  }
  
  //trigger taiga milestone cut-ins once per threshold
  async function checkTaigaMilestones() {
    if (state.over) return;
    const discardCount = state.discard.length;
    for (const who of ["player", "cpu"]) {
      const actor = state[who];
      if (!actor || actor.leader.id !== "taiga" || state.over) continue;
  
      if (discardCount >= 12 && !actor.taigaMilestone12Shown) {
        actor.taigaMilestone12Shown = true;
        if (actor.leader.passiveVoice) {
          sound.playVoice(actor.leader.passiveVoice, "passive", actor.leader.passiveVoiceVolume);
        }
        addLog(`${who === "player" ? "あなた" : "CPU"}のたいがが覚醒（捨札12枚）！攻撃ダメージ+1！`, "system");
        await showCutin(
          "PASSIVE UP!",
          "いつか大きな財産になる",
          "捨札12枚到達！攻撃カードのダメージ+1！",
          actor.leader.image
        );
      }
      if (discardCount >= 25 && !actor.taigaMilestone25Shown && !state.over) {
        actor.taigaMilestone25Shown = true;
        const maxVoice = actor.leader.passiveVoiceMax || actor.leader.passiveVoice;
        if (maxVoice) {
          sound.playVoice(maxVoice, "passive", actor.leader.passiveVoiceVolume);
        }
        addLog(`${who === "player" ? "あなた" : "CPU"}のたいがが完全覚醒（捨札25枚）！攻撃+2＆毎ターン+1ドロー＆初回攻撃コスト-1！`, "system");
        await showCutin(
          "MAX AWAKENING!!",
          "いつか大きな財産になる【極】",
          "捨札25枚到達！攻撃+2＆毎ターン+1ドロー＆最初の攻撃カードコスト-1！",
          actor.leader.image,
          "cutin-taiga-max"
        );
      }
    }
  }
  
  //initialization and deck builders
  function initSelectScreen() {
    const titleView = document.getElementById("title-mode-view");
    const typeView = document.getElementById("type-select-view");
    const leaderView = document.getElementById("leader-select-view");
    const lobbyView = document.getElementById("online-lobby-view");
    const typeNavBar = document.getElementById("type-nav-bar");
    const typeLabel = document.getElementById("selected-type-label");
    const subtitle = document.querySelector("#select-screen .subtitle");
  
    const typeNames = {
      passive: "パッシブ",
      heroPower: "ヒロパ",
      ultimate: "必殺技"
    };

    function showTitleMode() {
      if (titleView) titleView.style.display = "flex";
      if (typeView) typeView.style.display = "none";
      if (leaderView) leaderView.style.display = "none";
      if (lobbyView) lobbyView.style.display = "none";
      if (subtitle) subtitle.textContent = "対戦モードを選んで授業開始！";
    }
  
    function showTypeSelect() {
      if (titleView) titleView.style.display = "none";
      if (lobbyView) lobbyView.style.display = "none";
      typeView.style.display = "flex";
      leaderView.style.display = "none";
      if (typeNavBar) {
        const isOnline = typeof online !== "undefined" && online.enabled;
        typeNavBar.style.display = isOnline ? "none" : "flex";
      }
      if (subtitle) subtitle.textContent = "まずはスキルのタイプを選ぼう！";
    }
  
    function showLeadersByType(skillType) {
      typeView.style.display = "none";
      leaderView.style.display = "flex";
      typeLabel.textContent = typeNames[skillType] || "";
      if (subtitle) subtitle.textContent = "使用するリーダーを選んで授業開始！";
  
      const list = document.getElementById("leader-list");
      list.innerHTML = "";
      LEADERS.filter(leader => leader.skillType === skillType).forEach(leader => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "leader-banner-v2";
  
        const avatarHtml = leader.image
          ? `<img src="${leader.image}" alt="${leader.name}" />`
          : (leader.emoji || leader.name.slice(0, 1));
  
        const typeLabelText = leader.skillType === "passive"
          ? "パッシブ"
          : leader.skillType === "heroPower"
            ? "ヒロパ"
            : "必殺技";
  
        const trait = getLeaderTrait(leader);
        const traitHtml = trait
          ? `<div class="leader-trait-strip select-trait-strip is-${trait.kind}">
               <span class="trait-tag">特性</span>
               <span class="trait-text">${trait.text}</span>
             </div>`
          : "";
  
        btn.innerHTML = `
          <div class="leader-banner-wood">
            <div class="leader-banner-plate">
              <div class="leader-banner-avatar">
                <div class="leader-avatar-inner">${avatarHtml}</div>
              </div>
              <div class="leader-banner-info">
                <div class="leader-banner-top">
                  <span class="leader-banner-name">${leader.name}</span>
                  <div class="leader-banner-badges">
                    <span class="pill-badge pill-hp">HP ${leader.hp}</span>
                    <span class="pill-badge pill-type pill-${leader.skillType}">${typeLabelText}</span>
                  </div>
                </div>
                <div class="leader-banner-skill">${leader.skillName}</div>
                <div class="leader-banner-desc">${leader.desc}</div>
                ${traitHtml}
              </div>
            </div>
          </div>
        `;
  
        btn.onclick = () => {
          sound.init();
          sound.stopTitleBgm();
          sound.playSe("button");
          if (typeof online !== "undefined" && online.enabled) {
            online.selectLeader(leader);
            return;
          }
          startGame(leader);
        };
        list.appendChild(btn);
      });
    }
  
    document.querySelectorAll(".type-choice-btn").forEach(btn => {
      btn.onclick = () => {
        sound.playSe("button");
        showLeadersByType(btn.dataset.skillType);
      };
    });
  
    const modeCpuBtn = document.getElementById("mode-cpu-btn");
    if (modeCpuBtn) {
      modeCpuBtn.onclick = () => {
        sound.init();
        sound.startTitleBgm();
        sound.playSe("button");
        showTypeSelect();
      };
    }

    const backToTitleBtn = document.getElementById("back-to-title-btn");
    if (backToTitleBtn) {
      backToTitleBtn.onclick = () => {
        sound.playSe("button");
        showTitleMode();
      };
    }

    document.getElementById("back-to-type-btn").onclick = () => {
      sound.playSe("button");
      showTypeSelect();
    };
  
    //タイトル画面の装飾（リーダー横スクロール帯）
    const initTitleDecor = () => {
      const trackEl = document.getElementById("title-leader-marquee-track");
      if (trackEl && typeof LEADERS !== "undefined" && LEADERS.length > 0) {
        const itemsHtml = LEADERS.map(leader => {
          const art = leader.image
            ? `<img src="${leader.image}" alt="${leader.name}" />`
            : `<span>${leader.emoji || leader.name.slice(0, 1)}</span>`;
          return `
            <div class="title-marquee-item">
              <div class="title-marquee-avatar">${art}</div>
              <div class="title-marquee-name">${leader.name}</div>
            </div>
          `;
        }).join("");
        //シームレスに無限ループさせるため2セット並べる
        trackEl.innerHTML = itemsHtml + itemsHtml;
      }
    };
    initTitleDecor();

    const selectScreen = document.getElementById("select-screen");
    if (selectScreen) {
      selectScreen.addEventListener("pointerdown", () => {
        sound.startTitleBgm();
      }, { once: true });
    }

    showTitleMode();
  }
  
  function buildDeck() {
    const cards = [];
    let uid = 1;
    CARD_TEMPLATES.forEach(tpl => {
      for (let copyIdx = 0; copyIdx < (tpl.count || 1); copyIdx++) {
        cards.push({ ...tpl, uid: uid++ });
      }
    });
    return shuffle(cards);
  }
  
  function shuffle(arr) {
    const copied = [...arr];
    for (let currentIdx = copied.length - 1; currentIdx > 0; currentIdx--) {
      const swapIdx = Math.floor(Math.random() * (currentIdx + 1));
      [copied[currentIdx], copied[swapIdx]] = [copied[swapIdx], copied[currentIdx]];
    }
    return copied;
  }
  
  //track recently drawn cards for lightweight draw animation
const recentPlayerDrawn = new Map();
let cpuJustDrew = false;
let cpuDrawTimer = null;

//get max hand size for actor
function getMaxHand(actor) {
    return actor?.leader?.maxHand ?? GAME_CONFIG.maxHand;
  }

  function drawCards(who, count, silent = false, withLog = true) {
  const actor = state[who];
  let drawn = 0;
  for (let drawStep = 0; drawStep < count; drawStep++) {
    if (state.deck.length === 0) {
      if (state.discard.length === 0) break;
      state.deck = shuffle(state.discard);
      state.discard = [];
      addLog("山札が尽きたため、捨て札をシャッフルしました。", "system");
    }
    const card = state.deck.pop();
    if (actor.hand.length < getMaxHand(actor)) {
      actor.hand.push(card);
      if (who === "player") {
        recentPlayerDrawn.set(card.uid, drawStep);
        setTimeout(() => recentPlayerDrawn.delete(card.uid), 650);
      }
      drawn++;
    } else {
      state.discard.push(card);
      addLog(`${actor.leader.name}の手札が満杯のため「${card.name}」は破棄された。`, who);
    }
  }

  if (drawn > 0 && !state.over) {
    if (!silent) sound.playSe("draw");
    if (!silent && withLog) {
      addLog(`${who === "player" ? "あなた" : "CPU"}はカードを ${drawn} 枚ドロー！（手札: ${actor.hand.length}枚）`, who);
    }
    if (who === "cpu") {
      cpuJustDrew = true;
      clearTimeout(cpuDrawTimer);
      cpuDrawTimer = setTimeout(() => {
        cpuJustDrew = false;
      }, 500);
    }
  }
  return drawn;
}
  
  async function startGame(playerLeader) {
    const cpuCandidates = LEADERS.filter(leader => leader.id !== playerLeader.id);
    const cpuLeader = cpuCandidates[Math.floor(Math.random() * cpuCandidates.length)];
  
    state.player = createParticipant(playerLeader);
    state.cpu = createParticipant(cpuLeader);
    state.deck = buildDeck();
    state.discard = [];
    state.field = null;
    state.turn = 1;
    state.over = false;
    state.selectedIndex = null;
    state.busy = true;
  
    const playerFirst = Math.random() < 0.5;
    state.firstPlayer = playerFirst ? "player" : "cpu";
    state.current = state.firstPlayer;
  
    const playerInitHand = (playerFirst ? 4 : 5) + (playerLeader.initialHandBonus || 0);
    const cpuInitHand = (playerFirst ? 5 : 4) + (cpuLeader.initialHandBonus || 0);
    drawCards("player", playerInitHand, true);
    drawCards("cpu", cpuInitHand, true);
  
    document.getElementById("select-screen").style.display = "none";
    document.getElementById("battle-screen").style.display = "flex";
    fitBattleScreen();
    document.getElementById("log-box").innerHTML = "";
    document.getElementById("action-ticker").innerHTML = "";
    resetPlayedPiles();
  
    renderAvatar(document.getElementById("player-avatar"), playerLeader);
    renderAvatar(document.getElementById("cpu-avatar"), cpuLeader);
    render();
  
    await showStartIntro(playerLeader, cpuLeader, playerFirst);
    state.busy = false;
  
    const firstMsg = `対戦開始！${playerFirst ? "あなたが先攻" : "CPUが先攻"}です。`;
    addLog(firstMsg, "system");
    startTurn(state.current);
  }

  async function startOnlineGame(hostLeaderId, guestLeaderId, firstRole) {
    const isHost = online.isHost();
    const myLeaderId = isHost ? hostLeaderId : guestLeaderId;
    const oppLeaderId = isHost ? guestLeaderId : hostLeaderId;

    const myLeader = LEADERS.find(l => l.id === myLeaderId) || LEADERS[0];
    const oppLeader = LEADERS.find(l => l.id === oppLeaderId) || LEADERS[1];

    state.player = createParticipant(myLeader);
    state.cpu = createParticipant(oppLeader);
    state.deck = buildDeck();
    state.discard = [];
    state.field = null;
    state.turn = 1;
    state.over = false;
    state.selectedIndex = null;
    state.busy = true;

    const myFirst = (firstRole === online.role);
    state.firstPlayer = myFirst ? "player" : "cpu";
    state.current = state.firstPlayer;

    if (isHost) {
      const hostInitHand = (myFirst ? 4 : 5) + (myLeader.initialHandBonus || 0);
      const guestInitHand = (myFirst ? 5 : 4) + (oppLeader.initialHandBonus || 0);
      drawCards("player", hostInitHand, true);
      drawCards("cpu", guestInitHand, true);
    }

    document.getElementById("select-screen").style.display = "none";
    document.getElementById("battle-screen").style.display = "flex";
    fitBattleScreen();
    document.getElementById("log-box").innerHTML = "";
    document.getElementById("action-ticker").innerHTML = "";
    resetPlayedPiles();

    renderAvatar(document.getElementById("player-avatar"), myLeader);
    renderAvatar(document.getElementById("cpu-avatar"), oppLeader);
    render();

    await showStartIntro(myLeader, oppLeader, myFirst);
    addLog(`オンライン対戦開始！${myFirst ? "あなたが先攻" : "相手が先攻"}です。`, "system");

    online.startBattleSync();
    if (isHost) {
      startTurn(state.current);
    }
  }
  
  function getCardCost(who, card) {
    const actor = state[who];
    let cost = card.cost;
    if (state.field?.fieldEffect === "trapCostMinus1" && card.type === "trap") {
      cost = Math.max(0, cost - 1);
    }
    if (state.field?.fieldEffect === "allCostMinus1") {
      cost = Math.max(1, cost - 1);
    }
    if (actor && actor.nextCardCostMinus > 0) {
      cost = Math.max(0, cost - actor.nextCardCostMinus);
    }
    //taiga 25+ discard: first attack card each turn costs -1 (min 1)
    if (
      actor &&
      actor.leader.id === "taiga" &&
      state.current === who &&
      state.discard.length >= 25 &&
      !actor.taigaFirstAttackUsedThisTurn &&
      isAttackCard(card)
    ) {
      cost = Math.max(1, cost - 1);
    }
    //chacha ultimate: reduce all card costs by 1 this turn (min 0, stacks with field)
    if (actor && actor.turnAllCostMinus > 0 && state.current === who) {
        cost = Math.max(1, cost - actor.turnAllCostMinus);
      }
      //Xの大炎上: increase all card costs this turn
    if (actor && actor.turnCostPlus > 0 && state.current === who) {
      cost += actor.turnCostPlus;
    }
    return cost;
  }

  function getAttackBonus(who) {
    const actor = state[who];
    let bonus = actor.turnAttackBonus || 0;
    if (state.field?.fieldEffect === "damagePlus2") {
      bonus += 2;
    }
    return bonus;
  }
  
  function isAttackCard(card) {
    if (card.type !== "action" || !card.effect) return false;
    const eff = card.effect;
    return Boolean(
      eff.damage || eff.multiDamage || eff.randomMultiDamage ||
      eff.randomDamage || eff.pierceDamage || eff.spendAllManaDamage ||
      eff.damagePerCardPlayed
    );
  }
  
  function randInt(minVal, maxVal) {
    return Math.floor(Math.random() * (maxVal - minVal + 1)) + minVal;
  }
  
  function hasAnyStatus(actor) {
    if (!actor || !actor.statuses) return false;
    return Boolean(actor.statuses.yamiki || actor.statuses.amenbo > 0 || actor.statuses.hangover);
  }
  
//status effect visual feedback (center toast + panel glow)
let statusToastTimer = null;
let statusToastUntil = 0;

function showStatusToast(title, sub, themeClass, syncOnline = true) {
  if (syncOnline && typeof online !== "undefined" && online.isHost()) {
    online.pushEvent("statusToast", { title, sub, themeClass });
  }
  let toastEl = document.getElementById("status-effect-toast");
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.id = "status-effect-toast";
    (document.getElementById("app") || document.body).appendChild(toastEl);
  }

  toastEl.className = `status-effect-toast ${themeClass}`;
  toastEl.innerHTML = `
    <div class="status-toast-title">${title}</div>
    <div class="status-toast-sub">${sub}</div>
  `;

  void toastEl.offsetWidth;
  toastEl.classList.add("is-visible");

  const durationMs = 1150;
  statusToastUntil = Date.now() + durationMs;

  clearTimeout(statusToastTimer);
  statusToastTimer = setTimeout(() => {
    toastEl.classList.remove("is-visible");
  }, durationMs);
}

async function waitStatusToast() {
  const remainMs = statusToastUntil - Date.now();
  if (remainMs > 0) {
    await sleep(remainMs + 80);
  }
}

function pulseStatusPanel(targetKey, pulseClass, syncOnline = true) {
  if (syncOnline && typeof online !== "undefined" && online.isHost()) {
    online.pushEvent("pulsePanel", { targetKey, pulseClass });
  }
  const panelEl = document.getElementById(`${targetKey}-panel`);
  if (!panelEl) return;
  panelEl.classList.remove("status-pulse-yamiki", "status-pulse-amenbo", "status-pulse-hangover", "drunk-wobble", "fire-hit-flash", "aoya-barrier-flash");
  void panelEl.offsetWidth;
  panelEl.classList.add(pulseClass);
}

function applyStatus(targetKey, statusType, fromAoyaEmpathy = false) {
    const target = state[targetKey];
    if (!target || state.over) return;
    const targetLabel = targetKey === "player" ? "あなた" : "CPU";
  
    if (statusType === "yamiki") {
      if (target.statuses.yamiki) {
        addLog(`${targetLabel}は既に病み期状態だ。`, "system");
        return;
      }
      target.statuses.yamiki = true;
      sound.playSe("status_debuff");
      if (target.leader.id === "aoya" && target.leader.traitVoice) {
        sound.playVoice(target.leader.traitVoice, "passive", target.leader.passiveVoiceVolume);
      }
      pulseStatusPanel(targetKey, "status-pulse-yamiki");
      spawnPopup(targetKey, "💔 病み期", "status-yamiki");
      const yamikiDmgText = target.leader.id === "aoya" ? "毎ターンHP-3" : "毎ターンHP-1";
      showStatusToast("💔 病み期 付与！", `${targetLabel}：${yamikiDmgText}・盾獲得不可`, "theme-yamiki");
      addLog(`${targetLabel}は「病み期」になった！（${yamikiDmgText}・シールド獲得不可）`, "system");
    } else if (statusType === "amenbo") {
    const isRefresh = target.statuses.amenbo > 0;
    target.statuses.amenbo = 2;
    sound.playSe("status_amenbo");
    pulseStatusPanel(targetKey, "status-pulse-amenbo");
    spawnPopup(targetKey, "🍑 あめんぼ化", "status-amenbo");
    showStatusToast(
      isRefresh ? "🍑 あめんぼ化 延長！" : "🍑 あめんぼ化現象！",
      `${targetLabel}：2ターン 攻撃+2・被ダメ+2`,
      "theme-amenbo"
    );
    addLog(
      isRefresh
        ? `${targetLabel}の「あめんぼ化現象」が2ターンにリセットされた！`
        : `${targetLabel}は「あめんぼ化現象」になった！（2ターン：攻撃+2・被ダメ+2）`,
      "system"
    );
  } else if (statusType === "hangover") {
    const isRefresh = Boolean(target.statuses.hangover);
    target.statuses.hangover = { turnsStarted: 0, failedUids: [] };
    sound.playSe("status_debuff");
    pulseStatusPanel(targetKey, "status-pulse-hangover");
    spawnPopup(targetKey, "🍺 二日酔い", "status-hangover");
    showStatusToast(
      isRefresh ? "🍺 二日酔い 再発！" : "🍺 二日酔い 付与！",
      `${targetLabel}：50%でカード失敗・2ターン目に土下座`,
      "theme-hangover"
    );
    addLog(
      isRefresh
        ? `${targetLabel}の「二日酔い」の経過ターンと失敗記録がリセットされた！`
        : `${targetLabel}は「二日酔い」になった！（50%でカード失敗・2ターン目に土下座）`,
      "system"
    );
  }
  render();
}
  
  function clearStatus(targetKey, statusType, reason = "") {
    const target = state[targetKey];
    if (!target) return;
    const targetLabel = targetKey === "player" ? "あなた" : "CPU";
    const suffix = reason ? `（${reason}）` : "";
  
    if (statusType === "yamiki" && target.statuses.yamiki) {
      target.statuses.yamiki = false;
      addLog(`${targetLabel}の「病み期」が解除された！${suffix}`, "system");
    } else if (statusType === "amenbo" && target.statuses.amenbo > 0) {
      target.statuses.amenbo = 0;
      addLog(`${targetLabel}の「あめんぼ化現象」が解除された！${suffix}`, "system");
    } else if (statusType === "hangover" && target.statuses.hangover) {
      target.statuses.hangover = null;
      addLog(`${targetLabel}の「二日酔い」が解除された！${suffix}`, "system");
    }
  }
  
  function isTansansuiCard(card) {
    return Boolean(card && (card.id === "action_tansansui" || card.effect?.cureHangover || card.effect?.cureHangoverOrHeal));
  }
  
  function isFailedByHangover(actor, card) {
    return Boolean(actor?.statuses?.hangover?.failedUids?.includes(card.uid));
  }
  
  function openStatusDetailModal(statusType, actor) {
    sound.playSe("button");
    if (statusType === "yamiki") {
      openCardPreviewModal({
        name: "病み期",
        cost: "-",
        emoji: "💔",
        images:"images/特級呪物.jpg",
        desc: "【効果】自分のターン開始時、シールドを貫通してHPが1減少する。また、新たにシールドを獲得できない。",
        flavor: "【解除方法】HPを1以上回復する、または状態異常を解除するカード・スキルを使用する。"
      }, "状態異常（永続）");
    } else if (statusType === "amenbo") {
      const remain = actor?.statuses?.amenbo || 0;
      openCardPreviewModal({
        name: "あめんぼ化現象",
        cost: "-",
        emoji: "🍑",
        images:"images/あめんぼの狂乱.jpg",
        desc: `【効果】自分の攻撃カードのダメージ+2、さらに自分が受けるダメージ+2。（残り ${remain} ターン）`,
        flavor: "【解除方法】自分のターン終了時に残りターン-1（2ターン経過で自動解除）、または状態異常を解除するカード・スキルを使用する。"
      }, "状態異常（2ターン）");
    } else if (statusType === "hangover") {
      const started = actor?.statuses?.hangover?.turnsStarted || 0;
      const progress = started >= 1 ? "次の自ターン開始時に強制イベント「大阪駅で土下座」発動" : "付与後2回目の自ターン開始時に強制イベント「大阪駅で土下座」発動";
      openCardPreviewModal({
        name: "二日酔い",
        cost: "-",
        emoji: "🍺",
        images:"images/hajimete.jpg",
        desc: `【効果】カード使用時に50%で失敗する（マナ・カード消費なし／同ターン再使用不可）。${progress}（ターン全スキップ）。`,
        flavor: "【解除方法】「炭酸水」（確定発動）、状態異常を解除するカード・スキル、または「大阪駅で土下座」終了時に解除。"
      }, "状態異常（時間制限）");
    }
  }

  function renderStatusBar(barId, actor) {
    const barEl = document.getElementById(barId);
    if (!barEl || !actor) return;
    barEl.innerHTML = "";

    const items = [];
    if (actor.statuses.yamiki) {
      items.push({ type: "yamiki", cls: "is-yamiki", label: "病み期" });
    }
    if (actor.statuses.amenbo > 0) {
      items.push({ type: "amenbo", cls: "is-amenbo", label: `あめんぼ化(${actor.statuses.amenbo})` });
    }
    if (actor.statuses.hangover) {
      const nextDogeza = actor.statuses.hangover.turnsStarted >= 1 ? "次土下座" : "1/2";
      items.push({ type: "hangover", cls: "is-hangover", label: `二日酔い(${nextDogeza})` });
    }

    if (items.length === 0) {
      barEl.style.display = "none";
      return;
    }

    barEl.style.display = "flex";
    items.forEach(item => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `status-pill ${item.cls}`;
      btn.textContent = item.label;
      btn.onclick = (event) => {
        event.stopPropagation();
        openStatusDetailModal(item.type, actor);
      };
      barEl.appendChild(btn);
    });
  }
  
  //turn progression
  async function startTurn(who) {
    if (state.over) return;
    state.busy = true;
    onTurnStartPlayedPile(who);
    state.current = who;
    state.selectedIndex = null;
    const actor = state[who];
    actor.turnsTaken++;
    actor.cardsPlayedThisTurn = 0;
    actor.attacksThisTurn = 0;
    actor.turnAttackBonus = 0;
    actor.turnAllCostMinus = 0;
    actor.damageDealtMinusThisTurn = actor.nextTurnDamageDealtMinus || 0;
    actor.turnCostPlus = actor.nextTurnCostPlus || 0;
    actor.nextTurnCostPlus = 0;
    if (actor.turnCostPlus > 0) {
      addLog(`Xの大炎上の影響で、このターン${who === "player" ? "あなた" : "CPU"}が使うカードのコスト+${actor.turnCostPlus}！`, "system");
    }
    actor.nextTurnDamageDealtMinus = 0;
    if (actor.damageDealtMinusThisTurn > 0) {
      addLog(`パリブのチキンの効果で、このターン${who === "player" ? "あなた" : "CPU"}が与えるダメージ-${actor.damageDealtMinusThisTurn}！`, "system");
    }
    actor.nextCardCostMinus = 0;
    actor.doubleNextLowCost = false;
    actor.doubleDamageThisTurn = false;
    actor.firstActionDoubledThisTurn = false;
    actor.lastActionCard = null;
    actor.attackLockedThisTurn = false;
    actor.skillUsedThisTurn = false;
    if (actor.ultimateCooldown > 0) {
      actor.ultimateCooldown -= 1;
      if (actor.ultimateCooldown === 0 && actor.leader.skillType === "ultimate") {
        addLog(`${who === "player" ? "あなた" : "CPU"}の必殺技「${actor.leader.skillName}」が再び使用可能になった！`, "system");
      }
    }
    //reset per-turn leader counters for both players on turn change
    state.player.aoyaShieldTriggersThisTurn = 0;
    state.cpu.aoyaShieldTriggersThisTurn = 0;
    actor.taigaFirstAttackUsedThisTurn = false;
    actor.playedActions = [];
  
    const turnMsg = `ターン${state.turn}：${who === "player" ? "あなた" : "CPU"}のターン`;
    addLog(`--- ${turnMsg} ---`, "system");
    setTicker(turnMsg);
    render();
  
    //wait for any previous status toast, then show turn banner sequentially
    await waitStatusToast();
    if (state.over) return;
    await showTurnBanner(who);
    if (state.over) return;
    //1. yamiki fixed hp loss
    if (actor.statuses.yamiki) {
      const yamikiDmg = actor.leader.id === "aoya" ? 3 : 1;
      actor.hp = Math.max(0, actor.hp - yamikiDmg);
      sound.playSe("damage");
      spawnPopup(who, `-${yamikiDmg}`, "damage");
      shakePanel(who);
      addLog(`病み期の影響で${who === "player" ? "あなた" : "CPU"}のHPが${yamikiDmg}減少！（残HP: ${actor.hp}）`, "system");
      if (actor.hp <= 0) {
          const revived = await tryRuikaRevive(who);
          if (!revived) {
            finishGame(who === "cpu" ? "player" : "cpu");
            return;
          }
        }
      }
  
    //2. field turn-start effects
    if (state.field?.fieldEffect === "regen2") {
      healActor(who, 2, false);
      addLog(`フィールド「${state.field.name}」の効果でHP+2！`, who);
    } else if (state.field?.fieldEffect === "turnShield2") {
      addShield(who, 2);
      addLog(`フィールド「${state.field.name}」の効果でシールド+2！`, who);
    }
  
    //3. mana recovery and draw
    const manaCap = GAME_CONFIG.baseMaxMana + (actor.leader.maxManaBonus || 0);
    if (actor.leader.slowStart && actor.turnsTaken === 1) {
      actor.maxMana = 0;
      actor.mana = 0;
      addLog(`${actor.leader.name}はかめなので1ターン目マナ0！`, who);
    } else {
      if (actor.leader.id === "horumon") {
        actor.maxMana = manaCap;
      } else if (actor.turnsTaken === 1) {
        actor.maxMana = Math.min(manaCap, 2);
      } else {
        actor.maxMana = Math.min(manaCap, actor.maxMana + 1);
      }
      let startMana = actor.maxMana + actor.nextTurnManaBonus;
      if (state.field?.fieldEffect === "manaMinus1") {
        startMana = Math.max(1, startMana - 1);
      }
      if (actor.nextTurnManaHalved) {
        startMana = Math.ceil(Math.max(0, startMana) / 2);
        actor.nextTurnManaHalved = false;
        addLog(`留年の危機の影響で${who === "player" ? "あなた" : "CPU"}のマナが半分（切り上げ）になった！`, "system");
      }
      actor.mana = Math.max(0, startMana);
    }
    actor.nextTurnManaBonus = 0;
  
    let drawCount = 1 + actor.nextTurnDrawBonus;
    actor.nextTurnDrawBonus = 0;
    if (state.field?.fieldEffect === "extraDraw1") drawCount += 1;
    if (actor.leader.id === "taiga" && state.discard.length >= 25) {
      drawCount += 1;
    }
    if (actor.leader.id === "aoya" && actor.shield > 0) {
      drawCount += 1;
      addLog(`あおやのパッシブ発動！シールド維持で追加1枚ドロー！`, who);
    }
    const oppForTrait = state[who === "player" ? "cpu" : "player"];
    if (actor.leader.id === "rimuchi" && oppForTrait && actor.hp < oppForTrait.hp) {
      drawCount += 1;
      addLog(`りむちの特性発動！みんなに「よしよし」されて追加1枚ドロー！`, who);
    }

    //low-hand relief draw when starting turn with 1 or fewer cards
    if (actor.hand.length <= 0) {
      drawCount += 1;
      addLog(`手札補充！${who === "player" ? "あなた" : "CPU"}は追加で1枚ドロー！`, "system");
    }

    drawCards(who, drawCount);
  
    //4. hangover turn counter and forced dogeza check
    let forcedDogeza = false;
    if (actor.statuses.hangover) {
      actor.statuses.hangover.failedUids = [];
      actor.statuses.hangover.turnsStarted += 1;
      if (actor.statuses.hangover.turnsStarted >= 2) {
        forcedDogeza = true;
      }
    }

    //renzan ultimate: inflict hangover on the next own turn
    if (actor.nextTurnHangover && !state.over) {
        actor.nextTurnHangover = false;
        applyStatus(who, "hangover");
        await waitStatusToast();
      }
  
    render();
  
    if (forcedDogeza) {
      state.busy = true;
      render();
      sound.playVoice("sounds/大阪駅.m4a", "action", 0.9);
      addLog(
        `${who === "player" ? "あなた" : "CPU"}は大阪駅で土下座！このターンの行動をすべてスキップする。`,
        "system"
      );
      await showCutin(
        "強制イベント",
        "大阪駅で土下座",
        "大阪駅で土下座。誠意を見せた結果、なんとか許された。",
        ""
      );
      if (!state.over) {
        endTurn();
      }
      return;
    }
    //horumon passive: skip every 3rd turn (3, 6, 9...) after drawing
    //horumon passive: skip every 3rd turn (3, 6, 9...) after drawing
    if (actor.leader.id === "horumon" && actor.turnsTaken % 3 === 0) {
      state.busy = true;
      const horumonAvatar = document.getElementById(`${who}-avatar`);
      if (horumonAvatar) {
        horumonAvatar.classList.remove("horumon-oten");
        void horumonAvatar.offsetWidth;
        horumonAvatar.classList.add("horumon-oten");
      }
      drawCards(who, 2);
      render();
      if (actor.leader.passiveVoice) {
        sound.playVoice(actor.leader.passiveVoice, "passive", actor.leader.passiveVoiceVolume);
      }
      addLog(
        `${who === "player" ? "あなた" : "CPU"}のホルモンは「飽き性で横転」！${actor.turnsTaken}ターン目は行動不能（代わりに2枚ドロー）。`,
        "system"
      );
      await showCutin(
        "PASSIVE",
        "飽き性で横転",
        `${actor.turnsTaken}ターン目は飽きて横転！行動不能の代わりに2枚ドロー！`,
        actor.leader.image,
        "cutin-horumon-oten"
      );
      if (!state.over) {
        endTurn();
      }
      return;
    }
  
      if (who === "cpu") {
        state.busy = true;
        if (typeof online !== "undefined" && online.isHost()) {
          online.syncState();
        } else {
          setTimeout(runCpuTurn, 1100);
        }
      } else {
        state.busy = false;
        render();
        if (typeof online !== "undefined" && online.isHost()) {
          online.syncState();
        }
      }
  }
  
  function endTurn() {
    if (state.over) return;
    const actor = state[state.current];
    actor.turnAllCostMinus = 0;
    actor.turnAttackBonus = 0;
    actor.damageDealtMinusThisTurn = 0;
    actor.turnCostPlus = 0;
  
    //decrement status durations at end of active player's turn
    if (actor.statuses.amenbo > 0) {
      actor.statuses.amenbo -= 1;
      if (actor.statuses.amenbo <= 0) {
        clearStatus(state.current, "amenbo", "2ターン経過");
      }
    }
    if (actor.statuses.hangover && actor.statuses.hangover.turnsStarted >= 2) {
      clearStatus(state.current, "hangover", "大阪駅で土下座");
    }
  
    if (state.current !== state.firstPlayer) state.turn++;
    const next = state.current === "player" ? "cpu" : "player";
    startTurn(next);
  }
  
  //trap trigger handler
  //trap trigger handler
  //trap trigger handler
  async function checkOppTraps(oppKey, triggerType, context = {}) {
    const opp = state[oppKey];
    const actorKey = oppKey === "player" ? "cpu" : "player";
    const actor = state[actorKey];

    const idx = opp.traps.findIndex(trapItem => {
      if (trapItem.trigger === triggerType) return true;
      if (trapItem.trigger === "onHealOrStatus" && (triggerType === "onHeal" || triggerType === "onStatusInflict")) return true;
      return false;
    });
    if (idx === -1) return { cancelled: false, halved: false };

    const trap = opp.traps.splice(idx, 1)[0];
    state.discard.push(trap);
    sound.playSe("trap");
    if (trap.voice) sound.playVoice(trap.voice, "trap", trap.voiceVolume);
    render();

    //prepare cut-in subtitle before showing cut-in
    const mirrorDraw = context.drawAmount || 1;
    const mirrorHeal = Math.max(3, context.healAmount || 0);
    const halfDmgHeal = Math.ceil((context.damageAmount || 0) / 2);
    const subMsgMap = {
      trap_naniwo: `相手のドローに反応！同じ${mirrorDraw}枚引き、相手の次マナ-1！`,
      trap_keiken: "次のターンのマナ+2＆1枚ドロー！",
      trap_hontoni: `共感してHPを${mirrorHeal}回復＆1枚ドロー！`,
      trap_akachan: `シールド+4＆受けたダメージの半分（${halfDmgHeal}）回復！`,
      trap_yumechi: "次のターンマナ+2＆シールド+3！",
      trap_suzuro: "2回目の攻撃を無効化！2枚ドロー＆相手に2ダメージ！",
      trap_naninani: "1枚ドロー＆相手に2ダメージ＆相手の手札を1枚破棄！",
      trap_kaisan: "フィールドを即破壊＆2ダメージ！",
      trap_doshitan: "状態異常を全解除＆1枚ドロー＆次ターンマナ+1！",
      trap_hiroshima: "広島焼き呼びに激怒！反撃5ダメージ＆あめんぼ化！",
      trap_yousei: "ダメージ半減＆HP+3！",
      trap_shogai: "攻撃を無効化し、反撃3ダメージ！",
      trap_babubabu: "シールドを破壊＆3ダメージ！",
      trap_btype: "ブチギレてお互い4ダメージ＆相手の残りマナを0に！",
      trap_ryunen: "相手の次ターンマナを半分＆相手の手札を1枚破棄！",
      trap_flying: "スローモーション回避！攻撃無効＆1ドロー！",
      trap_yamemashou: "ダメージ半減＆相手に「病み期」を付与！"
    };
    const subMsg = subMsgMap[trap.id] || trap.short;

    //wait for trap cut-in to finish before applying effects
    await showCutin("TRAP ACTIVATED!", trap.name, subMsg, trap.image);
    if (state.over) return { cancelled: true, halved: false };

    addLog(`トラップ「${trap.name}」発動！${subMsg}`, "trap");
    setTicker(`🪤 ${trap.name} 発動！`);

    let result = { cancelled: false, halved: false };
    const pendingStatuses = [];

    const discardRandomOppCard = () => {
      if (actor.hand.length <= 0) return;
      const randIdx = Math.floor(Math.random() * actor.hand.length);
      const removed = actor.hand.splice(randIdx, 1)[0];
      if (removed) {
        state.discard.push(removed);
        addLog(`トラップの効果で相手の手札「${removed.name}」を破棄させた！`, oppKey);
      }
    };

    switch (trap.id) {
      case "trap_naniwo":
        drawCards(oppKey, mirrorDraw);
        actor.nextTurnManaBonus -= 1;
        break;
      case "trap_keiken":
        opp.nextTurnManaBonus += 2;
        drawCards(oppKey, 1);
        break;
      case "trap_hontoni":
        healActor(oppKey, mirrorHeal, false);
        drawCards(oppKey, 1);
        break;
      case "trap_akachan":
        addShield(oppKey, 4);
        if (halfDmgHeal > 0) healActor(oppKey, halfDmgHeal, false);
        break;
      case "trap_yumechi":
        opp.nextTurnManaBonus += 2;
        addShield(oppKey, 3);
        break;
      case "trap_suzuro":
        result.cancelled = true;
        drawCards(oppKey, 2);
        await dealDamage(actorKey, 2, false);
        break;
      case "trap_naninani":
        drawCards(oppKey, 1);
        await dealDamage(actorKey, 2, false);
        if (!state.over) discardRandomOppCard();
        break;
      case "trap_kaisan":
        if (state.field) {
          state.discard.push(state.field);
          state.field = null;
        }
        await dealDamage(actorKey, 2, false);
        break;
      case "trap_doshitan":
        clearStatus(oppKey, "yamiki", trap.name);
        clearStatus(oppKey, "amenbo", trap.name);
        clearStatus(oppKey, "hangover", trap.name);
        drawCards(oppKey, 1);
        opp.nextTurnManaBonus += 1;
        break;
      case "trap_hiroshima":
        await dealDamage(actorKey, 5, false);
        if (!state.over) {
          pendingStatuses.push({ targetKey: actorKey, statusType: "amenbo" });
        }
        break;
      case "trap_yousei":
        result.halved = true;
        healActor(oppKey, 3, false);
        break;
      case "trap_shogai":
        result.cancelled = true;
        await dealDamage(actorKey, 3, false);
        break;
      case "trap_babubabu":
        actor.shield = 0;
        await dealDamage(actorKey, 3, false);
        break;
        case "trap_btype":
          await dealDamage(actorKey, 4, false, false);
          if (!state.over) await dealDamage(oppKey, 4, false, false);
          if (!state.over) actor.mana = 0;
          if (!state.over) await checkOppTraps(actorKey, "onDamaged", { damageAmount: 4 });
          if (!state.over) await checkOppTraps(oppKey, "onDamaged", { damageAmount: 4 });
          break;
      case "trap_ryunen":
        actor.nextTurnManaHalved = true;
        discardRandomOppCard();
        break;
      case "trap_flying":
        result.cancelled = true;
        drawCards(oppKey, 1);
        break;
      case "trap_yamemashou":
        result.halved = true;
        pendingStatuses.push({ targetKey: actorKey, statusType: "yamiki" });
        break;
    }

    render();

    for (const item of pendingStatuses) {
      if (state.over) break;
      applyStatus(item.targetKey, item.statusType);
      await waitStatusToast();
    }

    return result;
  }
  //choose opponent cards to discard modal
  function openHandDiscardModal(oppHand, selectCount) {
    return new Promise(resolve => {
      const pickLimit = Math.min(selectCount, oppHand.length);
      if (pickLimit <= 0) {
        resolve([]);
        return;
      }
  
      let modal = document.getElementById("discard-pick-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "discard-pick-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet">
            <div class="discard-pick-header">
              <span id="discard-pick-title">相手の手札を選択</span>
            </div>
            <div id="discard-pick-grid" class="discard-pick-grid"></div>
            <button type="button" id="discard-pick-confirm" class="discard-pick-confirm" disabled>破棄する</button>
          </div>
        `;
        (document.getElementById("app") || document.body).appendChild(modal);
      }

      //choose 1 opponent trap to destroy (face-down)
function openTrapDestroyModal(oppTraps) {
    return new Promise(resolve => {
      if (oppTraps.length === 0) {
        resolve(-1);
        return;
      }
      if (oppTraps.length === 1) {
        resolve(0);
        return;
      }
  
      let modal = document.getElementById("discard-pick-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "discard-pick-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet">
            <div class="discard-pick-header">
              <span id="discard-pick-title">選択</span>
            </div>
            <div id="discard-pick-grid" class="discard-pick-grid"></div>
            <button type="button" id="discard-pick-confirm" class="discard-pick-confirm" disabled>決定</button>
          </div>
        `;
        (document.getElementById("app") || document.body).appendChild(modal);
      }
  
      const titleEl = document.getElementById("discard-pick-title");
      const gridEl = document.getElementById("discard-pick-grid");
      const confirmBtn = document.getElementById("discard-pick-confirm");
      let chosenIdx = -1;
  
      function updateUi() {
        titleEl.textContent = "破壊する相手のトラップを1枚選択";
        confirmBtn.disabled = chosenIdx === -1;
        confirmBtn.textContent = chosenIdx === -1 ? "トラップを選択してください" : "選択したトラップを破壊する";
      }
  
      gridEl.innerHTML = "";
      oppTraps.forEach((_, trapIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "discard-pick-card";
        btn.innerHTML = `
          <div class="discard-pick-top">
            <span class="discard-pick-cost">?</span>
            <span class="discard-pick-type">トラップ</span>
          </div>
          <div class="discard-pick-art">🪤</div>
          <div class="discard-pick-name">伏せトラップ ${trapIdx + 1}</div>
          <div class="discard-pick-short">タップして破壊対象に選択</div>
        `;
  
        btn.onclick = () => {
          chosenIdx = trapIdx;
          gridEl.querySelectorAll(".discard-pick-card").forEach((cardBtn, btnIdx) => {
            cardBtn.classList.toggle("is-selected", btnIdx === chosenIdx);
          });
          updateUi();
        };
        gridEl.appendChild(btn);
      });
  
      confirmBtn.onclick = () => {
        if (chosenIdx === -1) return;
        modal.style.display = "none";
        resolve(chosenIdx);
      };
  
      updateUi();
      modal.style.display = "flex";
    });
  }
  
  //choose up to maxCount cards from own hand to discard (0 is allowed)
  //choose up to maxCount cards from own hand to discard (0 is allowed)
function openSelfDiscardModal(ownHand, maxCount) {
    return new Promise(resolve => {
      const pickLimit = Math.min(maxCount, ownHand.length);
      if (pickLimit <= 0) {
        resolve([]);
        return;
      }
  
      let modal = document.getElementById("discard-pick-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "discard-pick-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet">
            <div class="discard-pick-header">
              <span id="discard-pick-title">選択</span>
            </div>
            <div id="discard-pick-grid" class="discard-pick-grid"></div>
            <button type="button" id="discard-pick-confirm" class="discard-pick-confirm">決定</button>
          </div>
        `;
        document.body.appendChild(modal);
      } else if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
      }
  
      //enforce overlay layout even if css rules are missing or overridden
      modal.style.position = "fixed";
      modal.style.inset = "0";
      modal.style.zIndex = "9999";
      modal.style.alignItems = "center";
      modal.style.justifyContent = "center";
      modal.style.background = "rgba(8, 12, 10, 0.82)";
  
      const titleEl = document.getElementById("discard-pick-title");
      const gridEl = document.getElementById("discard-pick-grid");
      const confirmBtn = document.getElementById("discard-pick-confirm");
      const selectedIndices = new Set();
  
      function updateUi() {
        titleEl.textContent = `捨てる手札を最大${pickLimit}枚選択（${selectedIndices.size}/${pickLimit}）`;
        confirmBtn.disabled = false;
        confirmBtn.textContent = selectedIndices.size === 0
          ? "捨てずに完了する"
          : `${selectedIndices.size}枚捨てて${selectedIndices.size}枚引く`;
      }
  
      gridEl.innerHTML = "";
      const typeMap = { action: "アクション", trap: "トラップ", field: "フィールド" };
  
      ownHand.forEach((cardItem, handIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "discard-pick-card";
        const artHtml = cardItem.image
          ? `<img src="${cardItem.image}" alt="${cardItem.name}" />`
          : (cardItem.emoji || "🃏");
  
        btn.innerHTML = `
          <div class="discard-pick-top">
            <span class="discard-pick-cost">${cardItem.cost}</span>
            <span class="discard-pick-type">${typeMap[cardItem.type] || ""}</span>
          </div>
          <div class="discard-pick-art">${artHtml}</div>
          <div class="discard-pick-name">${cardItem.name}</div>
          <div class="discard-pick-short">${cardItem.short || ""}</div>
        `;
  
        btn.onclick = () => {
          if (selectedIndices.has(handIdx)) {
            selectedIndices.delete(handIdx);
            btn.classList.remove("is-selected");
          } else if (selectedIndices.size < pickLimit) {
            selectedIndices.add(handIdx);
            btn.classList.add("is-selected");
          }
          updateUi();
        };
        gridEl.appendChild(btn);
      });
  
      confirmBtn.onclick = () => {
        modal.style.display = "none";
        resolve(Array.from(selectedIndices));
      };
  
      updateUi();
      modal.style.display = "flex";
    });
  }
  
      const titleEl = document.getElementById("discard-pick-title");
      const gridEl = document.getElementById("discard-pick-grid");
      const confirmBtn = document.getElementById("discard-pick-confirm");
      const selectedIndices = new Set();
  
      function updateUi() {
        titleEl.textContent = `相手の手札から${pickLimit}枚選んで破棄（${selectedIndices.size}/${pickLimit}）`;
        confirmBtn.disabled = selectedIndices.size !== pickLimit;
        confirmBtn.textContent = selectedIndices.size === pickLimit ? "選択したカードを破棄する" : `あと${pickLimit - selectedIndices.size}枚選択`;
      }
  
      gridEl.innerHTML = "";
      const typeMap = { action: "アクション", trap: "トラップ", field: "フィールド" };
  
      oppHand.forEach((cardItem, handIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "discard-pick-card";
        const artHtml = cardItem.image
          ? `<img src="${cardItem.image}" alt="${cardItem.name}" />`
          : (cardItem.emoji || "🃏");
  
        btn.innerHTML = `
          <div class="discard-pick-top">
            <span class="discard-pick-cost">${cardItem.cost}</span>
            <span class="discard-pick-type">${typeMap[cardItem.type] || ""}</span>
          </div>
          <div class="discard-pick-art">${artHtml}</div>
          <div class="discard-pick-name">${cardItem.name}</div>
          <div class="discard-pick-short">${cardItem.short || ""}</div>
        `;
  
        btn.onclick = () => {
          if (selectedIndices.has(handIdx)) {
            selectedIndices.delete(handIdx);
            btn.classList.remove("is-selected");
          } else if (selectedIndices.size < pickLimit) {
            selectedIndices.add(handIdx);
            btn.classList.add("is-selected");
          }
          updateUi();
        };
        gridEl.appendChild(btn);
      });
  
      confirmBtn.onclick = () => {
        if (selectedIndices.size !== pickLimit) return;
        modal.style.display = "none";
        resolve(Array.from(selectedIndices));
      };
  
      updateUi();
      modal.style.display = "flex";
    });
  }
  
  //action card effect executor (reusable for copy and double triggers)
  async function executeActionEffect(who, card, spentMana) {
    if (state.over || !card) return;
    const actor = state[who];
    const oppKey = who === "player" ? "cpu" : "player";
    const opp = state[oppKey];
    const eff = card.effect || {};
    const atkBonus = getAttackBonus(who);
  
    //copy last action card effect (cost 2 or less)
    if (eff.copyLastAction) {
        const maxCopyCost = eff.copyMaxCost ?? Infinity;
        const canCopy = Boolean(
          actor.lastActionCard &&
          !actor.lastActionCard.effect?.copyLastAction &&
          actor.lastActionCard.cost <= maxCopyCost
        );
        if (canCopy) {
          addLog(`「${card.name}」で「${actor.lastActionCard.name}」の効果を再発動！`, who);
          await executeActionEffect(who, actor.lastActionCard, actor.lastActionCard.cost || 1);
        } else {
          const drawn = drawCards(who, 1);
          addLog("コピー対象（コスト2以下）がないためカードを1枚引いた！", who);
          if (drawn > 0 && !state.over) {
            await checkOppTraps(oppKey, "onActionDraw", { drawAmount: drawn });
            if (!state.over) await checkOppTraps(oppKey, "onDraw");
          }
        }
        return;
      }

      //look at top 5 cards of deck, pick 1 to hand, shuffle rest back
    if (eff.scryDeckTop5Pick1 && !state.over) {
        if (state.deck.length < 5 && state.discard.length > 0) {
          state.deck = shuffle([...state.discard, ...state.deck]);
          state.discard = [];
          addLog("山札が少ないため、捨て札をシャッフルして補充しました。", "system");
        }
        const peekCount = Math.min(5, state.deck.length);
        const candidates = [];
        for (let peekIdx = 0; peekIdx < peekCount; peekIdx++) {
          candidates.push(state.deck.pop());
        }
  
        if (candidates.length === 0) {
          addLog("山札にカードがないためサーチできなかった！", "system");
        } else {
          let chosenIdx = 0;
          if (who === "player") {
            chosenIdx = await openDeckScryModal(candidates);
          } else if (typeof online !== "undefined" && online.isHost()) {
            const res = await online.requestGuestChoice("deckScry", { candidates });
            chosenIdx = typeof res === "number" ? res : 0;
          } else {
            //cpu prefers tansansui if hungover, otherwise highest cost card
            const cureIdx = actor.statuses.hangover
              ? candidates.findIndex(c => isTansansuiCard(c))
              : -1;
            if (cureIdx !== -1) {
              chosenIdx = cureIdx;
            } else {
              let bestCost = -1;
              candidates.forEach((c, idx) => {
                const cCost = getCardCost("cpu", c);
                if (cCost > bestCost) {
                  bestCost = cCost;
                  chosenIdx = idx;
                }
              });
            }
          }
  
          const pickedCard = candidates.splice(chosenIdx, 1)[0];
          state.deck.push(...candidates);
          state.deck = shuffle(state.deck);
  
          if (pickedCard) {
            if (actor.hand.length < getMaxHand(actor)) {
              actor.hand.push(pickedCard);
              sound.playSe("draw");
              if (who === "player") {
                recentPlayerDrawn.set(pickedCard.uid, 0);
                setTimeout(() => recentPlayerDrawn.delete(pickedCard.uid), 650);
                addLog(`山札から「${pickedCard.name}」を手札に加えた！`, who);
              } else {
                cpuJustDrew = true;
                clearTimeout(cpuDrawTimer);
                cpuDrawTimer = setTimeout(() => { cpuJustDrew = false; }, 500);
                addLog("CPUは山札の上から5枚を見て1枚手札に加えた！", who);
              }
              if (!state.over) {
                await checkOppTraps(oppKey, "onActionDraw", { drawAmount: 1 });
                if (!state.over) await checkOppTraps(oppKey, "onDraw");
              }
            } else {
              state.discard.push(pickedCard);
              addLog(`${actor.leader.name}の手札が満杯のため「${pickedCard.name}」は破棄された。`, who);
            }
          }
        }
      }
  
      //copy all own statuses to opponent; if none, draw 1 and deal 2 damage
      if (eff.copySelfStatusesOrDrawDmg && !state.over) {
        const ownStatuses = [];
        if (actor.statuses.yamiki) ownStatuses.push("yamiki");
        if (actor.statuses.amenbo > 0) ownStatuses.push("amenbo");
        if (actor.statuses.hangover) ownStatuses.push("hangover");
  
        if (ownStatuses.length > 0) {
          addLog(`${who === "player" ? "あなた" : "CPU"}は自分の状態異常を相手にコピーした！`, who);
          for (const st of ownStatuses) {
            if (state.over) break;
            applyStatus(oppKey, st);
            await waitStatusToast();
          }
          if (!state.over) {
            await checkOppTraps(oppKey, "onStatusInflict");
          }
        } else {
          const drawn = drawCards(who, 1);
          addLog("自分に状態異常がないため、1枚ドロー＆相手に2ダメージ！", who);
          if (drawn > 0 && !state.over) {
            await checkOppTraps(oppKey, "onActionDraw", { drawAmount: drawn });
            if (!state.over) await checkOppTraps(oppKey, "onDraw");
          }
          if (!state.over) {
            await dealDamage(oppKey, actor.doubleDamageThisTurn ? 4 : 2, false);
          }
        }
      }
  
    //absorb board (field + opponent traps)
    if (eff.absorbBoard) {
      let destroyed = 0;
      if (state.field) {
        state.discard.push(state.field);
        state.field = null;
        destroyed++;
      }
      while (opp.traps.length > 0) {
        state.discard.push(opp.traps.pop());
        destroyed++;
      }
      if (destroyed > 0) {
        addLog(`場と相手トラップ計${destroyed}枚を吸収！`, who);
        let absorbDmg = destroyed * 3;
        if (actor.doubleDamageThisTurn) absorbDmg *= 2;
        await dealDamage(oppKey, absorbDmg, false);
        if (!state.over) {
          const healed = healActor(who, destroyed * 2, true);
          if (healed > 0) await checkOppTraps(oppKey, "onHeal", { healAmount: healed });
        }
      } else {
        addLog("吸収できるフィールドや相手トラップがなかった！", "system");
      }
    }
  
    //wipe all board (field + both players' traps)
    if (eff.wipeAllBoard) {
      let destroyed = 0;
      if (state.field) {
        state.discard.push(state.field);
        state.field = null;
        destroyed++;
      }
      while (opp.traps.length > 0) {
        state.discard.push(opp.traps.pop());
        destroyed++;
      }
      while (actor.traps.length > 0) {
        state.discard.push(actor.traps.pop());
        destroyed++;
      }
      if (destroyed > 0) {
        addLog(`場と全トラップ計${destroyed}枚を一掃！`, who);
        let wipeDmg = destroyed * 2;
        if (actor.doubleDamageThisTurn) wipeDmg *= 2;
        await dealDamage(oppKey, wipeDmg, false);
        if (!state.over) {
          const drawn = drawCards(who, destroyed);
          if (drawn > 0) {
            await checkOppTraps(oppKey, "onActionDraw", { drawAmount: drawn });
            if (!state.over) await checkOppTraps(oppKey, "onDraw");
          }
        }
      } else {
        addLog("破壊できるフィールドやトラップがなかった！", "system");
      }
    }
  
    //destroy 1 opponent trap and draw 1 if destroyed (joudan desuyan)
    if (eff.destroyOppTrapAndDraw && !state.over) {
        if (opp.traps.length > 0) {
          let targetTrapIdx = 0;
          if (who === "player") {
            targetTrapIdx = await openTrapDestroyModal(opp.traps);
          } else if (typeof online !== "undefined" && online.isHost()) {
            const res = await online.requestGuestChoice("trapDestroy", { oppTraps: opp.traps });
            targetTrapIdx = typeof res === "number" ? res : 0;
          } else {
            targetTrapIdx = Math.floor(Math.random() * opp.traps.length);
          }
          if (targetTrapIdx >= 0 && targetTrapIdx < opp.traps.length) {
            const destroyedTrap = opp.traps.splice(targetTrapIdx, 1)[0];
            state.discard.push(destroyedTrap);
            addLog(`相手のトラップ「${destroyedTrap.name}」を破壊した！`, who);
            const drawn = drawCards(who, 1);
            if (drawn > 0 && !state.over) {
              await checkOppTraps(oppKey, "onActionDraw", { drawAmount: drawn });
              if (!state.over) await checkOppTraps(oppKey, "onDraw");
            }
          }
        } else {
          addLog("破壊できる相手のトラップがなかった！", "system");
        }
      }
  
      //discard up to N cards from own hand and draw the same amount (before 1 damage)
    if (eff.selfChooseDiscardAndDraw && !state.over) {
        const maxDiscard = Math.min(eff.selfChooseDiscardAndDraw, actor.hand.length);
        let chosenIndices = [];
        if (maxDiscard > 0) {
          if (who === "player") {
            chosenIndices = await openSelfDiscardModal(actor.hand, maxDiscard);
          } else if (typeof online !== "undefined" && online.isHost()) {
            const res = await online.requestGuestChoice("selfDiscard", { ownHand: actor.hand, maxDiscard });
            chosenIndices = Array.isArray(res) ? res : [];
          } else {
            const ranked = actor.hand
              .map((handCard, handIdx) => ({ handIdx, cost: getCardCost("cpu", handCard) }))
              .sort((firstItem, secondItem) => secondItem.cost - firstItem.cost);
            chosenIndices = ranked.slice(0, maxDiscard).map(item => item.handIdx);
          }
        } else {
          addLog("捨てられる手札がなかった！", "system");
        }
        if (chosenIndices.length > 0) {
          chosenIndices.sort((firstIdx, secondIdx) => secondIdx - firstIdx).forEach(targetIdx => {
            const discardedCard = actor.hand.splice(targetIdx, 1)[0];
            if (discardedCard) {
              state.discard.push(discardedCard);
            }
          });
          addLog(`${who === "player" ? "あなた" : "CPU"}は手札を${chosenIndices.length}枚捨てて${chosenIndices.length}枚引き直した！`, who);
          const drawn = drawCards(who, chosenIndices.length);
          if (drawn > 0 && !state.over) {
            await checkOppTraps(oppKey, "onActionDraw", { drawAmount: drawn });
            if (!state.over) await checkOppTraps(oppKey, "onDraw");
          }
        }
      }

    //destroy field
    if (eff.destroyField && state.field) {
      addLog(`フィールド「${state.field.name}」が破壊された！`, "system");
      state.discard.push(state.field);
      state.field = null;
    }
  
    //break or reduce opponent shield
    if (eff.breakAllShield && opp.shield > 0) {
      opp.shield = 0;
      addLog("相手のシールドをすべて破壊した！", who);
    }
    if (eff.reduceShield && opp.shield > 0) {
      const reduced = Math.min(opp.shield, eff.reduceShield);
      opp.shield -= reduced;
      addLog(`${oppKey === "player" ? "あなた" : "CPU"}のシールドが ${reduced} 減少！（残盾: ${opp.shield}）`, who);
    }
  
    //calculate attack hits
    let totalHits = [];
    let pierce = false;
    if (eff.damagePerCardPlayed) {
      const baseDmg = Math.max(1, actor.cardsPlayedThisTurn) * eff.damagePerCardPlayed;
      totalHits.push(baseDmg + atkBonus);
    } else if (eff.damage) {
      let baseDmg = eff.damage;
      if (eff.statusBonusDamage && hasAnyStatus(opp)) baseDmg = eff.statusBonusDamage;
      if (eff.comebackDamage && actor.hp < opp.hp) baseDmg = eff.comebackDamage;
      if (eff.bullyBonus && actor.hp > opp.hp) baseDmg += eff.bullyBonus;
      if (eff.chanceBonusDamage && Math.random() < eff.chanceBonusDamage.prob) {
        baseDmg += eff.chanceBonusDamage.amount;
        addLog("追加ダメージが発生！", who);
      }
      totalHits.push(baseDmg + atkBonus);
    } else if (eff.multiDamage) {
      let hitCount = eff.multiDamage.hits;
      if (eff.amenboExtraHits && actor.statuses.amenbo > 0) {
        hitCount += eff.amenboExtraHits;
        addLog("あめんぼ化現象でヒット数+2！", who);
      }
      for (let hitIdx = 0; hitIdx < hitCount; hitIdx++) {
        totalHits.push(eff.multiDamage.amount + atkBonus);
      }
    } else if (eff.randomMultiDamage) {
      const hitCount = randInt(eff.randomMultiDamage.minHits, eff.randomMultiDamage.maxHits);
      for (let hitIdx = 0; hitIdx < hitCount; hitIdx++) {
        totalHits.push(eff.randomMultiDamage.amount + atkBonus);
      }
    } else if (eff.randomDamage) {
      totalHits.push(randInt(eff.randomDamage.min, eff.randomDamage.max) + atkBonus);
    } else if (eff.pierceDamage) {
      pierce = true;
      totalHits.push(eff.pierceDamage + atkBonus);
    } else if (eff.spendAllManaDamage) {
      totalHits.push(spentMana * eff.spendAllManaDamage + atkBonus);
    }
  
    //whole-card attack bonuses (not per-hit on multi-hit attacks)
    if (totalHits.length > 0) {
        let wholeCardBonus = 0;
        if (actor.statuses.amenbo > 0) wholeCardBonus += 2;
        if (opp.statuses.amenbo > 0) wholeCardBonus += 2;
  
        const taigaBonus = getTaigaAttackBonus(actor);
        if (taigaBonus > 0) wholeCardBonus += taigaBonus;
  
        if (actor.kurotoMode && actor.kurotoNextAttackPlus3) {
          wholeCardBonus += 3;
          actor.kurotoNextAttackPlus3 = false;
          addLog("檀黎斗モード「神の恵み」の強化（ダメージ+3）が発動！", who);
        }
  
        if (wholeCardBonus > 0) {
          totalHits[0] += wholeCardBonus;
        }
      }
  
    //resolve attack and opponent attack traps
    if (totalHits.length > 0 && !state.over) {
      actor.attacksThisTurn += 1;
      const sumDmg = totalHits.reduce((acc, val) => acc + val, 0);
      let trapRes = { cancelled: false, halved: false };
  
      if (actor.attacksThisTurn === 2 && !state.over) {
        const secondRes = await checkOppTraps(oppKey, "onSecondAttack");
        trapRes.cancelled = trapRes.cancelled || secondRes.cancelled;
        trapRes.halved = trapRes.halved || secondRes.halved;
      }
      if (!trapRes.cancelled && sumDmg >= 5 && !state.over) {
        const heavyRes = await checkOppTraps(oppKey, "onHeavyAttack");
        trapRes.cancelled = trapRes.cancelled || heavyRes.cancelled;
        trapRes.halved = trapRes.halved || heavyRes.halved;
      }
      if (!trapRes.cancelled && !state.over) {
        const atkRes = await checkOppTraps(oppKey, "onAttack");
        trapRes.cancelled = trapRes.cancelled || atkRes.cancelled;
        trapRes.halved = trapRes.halved || atkRes.halved;
      }
  
      if (!trapRes.cancelled && !state.over) {
        const isMultiHit = totalHits.length > 1;
        for (let hitIdx = 0; hitIdx < totalHits.length; hitIdx++) {
          if (state.over) break;
          const hitDmg = totalHits[hitIdx];
          let finalDmg = trapRes.halved ? Math.ceil(hitDmg / 2) : hitDmg;
          if (actor.doubleDamageThisTurn) finalDmg *= 2;
          if (isMultiHit) {
            pulseStatusPanel(oppKey, "fire-hit-flash");
            spawnPopup(oppKey, `🔥 ${hitIdx + 1} HIT!`, "fire-hit");
          }
          await dealDamage(oppKey, finalDmg, pierce);
          if (isMultiHit && typeof online !== "undefined" && online.isHost()) {
            online.syncState();
          }
          if (isMultiHit && hitIdx < totalHits.length - 1 && !state.over) {
            await sleep(180);
          }
        }
      }
    }
  
    //chance to heal opponent
    if (eff.chanceOppHeal && !state.over && Math.random() < eff.chanceOppHeal.prob) {
      healActor(oppKey, eff.chanceOppHeal.amount, false);
      addLog("副作用で相手のHPが回復してしまった！", "system");
    }
  
    //self damage
    if (eff.selfDamage && !state.over) {
      await dealDamage(who, eff.selfDamage, false);
    }
  
    //cure all statuses
    if (eff.cureAllStatus && !state.over) {
      clearStatus(who, "yamiki", card.name);
      clearStatus(who, "amenbo", card.name);
      clearStatus(who, "hangover", card.name);
    }
  
    //cure one status with bonus draw
    if (eff.cureOneStatusBonusDraw && !state.over) {
      let cured = false;
      if (actor.statuses.hangover) {
        clearStatus(who, "hangover", card.name);
        cured = true;
      } else if (actor.statuses.yamiki) {
        clearStatus(who, "yamiki", card.name);
        cured = true;
      } else if (actor.statuses.amenbo > 0) {
        clearStatus(who, "amenbo", card.name);
        cured = true;
      }
      if (cured) {
        const bonusDrawn = drawCards(who, 1);
        addLog("状態異常を解除したため追加で1枚ドロー！", who);
        if (bonusDrawn > 0 && !state.over) {
          await checkOppTraps(oppKey, "onActionDraw", { drawAmount: bonusDrawn });
          if (!state.over) await checkOppTraps(oppKey, "onDraw");
        }
      }
    }
  
    //tansansui: cure hangover or heal 4
    if (eff.cureHangoverOrHeal && !state.over) {
      if (actor.statuses.hangover) {
        clearStatus(who, "hangover", "炭酸水");
      } else {
        const healed = healActor(who, eff.cureHangoverOrHeal, true);
        if (healed > 0) {
          await checkOppTraps(oppKey, "onHeal", { healAmount: healed });
        }
      }
    }
  
    //heal
    if (eff.heal && !state.over) {
      const healed = healActor(who, eff.heal, true);
      if (healed > 0) {
        await checkOppTraps(oppKey, "onHeal", { healAmount: healed });
      }
    }
    if (eff.oppHeal && !state.over) {
      healActor(oppKey, eff.oppHeal, false);
    }
  
    //combo mana bonus (mazuwa arigatou)
    if (eff.comboManaBonus && !state.over) {
      if (actor.cardsPlayedThisTurn - 1 >= eff.comboManaBonus.minPlayedBefore) {
        actor.mana += eff.comboManaBonus.amount;
        addLog(`コンボ達成！マナが+${eff.comboManaBonus.amount}された！`, who);
      }
    }
  
    //shield
    if (eff.shield && !state.over) {
      addShield(who, eff.shield);
      await checkOppTraps(oppKey, "onShield");
    }
  
    //draw
    if (eff.draw && !state.over) {
      const drawn = drawCards(who, eff.draw);
      if (drawn > 0) {
        await checkOppTraps(oppKey, "onActionDraw", { drawAmount: drawn });
        if (!state.over) await checkOppTraps(oppKey, "onDraw");
      }
    }
    if (eff.drawPerCardPlayedMax && !state.over) {
      const drawTarget = Math.min(eff.drawPerCardPlayedMax, Math.max(1, actor.cardsPlayedThisTurn));
      const drawn = drawCards(who, drawTarget);
      if (drawn > 0) {
        await checkOppTraps(oppKey, "onActionDraw", { drawAmount: drawn });
        if (!state.over) await checkOppTraps(oppKey, "onDraw");
      }
    }
    if (eff.oppDraw && !state.over) {
      drawCards(oppKey, eff.oppDraw);
    }
  
    //choose opponent hand cards to discard
    if (eff.chooseOppDiscard && opp.hand.length > 0 && !state.over) {
      const pickCount = Math.min(eff.chooseOppDiscard, opp.hand.length);
      let chosenIndices = [];
      if (who === "player") {
        chosenIndices = await openHandDiscardModal(opp.hand, pickCount);
      } else if (typeof online !== "undefined" && online.isHost()) {
        const res = await online.requestGuestChoice("handDiscard", { oppHand: opp.hand, pickCount });
        chosenIndices = Array.isArray(res) ? res : [];
      } else {
        const pool = opp.hand.map((_, idx) => idx);
        for (let pickStep = 0; pickStep < pickCount && pool.length > 0; pickStep++) {
          const randPos = Math.floor(Math.random() * pool.length);
          chosenIndices.push(pool.splice(randPos, 1)[0]);
        }
      }
      chosenIndices.sort((firstIdx, secondIdx) => secondIdx - firstIdx).forEach(targetIdx => {
        const removed = opp.hand.splice(targetIdx, 1)[0];
        if (removed) {
          state.discard.push(removed);
          addLog(`相手の手札「${removed.name}」を選んで破棄させた！`, who);
        }
      });
    }
  
    //random opponent discard
    if (eff.oppDiscard && opp.hand.length > 0 && !state.over) {
      for (let step = 0; step < eff.oppDiscard && opp.hand.length > 0; step++) {
        const randIdx = Math.floor(Math.random() * opp.hand.length);
        const removed = opp.hand.splice(randIdx, 1)[0];
        state.discard.push(removed);
        addLog(`相手の手札「${removed.name}」を破棄させた！`, who);
      }
    }
  
    //recover cards from discard without picking self
    if (eff.recoverDiscard && state.discard.length > 0 && !state.over) {
      let recoveredCount = 0;
      for (let step = 0; step < eff.recoverDiscard; step++) {
        if (actor.hand.length >= getMaxHand(actor)) break;
        const candidateIndices = [];
        state.discard.forEach((discardedCard, discardIdx) => {
          if (discardedCard.uid !== card.uid) {
            candidateIndices.push(discardIdx);
          }
        });
        if (candidateIndices.length === 0) break;
        const pickPos = Math.floor(Math.random() * candidateIndices.length);
        const targetIdx = candidateIndices[pickPos];
        const recoveredCard = state.discard.splice(targetIdx, 1)[0];
        actor.hand.push(recoveredCard);
        recoveredCount++;
      }
      if (recoveredCount > 0) {
        addLog(`捨て札からカードを${recoveredCount}枚回収した！`, who);
      }
    }
  
    //shuffle both hands back to deck and redraw same count (obk48)
    if (eff.shuffleHandToDeckBoth && !state.over) {
      const playerLen = state.player.hand.length;
      const cpuLen = state.cpu.hand.length;
      state.deck.push(...state.player.hand, ...state.cpu.hand);
      state.player.hand = [];
      state.cpu.hand = [];
      state.deck = shuffle(state.deck);
      drawCards("player", playerLen);
      drawCards("cpu", cpuLen);
      addLog("お互いの手札を山札に戻してシャッフルし、同じ枚数引き直した！", "system");
    }
  
    //swap random hand card
    if (eff.swapRandomHand && actor.hand.length > 0 && opp.hand.length > 0 && !state.over) {
      const actorIdx = Math.floor(Math.random() * actor.hand.length);
      const oppIdx = Math.floor(Math.random() * opp.hand.length);
      const tmpCard = actor.hand[actorIdx];
      actor.hand[actorIdx] = opp.hand[oppIdx];
      opp.hand[oppIdx] = tmpCard;
      addLog("お互いの手札を1枚ランダムに交換した！", "system");
    }
  
    //turn buffs and next turn bonuses
    if (eff.turnAttackBonus) {
      actor.turnAttackBonus += eff.turnAttackBonus;
      addLog(`このターン、攻撃カードのダメージ+${eff.turnAttackBonus}！`, who);
    }
    if (eff.nextCardCostMinus) {
      actor.nextCardCostMinus += eff.nextCardCostMinus;
      addLog(`このターン次に使うカードのコスト-${eff.nextCardCostMinus}！`, who);
    }
    if (eff.doubleNextLowCost) {
      actor.doubleNextLowCost = true;
      addLog("このターン次に使うコスト2以下のアクションカードが2回発動する！", who);
    }
    if (eff.doubleDamageThisTurn) {
      actor.doubleDamageThisTurn = true;
      addLog("このターン、相手が受けるダメージが2倍になる！", who);
    }
    if (eff.nextTurnMana) actor.nextTurnManaBonus += eff.nextTurnMana;
    if (eff.nextTurnDraw) actor.nextTurnDrawBonus += eff.nextTurnDraw;
    if (eff.lockAttackThisTurn) actor.attackLockedThisTurn = true;

    //Xの大炎上: increase opponent's card costs next turn
    if (eff.oppNextTurnCostPlus && !state.over) {
      opp.nextTurnCostPlus += eff.oppNextTurnCostPlus;
      addLog(`次の相手ターン中、相手が使うすべてのカードのコスト+${eff.oppNextTurnCostPlus}！`, who);
    }

    //カピバラ: increase max HP and heal
    if (eff.maxHpUpAndHeal && !state.over) {
      actor.maxHp += eff.maxHpUpAndHeal;
      addLog(`${who === "player" ? "あなた" : "CPU"}の最大HPが+${eff.maxHpUpAndHeal}された！（最大HP: ${actor.maxHp}）`, who);
      const healed = healActor(who, eff.maxHpUpAndHeal, true);
      if (healed > 0) {
        await checkOppTraps(oppKey, "onHeal", { healAmount: healed });
      }
    }

    //OBK48結成: shuffle own hand to deck and redraw same count
    if (eff.shuffleOwnHandToDeck && !state.over) {
      const ownLen = actor.hand.length;
      if (ownLen > 0) {
        state.deck.push(...actor.hand);
        actor.hand = [];
        state.deck = shuffle(state.deck);
        const drawn = drawCards(who, ownLen);
        addLog(`${who === "player" ? "あなた" : "CPU"}は手札${ownLen}枚を山札に戻して引き直した！`, who);
        if (drawn > 0 && !state.over) {
          await checkOppTraps(oppKey, "onActionDraw", { drawAmount: drawn });
          if (!state.over) await checkOppTraps(oppKey, "onDraw");
        }
      } else {
        addLog("戻せる手札がなかった！", "system");
      }
    }

    //特級呪物: inflict yamiki, or deal pierce damage if already yamiki
    if (eff.yamikiOrPierceDamage && !state.over) {
      if (opp.statuses.yamiki) {
        let dmg = eff.yamikiOrPierceDamage;
        if (actor.doubleDamageThisTurn) dmg *= 2;
        addLog(`相手はすでに病み期！特級呪物が炸裂しシールド無視の${dmg}ダメージ！`, who);
        await dealDamage(oppKey, dmg, true);
      } else {
        applyStatus(oppKey, "yamiki");
        await waitStatusToast();
        if (!state.over) {
          await checkOppTraps(oppKey, "onStatusInflict");
        }
      }
    }

    //りむちの寝返り: choose 1 card from opponent hand and steal it
    if (eff.stealOppHandCard && !state.over) {
      if (opp.hand.length === 0) {
        addLog("相手の手札が0枚のため奪えなかった！", "system");
      } else {
        let targetIdx = 0;
        if (who === "player") {
          targetIdx = await openStealHandModal(opp.hand);
        } else if (typeof online !== "undefined" && online.isHost()) {
          const res = await online.requestGuestChoice("stealHand", { oppHand: opp.hand });
          targetIdx = typeof res === "number" ? res : 0;
        } else {
          //cpu steals highest cost card
          let bestCost = -1;
          opp.hand.forEach((c, idx) => {
            if (c.cost > bestCost) {
              bestCost = c.cost;
              targetIdx = idx;
            }
          });
        }
        if (targetIdx >= 0 && targetIdx < opp.hand.length) {
          const stolen = opp.hand.splice(targetIdx, 1)[0];
          if (actor.hand.length < getMaxHand(actor)) {
            actor.hand.push(stolen);
            sound.playSe("draw");
            if (who === "player") {
              recentPlayerDrawn.set(stolen.uid, 0);
              setTimeout(() => recentPlayerDrawn.delete(stolen.uid), 650);
            }
            addLog(`${who === "player" ? "あなた" : "CPU"}は相手の手札から「${stolen.name}」を奪った！`, who);
          } else {
            state.discard.push(stolen);
            addLog(`手札が満杯のため、奪った「${stolen.name}」は破棄された！`, who);
          }
        }
      }
    }

    //もうあの人1人でよくないですか？: discard any number of cost>=3 cards, deal 4 dmg each
    if (eff.discardHighCostForDamage && !state.over) {
      const { minCost, dmgPerCard } = eff.discardHighCostForDamage;
      const eligible = actor.hand
        .map((c, idx) => ({ card: c, idx }))
        .filter(item => item.card.cost >= minCost);

      if (eligible.length === 0) {
        addLog(`手札にコスト${minCost}以上のカードがなかった！`, "system");
      } else {
        let chosenIndices = [];
        if (who === "player") {
          chosenIndices = await openHighCostDiscardModal(actor.hand, minCost, dmgPerCard);
        } else if (typeof online !== "undefined" && online.isHost()) {
          const res = await online.requestGuestChoice("highCostDiscard", { ownHand: actor.hand, minCost, dmgPerCard });
          chosenIndices = Array.isArray(res) ? res : [];
        } else {
          //cpu discards up to 3 eligible cards
          chosenIndices = eligible.slice(0, 3).map(item => item.idx);
        }

        if (chosenIndices.length > 0) {
          chosenIndices.sort((a, b) => b - a).forEach(idx => {
            const removed = actor.hand.splice(idx, 1)[0];
            if (removed) state.discard.push(removed);
          });
          let totalDmg = chosenIndices.length * dmgPerCard;
          if (actor.doubleDamageThisTurn) totalDmg *= 2;
          addLog(`コスト${minCost}以上のカードを${chosenIndices.length}枚捨てて、相手に${totalDmg}ダメージ！`, who);
          await dealDamage(oppKey, totalDmg, false);
        } else {
          addLog("カードを捨てなかったためダメージは発生しなかった。", "system");
        }
      }
    }

    //paribu chicken: reduce opponent's damage dealt on their next turn
    if (eff.oppNextTurnDamageMinus && !state.over) {
        opp.nextTurnDamageDealtMinus += eff.oppNextTurnDamageMinus;
        addLog(`次の相手ターン中、相手が与えるダメージがすべて-${eff.oppNextTurnDamageMinus}される！`, who);
      }
  
      //amenbo frenzy: choose self or opponent to inflict amenbo status
      if (eff.chooseAmenboTarget && !state.over) {
        let targetKey = oppKey;
        if (who === "player") {
          targetKey = await openAmenboTargetModal();
        } else if (typeof online !== "undefined" && online.isHost()) {
          const res = await online.requestGuestChoice("amenboTarget");
          targetKey = (res === "player" || res === "cpu") ? res : oppKey;
        } else {
          const hasAtkInHand = actor.hand.some(c => isAttackCard(c));
          targetKey = (hasAtkInHand && actor.hp >= 12) ? "cpu" : "player";
        }
        if (!state.over) {
          applyStatus(targetKey, "amenbo");
          await waitStatusToast();
          if (targetKey === oppKey && !state.over) {
            await checkOppTraps(oppKey, "onStatusInflict");
          }
        }
      }
  
    //status inflictions
    let inflictedStatus = false;
    if (eff.inflictOppStatus && !state.over) {
      applyStatus(oppKey, eff.inflictOppStatus);
      inflictedStatus = true;
    }
    if (eff.inflictSelfStatus && !state.over) {
      applyStatus(who, eff.inflictSelfStatus);
      inflictedStatus = true;
    }
    if (eff.inflictRandomOppStatuses && !state.over) {
      const statusPool = shuffle(["yamiki", "amenbo", "hangover"]);
      const count = Math.min(eff.inflictRandomOppStatuses, statusPool.length);
      for (let statusIdx = 0; statusIdx < count; statusIdx++) {
        applyStatus(oppKey, statusPool[statusIdx]);
      }
      inflictedStatus = true;
    }
    if (inflictedStatus && !state.over) {
      await checkOppTraps(oppKey, "onStatusInflict");
    }
  }
  
  //card play entry point
  async function playCard(who, handIndex) {
    if (state.over) return;
    const actor = state[who];
    const oppKey = who === "player" ? "cpu" : "player";
    const card = actor.hand[handIndex];
    if (!card) return;
  
    const cost = getCardCost(who, card);
    if (actor.mana < cost) return;
    if (card.type === "trap" && actor.traps.length >= GAME_CONFIG.maxTraps) {
      setTicker("トラップは最大2枚までです！");
      return;
    }
    if (actor.attackLockedThisTurn && isAttackCard(card)) {
      setTicker("このターンは攻撃カードを使えません！");
      return;
    }
    if (isFailedByHangover(actor, card)) {
      setTicker("二日酔いで失敗したカードはこのターン再使用できません！");
      return;
    }
  
    //hangover 50% failure check (tansansui always succeeds)
  if (actor.statuses.hangover && !isTansansuiCard(card)) {
    if (Math.random() < 0.5) {
      actor.statuses.hangover.failedUids.push(card.uid);
      closeCardModal();
      state.selectedIndex = null;
      sound.playSe("hangover_fail");
      pulseStatusPanel(who, "drunk-wobble");
      spawnPopup(who, "🍺 失敗！", "status-hangover");
      showStatusToast(
        "🍺 二日酔いで失敗！",
        `${who === "player" ? "あなた" : "CPU"}の「${card.name}」が不発！（マナ消費なし・同ターン再使用不可）`,
        "theme-hangover-fail"
      );
      addLog(`${who === "player" ? "あなた" : "CPU"}は二日酔いで「${card.name}」の使用に失敗した！`, "system");
      setTicker(`🍺 二日酔いで「${card.name}」失敗！`);
      render();
      await sleep(950);
      return;
    }
  }
  
    closeCardModal();
    state.selectedIndex = null;
  
    //consume cost discount and pay mana
    actor.nextCardCostMinus = 0;
    let spentMana = cost;
    actor.mana -= cost;
    if (card.effect?.spendAllManaDamage) {
      spentMana += actor.mana;
      actor.mana = 0;
    }
  
    actor.hand.splice(handIndex, 1);
    actor.cardsPlayedThisTurn++;
    if (who === "player" && card.id) {
      markCardAsUsed(card.id);
    }
    if (isAttackCard(card) && !actor.taigaFirstAttackUsedThisTurn) {
        actor.taigaFirstAttackUsedThisTurn = true;
      }
    sound.playSe("play");
  
    //共通トリガー（コスト3以上・2枚目・全カード）をまとめて判定する関数
    const checkPlayTraps = async () => {
      if (cost >= 3) {
        await checkOppTraps(oppKey, "onHighCost");
        if (state.over) return;
      }
      if (actor.cardsPlayedThisTurn === 2) {
        await checkOppTraps(oppKey, "onSecondCard");
        if (state.over) return;
      }
      await checkOppTraps(oppKey, "onAnyCard");
    };

    //trap placement
    if (card.type === "trap") {
      await showCardSplash(who, {
        name: "トラップをセット！",
        image: "images/card-back.png",
        emoji: "🪤",
        short: "条件を満たすと発動する伏せカード",
        isTrapSet: true
      });
      if (state.over) return;
      actor.traps.push(card);
      const msg = `${who === "player" ? "あなた" : "CPU"}はトラップを1枚伏せた。`;
      addLog(msg, who);
      setTicker(msg);
      render();
      const trapSlotsEl = document.getElementById(`${who}-traps`);
      if (trapSlotsEl) {
        trapSlotsEl.classList.remove("trap-set-flash");
        void trapSlotsEl.offsetWidth;
        trapSlotsEl.classList.add("trap-set-flash");
      }
      if (state.field?.fieldEffect === "cardTax1") {
        await dealDamage(who, 1, true);
        if (state.over) return;
      }
      await checkPlayTraps();
      if (state.over) return;
      await checkOppTraps(oppKey, "onTrapSet");
      render();
      return;
    }
  
    //field placement
    if (card.type === "field") {
      await showCardSplash(who, card);
      if (state.over) return;
      if (state.field) state.discard.push(state.field);
      state.field = card;
      const msg = `${who === "player" ? "あなた" : "CPU"}はフィールド「${card.name}」を展開！`;
      addLog(msg, who);
      setTicker(msg);
      if (state.field?.fieldEffect === "cardTax1") {
        await dealDamage(who, 1, true);
        if (state.over) return;
      }
      await checkPlayTraps();
      if (state.over) return;
      await checkOppTraps(oppKey, "onField");
      if (!state.over && state.field === card) {
        if (card.fieldEffect === "turnShield2") {
          addShield(who, 2);
        } else if (card.fieldEffect === "regen2") {
          healActor(who, 2, false);
        } else {
          drawCards(who, 1);
        }
      }
      render();
      return;
    }
  
    //action card execution
    if (card.voice) sound.playVoice(card.voice, "action", card.voiceVolume);
    await showCardSplash(who, card);
    if (state.over) return;
    state.discard.push(card);
    actor.playedActions.push(card);
    recordPlayedCard(who, card);
    const playMsg = `${who === "player" ? "あなた" : "CPU"}は「${card.name}」を使用！`;
    addLog(playMsg, who);
    setTicker(playMsg);

    if (state.field?.fieldEffect === "cardTax1") {
      await dealDamage(who, 1, true);
      if (state.over) return;
    }
    await checkPlayTraps();
    if (state.over) return;
  
    //determine whether this action triggers twice (bunretsu or onstage)
    let repeatCount = 1;
    if (actor.doubleNextLowCost && card.cost <= 2 && !card.effect?.doubleNextLowCost) {
      actor.doubleNextLowCost = false;
      repeatCount = 2;
      addLog(`「分裂」の効果で「${card.name}」が2回発動！`, who);
    } else if (state.field?.fieldEffect === "firstActionDouble" && !actor.firstActionDoubledThisTurn) {
      actor.firstActionDoubledThisTurn = true;
      repeatCount = 2;
      addLog(`フィールド「オンステージ!!」の効果で「${card.name}」が2回発動！`, who);
    }
  
    for (let repeatIdx = 0; repeatIdx < repeatCount; repeatIdx++) {
      if (state.over) break;
      await executeActionEffect(who, card, spentMana);
    }
  
    if (!card.effect?.copyLastAction) {
      actor.lastActionCard = card;
    }
  
    await checkTaigaMilestones();
    render();
  }
  
  async function useLeaderSkill(who) {
    if (state.over) return;
    const actor = state[who];
    const oppKey = who === "player" ? "cpu" : "player";
    const opp = state[oppKey];
    const leader = getEffectiveLeader(actor);

    if (leader.skillType === "passive") return;
    if (leader.skillType === "ultimate") {
      if (actor.skillUsedThisTurn || actor.ultimateCooldown > 0) return;
    } else {
      if (actor.skillUsedThisTurn || actor.skillUsesLeft <= 0) return;
    }
    if (actor.mana < leader.skillCost) return;

    actor.mana -= leader.skillCost;
    actor.skillUsedThisTurn = true;
    if (leader.skillType === "ultimate") {
      actor.ultimateCooldown = 4;
    } else {
      actor.skillUsesLeft--;
    }
    sound.playSe(leader.se || "skill");

    if (leader.skillType === "ultimate") {
      if (leader.ultimateVoice) {
        sound.playVoice(leader.ultimateVoice, "ultimate", leader.ultimateVoiceVolume);
      }
      await showCutin("ULTIMATE SKILL!", leader.skillName, leader.desc, leader.image);
    } else if (leader.skillType === "heroPower") {
      if (leader.heroPowerVoice) {
        sound.playVoice(leader.heroPowerVoice, "heroPower", leader.heroPowerVoiceVolume);
      }
    }

    switch (leader.id) {
        case "fire": {
          const hasOppStatus = hasAnyStatus(opp);
          const hits = randInt(3, 4) + (hasOppStatus ? 1 : 0);
          const firstHitBonus =
            getAttackBonus(who) +
            (actor.statuses.amenbo > 0 ? 2 : 0) +
            (opp.statuses.amenbo > 0 ? 2 : 0);
  
          await showCutin(
            "HERO POWER!",
            leader.skillName,
            hasOppStatus
              ? `相手の状態異常に反応！合計${hits}回攻撃！`
              : `${hits}回連続攻撃！`,
            leader.image
          );
          if (state.over) break;
  
          addLog(
            `ファイアーの「数を打つ」発動！（${hits}回攻撃${firstHitBonus > 0 ? `・1発目+${firstHitBonus}` : ""}）`,
            who
          );
          for (let hitIdx = 0; hitIdx < hits && !state.over; hitIdx++) {
            let hitDmg = 1 + (hitIdx === 0 ? firstHitBonus : 0);
            if (actor.doubleDamageThisTurn) hitDmg *= 2;
            pulseStatusPanel(oppKey, "fire-hit-flash");
            spawnPopup(oppKey, `🔥 ${hitIdx + 1} HIT!`, "fire-hit");
            await dealDamage(oppKey, hitDmg, false);
            if (typeof online !== "undefined" && online.isHost()) {
              online.syncState();
            }
            if (hitIdx < hits - 1 && !state.over) {
              await sleep(180);
            }
          }
          break;
        }
  
        case "chacha": {
            drawCards(who, 3);
            actor.mana += 3;
            actor.turnAllCostMinus += 1;
            addLog("ちゃちゃの「どぱーーーー」発動！3ドロー＆マナ+3＆このターン全カードコスト-1！", who);
            break;
          }
  
          case "amenbo": {
            const isHipDrop = actor.shield >= 5;
            const dropDmg = actor.shield;

            //相手をあめんぼ化現象にするか選択
            let applyAmenbo = true;
            if (who === "player") {
              applyAmenbo = await openAmenboStatusChoiceModal();
            } else if (typeof online !== "undefined" && online.isHost()) {
              const res = await online.requestGuestChoice("amenboStatusChoice");
              applyAmenbo = Boolean(res);
            } else {
              //CPU：相手が未発症かつ攻撃手段がある、またはケツドロップ時なら付与
              applyAmenbo = opp.statuses.amenbo <= 0;
            }
            if (state.over) break;

            if (isHipDrop) {
              actor.shield = 0;
              render();
              await showCutin(
                "HIP DROP!!",
                "ケツドロップ炸裂！",
                `シールド${dropDmg}を全消費！相手に${dropDmg}ダメージ${applyAmenbo ? "＆あめんぼ化付与！" : "！"}`,
                leader.image
              );
              if (state.over) break;

              if (applyAmenbo) {
                applyStatus(oppKey, "amenbo");
                await waitStatusToast();
              }
              if (!state.over) {
                let finalDmg = dropDmg;
                if (actor.doubleDamageThisTurn) finalDmg *= 2;
                addLog(`あめんぼのケツドロップ炸裂！シールド${dropDmg}を全消費して相手に${finalDmg}ダメージ！`, who);
                await dealDamage(oppKey, finalDmg, false);
              }
            } else {
              await showCutin(
                "HERO POWER!",
                leader.skillName,
                applyAmenbo
                  ? "シールド+2＆相手にあめんぼ化現象を付与！"
                  : "シールド+2！（あめんぼ化は付与しない）",
                leader.image
              );
              if (state.over) break;

              addShield(who, 2);
              if (applyAmenbo) {
                applyStatus(oppKey, "amenbo");
                addLog("あめんぼの「でかいケツで解決！」発動！シールド+2＆相手にあめんぼ化現象を付与！", who);
                await waitStatusToast();
              } else {
                addLog("あめんぼの「でかいケツで解決！」発動！シールド+2！", who);
              }
            }
            break;
          }
  
        case "kyabana": {
            clearStatus(who, "yamiki", leader.skillName);
            clearStatus(who, "amenbo", leader.skillName);
            clearStatus(who, "hangover", leader.skillName);
            healActor(who, 7, false);
            drawCards(who, 2);
            actor.turnAttackBonus += 3;
            addLog("キャバナの「キャバナ本気出すわ！」発動！状態異常全回復・HP+7・2ドロー・4ダメージ＆このターン攻撃+3！", who);
            await dealDamage(oppKey, actor.doubleDamageThisTurn ? 8 : 4, false);
            break;
          }
  
        case "horumon":
          //horumon is now passive
          break;
  
        case "uzucha": {
          let choice = 3;
          if (who === "player") {
            if (typeof online !== "undefined" && online.isHost()) {
              const res = await online.requestGuestChoice("uzucha", { oppHandLen: opp.hand.length });
              choice = (res === 1 || res === 2 || res === 3) ? res : 3;
            } else {
              //cpu chooses the least painful option among 1 (take 4 dmg), 2 (discard 2), 3 (uzucha +4 shield)
              if (opp.hp + opp.shield <= 4) {
                choice = opp.hand.length >= 2 ? 2 : 3;
              } else if (opp.hand.length >= 5) {
                choice = 2;
              } else {
                choice = Math.random() < 0.5 ? 3 : 1;
              }
            }
          } else {
            //player chooses when cpu uzucha uses the skill
            choice = await openUzuchaChoiceModal(opp.hand.length);
          }
          if (state.over) break;
  
          if (choice === 1) {
            const dmg = actor.doubleDamageThisTurn ? 8 : 4;
            addLog(`うづちゃの「APEX最強」！相手は「4ダメージを受ける」を選択した！`, who);
            await dealDamage(oppKey, dmg, false);
          } else if (choice === 2) {
            const discardCount = Math.min(2, opp.hand.length);
            const names = [];
            for (let step = 0; step < discardCount; step++) {
              const randIdx = Math.floor(Math.random() * opp.hand.length);
              const removed = opp.hand.splice(randIdx, 1)[0];
              if (removed) {
                state.discard.push(removed);
                names.push(removed.name);
              }
            }
            addLog(
              `うづちゃの「APEX最強」！相手は「手札を${discardCount}枚捨てる」を選択（${names.join("・") || "なし"}）！`,
              who
            );
          } else {
            addShield(who, 4);
            addLog(`うづちゃの「APEX最強」！相手は「うづちゃがシールド+4」を選択した！`, who);
          }
          break;
        }
  
        case "renzan": {
          addLog("連山の必殺技「人生」発動！6ダメージ＆2ドロー＆マナ全回復（次ターン二日酔い）！", who);
          await dealDamage(oppKey, actor.doubleDamageThisTurn ? 12 : 6, false);
          if (!state.over) {
            drawCards(who, 2);
            actor.mana = actor.maxMana;
            actor.nextTurnHangover = true;
          }
          break;
        }
  
          case "ruika": {
            if (actor.kurotoMode) {
              await showCutin(
                "HERO POWER!",
                leader.skillName,
                "HPを2回復＆1枚ドロー！さらに次の攻撃カードのダメージ+3！",
                leader.image
              );
              if (state.over) break;
              healActor(who, 2, false);
              drawCards(who, 1);
              actor.kurotoNextAttackPlus3 = true;
              addLog(`${who === "player" ? "あなた" : "CPU"}の「神の恵み」発動！HP+2＆1ドロー＆次の攻撃カードダメージ+3！`, who);
            }
            break;
          }
  
          case "rimuchi": {
            await showCutin(
              "HERO POWER!",
              leader.skillName,
              "りむちが泣き出した！相手はどうやってあやす…？",
              leader.image
            );
            if (state.over) break;
  
            let choice = 2;
            if (who === "player") {
              if (typeof online !== "undefined" && online.isHost()) {
                const res = await online.requestGuestChoice("rimuchi", { oppHandLen: opp.hand.length });
                choice = (res === 1 || res === 2) ? res : 2;
              } else {
                //cpu choice: give 1 card if hand is plentiful and rimuchi is low HP, otherwise heal
                if (opp.hand.length === 0) {
                  choice = 2;
                } else if (actor.hp >= actor.maxHp - 1) {
                  choice = 2;
                } else {
                  choice = opp.hand.length >= 5 ? 1 : 2;
                }
              }
            } else {
              choice = await openRimuchiChoiceModal(opp.hand.length);
            }
            if (state.over) break;
  
            if (choice === 1 && opp.hand.length > 0) {
              const randIdx = Math.floor(Math.random() * opp.hand.length);
              const gifted = opp.hand.splice(randIdx, 1)[0];
              if (actor.hand.length < getMaxHand(actor)) {
                actor.hand.push(gifted);
                sound.playSe("draw");
                if (who === "player") {
                  recentPlayerDrawn.set(gifted.uid, 0);
                  setTimeout(() => recentPlayerDrawn.delete(gifted.uid), 650);
                }
                addLog(`りむちの「赤ちゃんだからしょうがない」！相手から「${gifted.name}」をもらった！`, who);
              } else {
                state.discard.push(gifted);
                addLog(`手札が満杯のため、もらった「${gifted.name}」は破棄された！`, who);
              }
            } else {
              healActor(who, 3, false);
              addLog(`りむちの「赤ちゃんだからしょうがない」！相手にあやされてHP+3回復！`, who);
            }
            break;
          }
      }

    if (!state.over) {
      await checkOppTraps(oppKey, "onSkill");
    }
    await checkTaigaMilestones();
    render();
  }
  
  //handle ruika revive and transformation into kuroto mode
async function tryRuikaRevive(targetKey) {
    const target = state[targetKey];
    if (!target || target.hp > 0 || target.leader.id !== "ruika" || target.ruikaRevived) {
      return false;
    }
    target.ruikaRevived = true;
    target.kurotoMode = true;
    target.skillUsedThisTurn = false;
    target.skillUsesLeft = Infinity;
    target.hp = 1;
    const kurotoLeader = getEffectiveLeader(target);
    renderAvatar(document.getElementById(`${targetKey}-avatar`), kurotoLeader);
    sound.switchBgm("sounds/bgm_kuroto.mp3", 0.8);
    if (target.leader.passiveVoice) {
      sound.playVoice(target.leader.passiveVoice, "passive", target.leader.passiveVoiceVolume);
    }
    await showCutin(
      "CONTINUE! → 檀黎斗モード",
      "檀黎斗神の恵みを受け取れぇ！",
      "HP1で耐えてHP+6回復！檀黎斗モードに変身した！",
      kurotoLeader.image
    );
    healActor(targetKey, 6, false);
    addLog(`${targetKey === "player" ? "あなた" : "CPU"}のるいかはコンティニューし、檀黎斗モードに変身した！`, "system");
    render();
    return true;
  }

  //damage, heal, shield and finish
  async function dealDamage(targetKey, amount, pierce = false, checkDamagedTrap = true) {
    if (amount <= 0 || state.over) return;
    //apply paribu chicken debuff when active turn player deals damage to opponent
    const attacker = state[state.current];
    if (attacker && targetKey !== state.current && attacker.damageDealtMinusThisTurn > 0) {
      amount = Math.max(0, amount - attacker.damageDealtMinusThisTurn);
      if (amount <= 0) {
        addLog("パリブのチキンの効果でダメージが0になった！", "system");
        return;
      }
    }
    const target = state[targetKey];
    let remain = amount;
    let blocked = 0;
  
    if (!pierce && target.shield > 0) {
      blocked = Math.min(target.shield, remain);
      target.shield -= blocked;
      remain -= blocked;
    }
  
    target.hp = Math.max(0, target.hp - remain);
    sound.playSe("damage");
    spawnPopup(targetKey, `-${amount}`, "damage");
    shakePanel(targetKey);
    const shieldNote = blocked > 0 ? ` / 盾-${blocked}（残盾: ${target.shield}）` : "";
    addLog(`${targetKey === "player" ? "あなた" : "CPU"}に ${amount} ダメージ！（残HP: ${target.hp}${shieldNote}）`, targetKey === "player" ? "cpu" : "player");
  
    //ruika revive passive -> transform into kuroto mode
    if (target.hp <= 0 && await tryRuikaRevive(targetKey)) {
        return;
      }
  
      if (target.hp <= 0) {
        finishGame(targetKey === "cpu" ? "player" : "cpu");
        return;
      }
  
      //on-damaged leader passive: aoya only (max 2 triggers per turn)
      if (target.leader.id === "aoya" && target.aoyaShieldTriggersThisTurn < 2) {
        target.aoyaShieldTriggersThisTurn += 1;
        if (target.leader.passiveVoice) {
          sound.playVoice(target.leader.passiveVoice, "passive", target.leader.passiveVoiceVolume);
        }
        const aoyaPanel = document.getElementById(`${targetKey}-panel`);
        if (aoyaPanel) {
          aoyaPanel.classList.remove("aoya-barrier-flash");
          void aoyaPanel.offsetWidth;
          aoyaPanel.classList.add("aoya-barrier-flash");
        }
        addShield(targetKey, 1);
        spawnPopup(targetKey, "🐻 みんなが幸せなら…", "aoya-passive");
      }
  
      if (checkDamagedTrap) {
        await checkOppTraps(targetKey, "onDamaged", { damageAmount: amount });
      }
  }
  
  function healActor(targetKey, amount, isFromCard = true) {
    if (state.field?.fieldEffect === "noHeal") {
      addLog("青森県の効果で回復が無効化された！", "system");
      return 0;
    }
    const target = state[targetKey];
    let finalHeal = amount;
    if (finalHeal <= 0) return 0;
  
    const beforeHp = target.hp;
    target.hp = Math.min(target.maxHp, target.hp + finalHeal);
    const actualHealed = target.hp - beforeHp;
    if (actualHealed <= 0) return 0;
  
    sound.playSe("heal");
    spawnPopup(targetKey, `+${actualHealed}`, "heal");
  
    if (target.statuses.yamiki) {
      clearStatus(targetKey, "yamiki", "HP回復");
    }
    return actualHealed;
  }
  
  function addShield(targetKey, amount) {
    if (amount <= 0) return;
    const target = state[targetKey];
    if (target.statuses.yamiki) {
      addLog(`病み期のため${targetKey === "player" ? "あなた" : "CPU"}は新たにシールドを獲得できない！`, "system");
      return;
    }
    target.shield += amount;
    sound.playSe("shield");
    spawnPopup(targetKey, `🛡️+${amount}`, "shield");
    addLog(`${targetKey === "player" ? "あなた" : "CPU"}はシールドを ${amount} 獲得！（残盾: ${target.shield}）`, targetKey);
  }
  
  function finishGame(winner) {
    state.over = true;
    if (typeof online !== "undefined" && online.isHost()) {
      online.syncState(winner === "player" ? "host" : "guest");
    }
    render();
    sound.stopBgm();
    const modal = document.getElementById("result-modal");
    const title = document.getElementById("result-title");
    const sub = document.getElementById("result-sub");
    const winLeader = state[winner] ? getEffectiveLeader(state[winner]) : null;
    if (winLeader?.winVoice) {
      setTimeout(() => {
        sound.playVoice(winLeader.winVoice, "win", winLeader.winVoiceVolume, false);
      }, 300);
    }

    if (winner === "player") {
      sound.playSe("win");
      title.textContent = "YOU WIN!";
      title.style.color = "#f59e0b";
      sub.textContent = `${state.turn}ターンで勝利しました！`;
    } else {
      title.textContent = "YOU LOSE...";
      title.style.color = "#ef4444";
      sub.textContent = "次は別のリーダーやコンボを試してみよう！";
    }
    modal.style.display = "flex";
  }
  
  //cpu AI: 予想ダメージ計算（リーサル＆火力評価用）
  function estimateCpuCardDamage(card, cost) {
    if (!card || card.type !== "action" || !card.effect) return 0;
    const cpu = state.cpu;
    const opp = state.player;
    const eff = card.effect;
    const atkBonus = getAttackBonus("cpu");
    const wholeBonus =
      (cpu.statuses.amenbo > 0 ? 2 : 0) +
      (opp.statuses.amenbo > 0 ? 2 : 0) +
      getTaigaAttackBonus(cpu) +
      (cpu.kurotoMode && cpu.kurotoNextAttackPlus3 ? 3 : 0);
    const dbl = cpu.doubleDamageThisTurn ? 2 : 1;
    const minus = cpu.damageDealtMinusThisTurn || 0;
    const mod = (raw) => Math.max(0, raw * dbl - minus);

    if (eff.damagePerCardPlayed) {
      return mod(((cpu.cardsPlayedThisTurn || 0) + 1) * eff.damagePerCardPlayed + atkBonus + wholeBonus);
    }
    if (eff.damage) {
      let base = eff.damage;
      if (eff.statusBonusDamage && hasAnyStatus(opp)) base = eff.statusBonusDamage;
      if (eff.comebackDamage && cpu.hp < opp.hp) base = eff.comebackDamage;
      if (eff.bullyBonus && cpu.hp > opp.hp) base += eff.bullyBonus;
      return mod(base + atkBonus + wholeBonus);
    }
    if (eff.multiDamage) {
      const hits = eff.multiDamage.hits + (eff.amenboExtraHits && cpu.statuses.amenbo > 0 ? eff.amenboExtraHits : 0);
      return mod(eff.multiDamage.amount + atkBonus + wholeBonus) + (hits - 1) * mod(eff.multiDamage.amount + atkBonus);
    }
    if (eff.randomMultiDamage) {
      const avgHits = Math.floor((eff.randomMultiDamage.minHits + eff.randomMultiDamage.maxHits) / 2);
      return mod(eff.randomMultiDamage.amount + atkBonus + wholeBonus) + (avgHits - 1) * mod(eff.randomMultiDamage.amount + atkBonus);
    }
    if (eff.randomDamage) {
      return mod(Math.floor((eff.randomDamage.min + eff.randomDamage.max) / 2) + atkBonus + wholeBonus);
    }
    if (eff.pierceDamage) return mod(eff.pierceDamage + atkBonus + wholeBonus);
    if (eff.spendAllManaDamage) return mod(cpu.mana * eff.spendAllManaDamage + atkBonus + wholeBonus);
    if (eff.absorbBoard) return mod(((state.field ? 1 : 0) + opp.traps.length) * 3);
    if (eff.wipeAllBoard) return mod(((state.field ? 1 : 0) + opp.traps.length + cpu.traps.length) * 2);
    if (eff.yamikiOrPierceDamage && opp.statuses.yamiki) return mod(eff.yamikiOrPierceDamage);
    return 0;
  }

  //cpu AI: 各カードの優先度スコアを算出（マイナスは温存＝今は使わない）
  function scoreCpuCard(card, cost) {
    const cpu = state.cpu;
    const opp = state.player;
    const eff = card.effect || {};
    const oppEffectiveHp = opp.hp + opp.shield;
    const hasAttackInHand = cpu.hand.some(c => c.uid !== card.uid && isAttackCard(c) && getCardCost("cpu", c) <= cpu.mana - cost);

    //二日酔い時は炭酸水を最優先
    if (cpu.statuses.hangover && isTansansuiCard(card)) return 200;

    //トドメ（リーサル）判定
    const estDmg = estimateCpuCardDamage(card, cost);
    const isPierce = Boolean(eff.pierceDamage || (eff.yamikiOrPierceDamage && opp.statuses.yamiki));
    if (estDmg > 0 && (isPierce ? estDmg >= opp.hp : estDmg >= oppEffectiveHp)) {
      return 180 + estDmg;
    }

    let score = 10 + cost * 3;

    //トラップ：空きがあれば堅実にセット
    if (card.type === "trap") {
      return 32 + cost * 2;
    }

    //フィールド：場が空なら高評価、すでにある場合は上書きを慎重に
    if (card.type === "field") {
      if (!state.field) return 48;
      if (state.field.id === card.id) return -20;
      return state.field.fieldEffect === "noHeal" && cpu.hp < 15 ? 45 : -5;
    }

    //--- アクションカードの状況判断 ---
    //バフ・コスト軽減・2回発動系は攻撃カードとセットで先に使う
    if (eff.turnAttackBonus || eff.doubleDamageThisTurn) {
      return hasAttackInHand ? 95 : -15;
    }
    if (eff.doubleNextLowCost) {
      const hasLowCost = cpu.hand.some(c => c.uid !== card.uid && c.type === "action" && c.cost <= 2 && !c.effect?.doubleNextLowCost);
      return hasLowCost ? 90 : -15;
    }
    if (eff.nextCardCostMinus) {
      const hasOther = cpu.hand.some(c => c.uid !== card.uid && getCardCost("cpu", c) > 0);
      return hasOther ? 85 : -10;
    }

    //ドロー・サーチ系は選択肢を増やすため序盤に使う（手札満杯なら温存）
    if (eff.draw || eff.scryDeckTop5Pick1) {
      if (cpu.hand.length >= getMaxHand(cpu)) return -10;
      score += 50;
    }

    //回復系：HPが減っている or 病み期解除なら高評価、ほぼ満タンなら温存
    if (eff.heal || eff.maxHpUpAndHeal || eff.cureHangoverOrHeal) {
      const missingHp = cpu.maxHp - cpu.hp;
      if (cpu.statuses.yamiki) score += 75;
      else if (missingHp >= 5) score += 55;
      else if (missingHp >= 2) score += 25;
      else if (!estDmg && !eff.maxHpUpAndHeal) return -15;
    }

    //状態異常解除系：状態異常がなければ温存
    if (eff.cureAllStatus || eff.cureOneStatusBonusDraw) {
      if (!hasAnyStatus(cpu)) return -20;
      score += 70;
    }

    //盤面吸収・破壊系：対象が0枚なら無駄撃ちしない
    if (eff.absorbBoard) {
      const targets = (state.field ? 1 : 0) + opp.traps.length;
      return targets === 0 ? -25 : 40 + targets * 25;
    }
    if (eff.wipeAllBoard) {
      const targets = (state.field ? 1 : 0) + opp.traps.length + cpu.traps.length;
      return targets <= 1 ? -15 : 35 + targets * 18;
    }
    if (eff.destroyOppTrapAndDraw) {
      return opp.traps.length > 0 ? 68 : -20;
    }
    if (eff.destroyField) {
      return state.field ? 55 : -20;
    }

    //ハンデス・強奪系：相手の手札が0枚なら温存
    if (eff.chooseOppDiscard || eff.oppDiscard || eff.stealOppHandCard) {
      if (opp.hand.length === 0) return -20;
      score += 50;
    }

    //コンボカード（漢論など）はターンの後半に回す
    if (eff.damagePerCardPlayed) {
      const otherPlayable = cpu.hand.some(c => c.uid !== card.uid && getCardCost("cpu", c) <= cpu.mana - cost);
      score = otherPlayable ? 15 : 45 + estDmg * 4;
    } else if (eff.spendAllManaDamage) {
      score = cpu.mana >= 4 ? 30 + estDmg * 3 : 5;
    } else if (estDmg > 0) {
      score += 25 + estDmg * 4;
    }

    //シールド・デバフ付与
    if (eff.shield) score += cpu.statuses.yamiki ? -10 : 28;
    if (eff.inflictOppStatus || eff.yamikiOrPierceDamage || eff.oppNextTurnCostPlus || eff.oppNextTurnDamageMinus) {
      score += 42;
    }

    return score;
  }

  //cpu turn logic
  async function runCpuTurn() {
    const cpu = state.cpu;
    const opp = state.player;
    const cpuLeader = getEffectiveLeader(cpu);

    //1. ターン開始時に撃つべき必殺技（ちゃちゃ・キャバナ・連山リーサル）
    if (cpuLeader.skillType === "ultimate" && cpu.ultimateCooldown <= 0) {
      let useEarlyUlt = false;
      if (cpuLeader.id === "chacha" && state.turn >= 2 && cpu.hand.length <= getMaxHand(cpu) - 1) {
        useEarlyUlt = true;
      } else if (cpuLeader.id === "kyabana") {
        const injured = cpu.hp <= cpu.maxHp - 5;
        const hasAtk = cpu.hand.some(c => isAttackCard(c) && getCardCost("cpu", c) <= cpu.mana);
        if (injured || hasAnyStatus(cpu) || (state.turn >= 2 && hasAtk) || opp.hp + opp.shield <= 4) {
          useEarlyUlt = true;
        }
      } else if (cpuLeader.id === "renzan" && opp.hp + opp.shield <= 6) {
        useEarlyUlt = true;
      }

      if (useEarlyUlt) {
        await useLeaderSkill("cpu");
        await waitStatusToast();
        await sleep(950);
      }
    }

    //2. 攻撃前に撃つと強いヒロパ（檀黎斗・あめんぼ）
    const activeLeader = getEffectiveLeader(cpu);
    if (
      !state.over &&
      activeLeader.skillType === "heroPower" &&
      !cpu.skillUsedThisTurn &&
      cpu.mana >= activeLeader.skillCost
    ) {
      const hasAtkAfterSkill = cpu.hand.some(c => isAttackCard(c) && getCardCost("cpu", c) <= cpu.mana - activeLeader.skillCost);
      const shouldUseEarlyHp =
        (activeLeader.id === "ruika" && cpu.kurotoMode && hasAtkAfterSkill) ||
        (activeLeader.id === "amenbo" && (cpu.shield >= 5 || hasAtkAfterSkill));
      if (shouldUseEarlyHp) {
        await useLeaderSkill("cpu");
        await waitStatusToast();
        await sleep(900);
      }
    }

    //3. スコアリングしながら最適な順番でカードをプレイ
    let acted = true;
    while (acted && !state.over) {
      acted = false;
      const playable = cpu.hand
        .map((card, idx) => {
          const cost = getCardCost("cpu", card);
          return { card, idx, cost, score: scoreCpuCard(card, cost) };
        })
        .filter(entry => {
          if (entry.cost > cpu.mana) return false;
          if (isFailedByHangover(cpu, entry.card)) return false;
          if (entry.card.type === "trap" && cpu.traps.length >= GAME_CONFIG.maxTraps) return false;
          if (cpu.attackLockedThisTurn && isAttackCard(entry.card)) return false;
          return entry.score > 0;
        })
        .sort((a, b) => b.score - a.score);

      if (playable.length > 0) {
        await playCard("cpu", playable[0].idx);
        await waitStatusToast();
        acted = true;
        await sleep(1150);
        continue;
      }

      //連山の必殺技：マナを使い切った後に発動してマナ全回復＋2ドローで追撃！
      if (
        !state.over &&
        cpu.leader.id === "renzan" &&
        cpu.ultimateCooldown <= 0 &&
        state.turn >= 2 &&
        cpu.mana <= Math.floor(cpu.maxMana / 2)
      ) {
        await useLeaderSkill("cpu");
        await waitStatusToast();
        await sleep(950);
        acted = true;
      }
    }

    //4. 余ったマナでヒロパを使用
    const finalLeader = getEffectiveLeader(cpu);
    if (!state.over && finalLeader.skillType === "heroPower" && !cpu.skillUsedThisTurn && cpu.mana >= finalLeader.skillCost) {
      await useLeaderSkill("cpu");
      await waitStatusToast();
      await sleep(900);
    }

    if (!state.over) {
      await sleep(400);
      state.busy = false;
      endTurn();
    }
  }
  
  //ui rendering and modals
  function canPlayerPlayCard(card, cost) {
    if (!state.player || state.current !== "player" || state.busy || state.over) return false;
    if (state.player.mana < cost) return false;
    if (isFailedByHangover(state.player, card)) return false;
    if (card.type === "trap" && state.player.traps.length >= GAME_CONFIG.maxTraps) return false;
    if (state.player.attackLockedThisTurn && isAttackCard(card)) return false;
    return true;
  }
  
  function getLeaderTrait(leader) {
    if (!leader) return null;
    if (leader.id === "aoya") {
      return { kind: "demerit", text: "病み期のダメージが-3になる" };
    }
      if (leader.id === "uzucha") {
        return { kind: "demerit", text: `手札上限${leader.maxHand || 6}枚` };
      }
      if (leader.id === "kyabana") {
        return { kind: "merit", text: `手札上限${leader.maxHand || 8}枚` };
      }
    if (leader.id === "chacha" || leader.maxManaBonus > 0) {
      const cap = GAME_CONFIG.baseMaxMana + (leader.maxManaBonus || 0);
      return { kind: "merit", text: `最大マナ上限${cap}` };
    }
    if (leader.id === "horumon") {
      return { kind: "merit", text: "最初から最大マナ8" };
    }
  if (leader.id === "rimuchi") {
      return { kind: "merit", text: "ターン開始時、HPが相手より低ければ1ドロー" };
    }
  return null;
  }
  
  function renderLeaderTrait(stripId, textId, leader) {
    const stripEl = document.getElementById(stripId);
    const textEl = document.getElementById(textId);
    if (!stripEl || !textEl) return;
  
    const trait = getLeaderTrait(leader);
    if (!trait) {
      stripEl.style.display = "none";
      stripEl.classList.remove("is-merit", "is-demerit");
      textEl.textContent = "";
      return;
    }
  
    stripEl.style.display = "flex";
    stripEl.classList.toggle("is-merit", trait.kind === "merit");
    stripEl.classList.toggle("is-demerit", trait.kind === "demerit");
    textEl.textContent = trait.text;
  }
  
  //fit battle screen to viewport without scrolling
  let fitFrameId = null;
  function fitBattleScreen() {
    const battleScreen = document.getElementById("battle-screen");
    if (!battleScreen || getComputedStyle(battleScreen).display === "none") return;
  
    if (fitFrameId) cancelAnimationFrame(fitFrameId);
    fitFrameId = requestAnimationFrame(() => {
      battleScreen.style.transform = "translate(-50%, -50%) scale(1)";
      const naturalWidth = battleScreen.offsetWidth || 412;
      const naturalHeight = battleScreen.offsetHeight || 760;
  
      const viewportWidth = window.visualViewport ? window.visualViewport.width : window.innerWidth;
      const viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
  
      const scaleX = (viewportWidth - 4) / naturalWidth;
      const scaleY = (viewportHeight - 4) / naturalHeight;
      const fitScale = Math.min(1, scaleX, scaleY);
  
      battleScreen.style.transform = `translate(-50%, -50%) scale(${fitScale})`;
    });
  }
  
  function render() {
    const player = state.player;
    const cpu = state.cpu;
    if (!player || !cpu) return;
  
    //update header counters
    const turnBadge = document.getElementById("turn-badge");
    if (turnBadge) {
      turnBadge.textContent = `ターン ${state.turn}（${state.current === "player" ? "あなた" : getOppLabel()}）`;
    }
    const deckCountEl = document.getElementById("deck-count");
    const discardCountEl = document.getElementById("discard-count");
    if (deckCountEl && discardCountEl) {
      deckCountEl.textContent = state.deck.length;
      discardCountEl.textContent = state.discard.length;
    } else {
      const deckBadge = document.getElementById("deck-badge");
      if (deckBadge) deckBadge.textContent = `山札 ${state.deck.length} / 捨 ${state.discard.length}`;
    }
    document.getElementById("cpu-discard-count").textContent = state.discard.length;
    document.getElementById("player-discard-count").textContent = state.discard.length;
  
    //update cpu panel
    const cpuLeader = getEffectiveLeader(cpu);
    document.getElementById("cpu-name").textContent = cpuLeader.name;
    const cpuBadge = document.getElementById("cpu-skill-badge");
    cpuBadge.textContent = cpuLeader.badge;
    cpuBadge.className = `badge ${cpuLeader.badgeClass}`;
    const cpuHpPct = `${Math.max(0, (cpu.hp / cpu.maxHp) * 100)}%`;
    document.getElementById("cpu-hp-bar").style.width = cpuHpPct;
    const cpuDelay = document.getElementById("cpu-hp-delay");
    if (cpuDelay) cpuDelay.style.width = cpuHpPct;
    document.getElementById("cpu-hp-text").textContent = `${cpu.hp} / ${cpu.maxHp}`;

    document.getElementById("cpu-shield").textContent = cpu.shield;
    const cpuShieldBadge = document.getElementById("cpu-shield-badge");
    if (cpuShieldBadge) {
      cpuShieldBadge.classList.toggle("has-shield", cpu.shield > 0);
      cpuShieldBadge.classList.toggle("is-zero", cpu.shield <= 0);
    }

    document.getElementById("cpu-mana").textContent = `${cpu.mana}/${cpu.maxMana}`;
    const cpuManaBadge = document.getElementById("cpu-mana-badge");
    if (cpuManaBadge) {
      cpuManaBadge.classList.toggle("has-mana", cpu.mana > 0);
      cpuManaBadge.classList.toggle("is-empty", cpu.mana <= 0);
    }
    document.getElementById("cpu-hand-count").textContent = cpu.hand.length;

    const cpuSkillDesc = document.getElementById("cpu-skill-desc");
    if (cpuSkillDesc) {
      cpuSkillDesc.textContent = `${cpuLeader.skillName}（${cpuLeader.desc}）`;
    }
    const cpuSkillIcon = document.getElementById("cpu-skill-icon");
    if (cpuSkillIcon) {
      cpuSkillIcon.classList.remove("is-passive", "is-heroPower", "is-ultimate");
      cpuSkillIcon.classList.add(`is-${cpuLeader.skillType}`);
    }
    renderCpuHandFan(cpu.hand.length);
    renderLeaderTrait("cpu-trait-strip", "cpu-trait-text", cpuLeader);
    renderStatusBar("cpu-status-bar", cpu);
  
    //update player panel
    const playerLeader = getEffectiveLeader(player);
    document.getElementById("player-name").textContent = playerLeader.name;
    const playerBadge = document.getElementById("player-skill-badge");
    if (playerBadge) {
      playerBadge.textContent = playerLeader.badge;
      playerBadge.className = `badge ${playerLeader.badgeClass}`;
    }
    const playerHpPct = `${Math.max(0, (player.hp / player.maxHp) * 100)}%`;
    document.getElementById("player-hp-bar").style.width = playerHpPct;
    const playerDelay = document.getElementById("player-hp-delay");
    if (playerDelay) playerDelay.style.width = playerHpPct;
    document.getElementById("player-hp-text").textContent = `${player.hp} / ${player.maxHp}`;

    document.getElementById("player-shield").textContent = player.shield;
    const playerShieldBadge = document.getElementById("player-shield-badge");
    if (playerShieldBadge) {
      playerShieldBadge.classList.toggle("has-shield", player.shield > 0);
      playerShieldBadge.classList.toggle("is-zero", player.shield <= 0);
    }

    document.getElementById("player-mana").textContent = `${player.mana}/${player.maxMana}`;
    const playerManaBadge = document.getElementById("player-mana-badge");
    if (playerManaBadge) {
      playerManaBadge.classList.toggle("has-mana", player.mana > 0);
      playerManaBadge.classList.toggle("is-empty", player.mana <= 0);
    }
    renderLeaderTrait("player-trait-strip", "player-trait-text", playerLeader);
    renderStatusBar("player-status-bar", player);

    //たいが覚醒オーラ＆ホルモンマナオーラ
    [["player", player], ["cpu", cpu]].forEach(([key, actorObj]) => {
      const avEl = document.getElementById(`${key}-avatar`);
      if (avEl) {
        const bonus = getTaigaAttackBonus(actorObj);
        avEl.classList.toggle("taiga-aura-1", bonus === 1);
        avEl.classList.toggle("taiga-aura-2", bonus >= 2);
      }
      const manaBadgeEl = document.getElementById(`${key}-mana-badge`);
      if (manaBadgeEl) {
        manaBadgeEl.classList.toggle("horumon-mana-aura", actorObj.leader.id === "horumon");
      }
    });

    //update skill and end-turn buttons
    const skillBtn = document.getElementById("skill-btn");
    skillBtn.classList.remove("is-passive");
    if (playerLeader.image) {
      skillBtn.style.setProperty("--skill-bg-img", `url("${playerLeader.image}")`);
    } else {
      skillBtn.style.setProperty("--skill-bg-img", "none");
    }

    if (playerLeader.skillType === "passive") {
      skillBtn.innerHTML = `<span class="big-skill-title">パッシブ</span><span class="big-skill-sub">${playerLeader.skillName}</span>`;
      skillBtn.disabled = false;
      skillBtn.classList.add("is-passive");
    } else if (playerLeader.skillType === "heroPower") {
      skillBtn.innerHTML = `<span class="big-skill-title">ヒロパ(${playerLeader.skillCost})</span><span class="big-skill-sub">${playerLeader.skillName}</span>`;
      skillBtn.disabled =
        state.current !== "player" || state.busy || state.over ||
        player.skillUsedThisTurn || player.mana < playerLeader.skillCost;
      } else {
        const title = player.ultimateCooldown > 0 ? `あと${player.ultimateCooldown}T` : "必殺技";
        skillBtn.innerHTML = `<span class="big-skill-title">${title}</span><span class="big-skill-sub">${playerLeader.skillName}</span>`;
        skillBtn.disabled =
          state.current !== "player" || state.busy || state.over ||
          player.ultimateCooldown > 0 || player.mana < playerLeader.skillCost;
      }
    document.getElementById("end-turn-btn").disabled =
      state.current !== "player" || state.busy || state.over;
  
    //update field card display
    const fieldEl = document.getElementById("field-card-display");
    if (fieldEl) {
      if (state.field) {
        fieldEl.className = "field-card-v2";
        const thumbHtml = state.field.image
          ? `<img src="${state.field.image}" alt="${state.field.name}" />`
          : (state.field.emoji || "🏫");
        document.getElementById("field-thumb").innerHTML = thumbHtml;
        document.getElementById("field-name").textContent = state.field.name;
        document.getElementById("field-desc").textContent = state.field.short || state.field.desc;
      } else {
        fieldEl.className = "field-card-v2 empty";
        document.getElementById("field-thumb").textContent = "🏫";
        document.getElementById("field-name").textContent = "放課後の教室";
        document.getElementById("field-desc").textContent = "効果なし";
      }
    }
  
    //render trap slots and played card piles
    renderTrapSlots("cpu-traps", cpu.traps, false);
    renderTrapSlots("player-traps", player.traps, true);
    renderPlayedPile("cpu");
    renderPlayedPile("player");
  
    //render player hand（DOMを再利用してSafariの白チラつきを防止）
    const handEl = document.getElementById("player-hand") || document.querySelector(".hand-area");
    if (!handEl) return;
    const totalCards = player.hand.length;
    const mid = (totalCards - 1) / 2;
    const typeLabelMap = {
      action: "アクション",
      trap: "トラップ",
      field: "フィールド"
    };

    const existingMap = new Map();
    Array.from(handEl.children).forEach(el => {
      if (el.dataset.uid) existingMap.set(el.dataset.uid, el);
    });

    const nextUids = new Set(player.hand.map(c => String(c.uid)));
    existingMap.forEach((el, uid) => {
      if (!nextUids.has(uid)) el.remove();
    });

    player.hand.forEach((card, idx) => {
      const uidStr = String(card.uid);
      const cost = getCardCost("player", card);
      const playable = canPlayerPlayCard(card, cost);
      const isHangoverFailed = isFailedByHangover(player, card);
      const drawnOrder = recentPlayerDrawn.get(card.uid);
      const isJustDrawn = drawnOrder !== undefined;

      let div = existingMap.get(uidStr);
      if (!div) {
        div = document.createElement("div");
        div.dataset.uid = uidStr;
        const thumbHtml = card.image
          ? `<img src="${card.image}" alt="${card.name}" />`
          : (card.emoji || "🃏");
        div.innerHTML = `
          <div class="card-v3-head">
            <div class="card-cost"></div>
            <div class="card-v3-type">${typeLabelMap[card.type] || ""}</div>
          </div>
          <div class="card-thumb">${thumbHtml}</div>
          <div class="card-name">${card.name}</div>
          <div class="card-short">${card.short}</div>
          <div class="hangover-fail-stamp" style="display:none;">🍺 失敗</div>
        `;
      }

      div.className = `card card-v3 type-${card.type}${playable ? " playable" : " disabled"}${isHangoverFailed ? " hangover-failed" : ""}${isJustDrawn ? " just-drawn" : ""}`;

      const angle = totalCards > 1 ? (idx - mid) * 3.2 : 0;
      const offsetY = Math.abs(idx - mid) * 3.5;
      div.style.setProperty("--fan-angle", `${angle}deg`);
      div.style.setProperty("--fan-y", `${offsetY}px`);

      if (isJustDrawn) {
        div.style.animationDelay = `${drawnOrder * 80}ms`;
        div.addEventListener("animationend", () => {
          div.classList.remove("just-drawn");
        }, { once: true });
      }

      const costEl = div.querySelector(".card-cost");
      if (costEl) {
        costEl.textContent = cost;
        costEl.classList.toggle("is-discounted", cost < card.cost);
        costEl.classList.toggle("is-increased", cost > card.cost);
      }
      const failStamp = div.querySelector(".hangover-fail-stamp");
      if (failStamp) {
        failStamp.style.display = isHangoverFailed ? "" : "none";
      }

      div.onclick = () => openCardModal(idx);
      handEl.appendChild(div);
    });
  }
  
  function renderAvatar(el, leader) {
    if (!el || !leader) return;
    const key = leader.image || leader.emoji || leader.name;
    if (el.dataset.renderedAvatar === key) return;
    el.dataset.renderedAvatar = key;
    if (leader.image) {
      const fallback = leader.emoji || leader.name.slice(0, 1);
      el.innerHTML = `<img src="${leader.image}" alt="${leader.name}" onerror="this.parentElement.textContent='${fallback}'" />`;
    } else {
      el.textContent = leader.emoji || leader.name.slice(0, 1);
    }
  }
  
  function renderCpuHandFan(count) {
    const fan = document.getElementById("cpu-hand-fan");
    if (!fan) return;
    fan.innerHTML = "";
    const visible = Math.min(count, 7);
    const mid = (visible - 1) / 2;
    for (let cardIdx = 0; cardIdx < visible; cardIdx++) {
      const card = document.createElement("div");
      const isNewest = cpuJustDrew && cardIdx === visible - 1;
      card.className = `cpu-back-card${isNewest ? " cpu-just-drawn" : ""}`;
      const angle = (cardIdx - mid) * 7;
      const offsetY = Math.abs(cardIdx - mid) * 2.5;
      card.style.transform = `rotate(${angle}deg) translateY(${offsetY}px)`;
      card.innerHTML = `<span>プリ</span>`;
      fan.appendChild(card);
    }
  }
  
  function renderTrapSlots(elId, traps, isPlayer = false) {
    const el = document.getElementById(elId);
    if (!el) return;
    el.innerHTML = "";
    const maxSlots = (typeof GAME_CONFIG !== "undefined" && GAME_CONFIG.maxTraps) ? GAME_CONFIG.maxTraps : 2;
  
    for (let slotIdx = 0; slotIdx < maxSlots; slotIdx++) {
      const card = traps[slotIdx];
      if (!card) {
        const empty = document.createElement("div");
        empty.className = "trap-card-empty";
        empty.textContent = isPlayer ? "TRAP" : "";
        el.appendChild(empty);
        continue;
      }
  
      if (!isPlayer) {
        const slot = document.createElement("div");
        slot.className = "trap-card-back";
        slot.innerHTML = `<span>?</span>`;
        el.appendChild(slot);
        continue;
      }
  
      const slot = document.createElement("button");
      slot.type = "button";
      slot.className = "trap-card-own";
      const thumbHtml = card.image
        ? `<img src="${card.image}" alt="${card.name}" />`
        : (card.emoji || "🪤");
        slot.innerHTML = `
        <div class="trap-card-art">${thumbHtml}</div>
        <div class="trap-card-name">${card.name}</div>
        <div class="trap-card-short">${card.short || card.desc || ""}</div>
      `;
      slot.onclick = () => openTrapPreviewModal(card);
      el.appendChild(slot);
    }
  }
  
  function setCardModalHintVisible(visible) {
    const modalHint = document.querySelector("#card-modal .modal-hint");
    if (modalHint) modalHint.style.display = visible ? "" : "none";
  }
  
  function openCardModal(idx) {
    const card = state.player.hand[idx];
    if (!card) return;
    isSkillConfirm = false;
    state.selectedIndex = idx;
    const cost = getCardCost("player", card);
    const canPlay = canPlayerPlayCard(card, cost);
  
    const typeLabel = card.type === "action" ? "アクション" : card.type === "trap" ? "トラップ" : "フィールド";
    document.getElementById("modal-cost").textContent = cost;
    document.getElementById("modal-type").textContent = typeLabel;
    document.getElementById("modal-art").innerHTML = card.image
      ? `<img src="${card.image}" alt="${card.name}" decoding="sync" />`
      : (card.emoji || "🃏");
      document.getElementById("modal-name").textContent = card.name;
    document.getElementById("modal-desc").textContent = card.desc;
    document.getElementById("modal-flavor").textContent = card.flavor || "";
    setModalDamagePreview(getCardDamagePreviewText(card));
  
    const playBtn = document.getElementById("modal-play-btn");
    playBtn.style.display = "";
    playBtn.textContent = "このカードを使う";
    playBtn.disabled = !canPlay;
  
    document.getElementById("modal-prev-btn").style.display = "flex";
    document.getElementById("modal-next-btn").style.display = "flex";
    document.getElementById("modal-prev-btn").disabled = idx <= 0;
    document.getElementById("modal-next-btn").disabled = idx >= state.player.hand.length - 1;
    setCardModalHintVisible(true);
    document.getElementById("card-modal").style.display = "flex";
  }
  
  function openSkillConfirmModal() {
    const player = state.player;
    if (!player) return;
    const leader = getEffectiveLeader(player);
  
    state.selectedIndex = null;
    const isPassive = leader.skillType === "passive";
    isSkillConfirm = !isPassive;
  
    const canUse = (
      !isPassive &&
      state.current === "player" &&
      !state.busy &&
      !state.over &&
      !player.skillUsedThisTurn &&
      (leader.skillType === "ultimate" ? player.ultimateCooldown <= 0 : player.skillUsesLeft > 0) &&
      player.mana >= leader.skillCost
    );
  
    const typeLabel = isPassive
      ? "パッシブ"
      : leader.skillType === "heroPower"
        ? "ヒロパ"
        : "必殺技";
  
    document.getElementById("modal-cost").textContent = isPassive ? "-" : leader.skillCost;
    document.getElementById("modal-type").textContent = typeLabel;
    document.getElementById("modal-art").innerHTML = leader.image
      ? `<img src="${leader.image}" alt="${leader.name}" />`
      : (leader.emoji || leader.name.slice(0, 1));
    document.getElementById("modal-name").textContent = leader.skillName;
    document.getElementById("modal-desc").textContent = leader.desc;
  
    let hintText = "";
    if (isPassive) {
      if (leader.id === "ruika") {
        hintText = `【常時発動】コンティニュー：${player.ruikaRevived ? "使用済み" : "未使用"}`;
      } else if (leader.id === "taiga") {
        const bonus = getTaigaAttackBonus(player); //openLeaderModal側は actor
        hintText = `【常時発動】現在の攻撃ボーナス：+${bonus}（捨札 ${state.discard.length} 枚）`;
      } else {
        hintText = "【常時発動】条件を満たすと自動で効果が発揮されます";
      }
    } else if (leader.skillType === "ultimate") {
      hintText = player.ultimateCooldown > 0
        ? `【切り札】再使用まであと ${player.ultimateCooldown} ターン`
        : "【切り札】使用可能（使用後4ターン経過で再使用可）";
    } else {
      hintText = `【毎ターン使用可能】消費マナ: ${leader.skillCost}（このターン: ${player.skillUsedThisTurn ? "使用済" : "使用可能"}）`;
    }
    document.getElementById("modal-flavor").textContent = hintText;
  
    const playBtn = document.getElementById("modal-play-btn");
    if (isPassive) {
      playBtn.style.display = "none";
    } else {
      playBtn.style.display = "";
      playBtn.textContent = "このスキルを使う";
      playBtn.disabled = !canUse;
    }
  
    document.getElementById("modal-prev-btn").style.display = "none";
    document.getElementById("modal-next-btn").style.display = "none";
    setCardModalHintVisible(false);
    setModalDamagePreview(getSkillDamagePreviewText(player, leader));
    document.getElementById("card-modal").style.display = "flex";
  }
  
  function openTrapPreviewModal(card) {
    isSkillConfirm = false;
    state.selectedIndex = null;
    document.getElementById("modal-cost").textContent = card.cost;
    document.getElementById("modal-type").textContent = "セット中のトラップ";
    document.getElementById("modal-art").innerHTML = card.image
      ? `<img src="${card.image}" alt="${card.name}" />`
      : (card.emoji || "🪤");
    document.getElementById("modal-name").textContent = card.name;
    document.getElementById("modal-desc").textContent = card.desc;
    document.getElementById("modal-flavor").textContent = card.flavor || "";
  
    document.getElementById("modal-play-btn").style.display = "none";
    document.getElementById("modal-prev-btn").style.display = "none";
    document.getElementById("modal-next-btn").style.display = "none";
    setCardModalHintVisible(false);
    setModalDamagePreview("");
    document.getElementById("card-modal").style.display = "flex";
  }
  
  function openCardPreviewModal(card, customTypeLabel = null) {
    isSkillConfirm = false;
    state.selectedIndex = null;
    const typeMap = { action: "アクション", trap: "トラップ", field: "フィールド" };
    const typeLabel = customTypeLabel || typeMap[card.type] || "カード詳細";
  
    document.getElementById("modal-cost").textContent = card.cost !== undefined ? card.cost : "-";
    document.getElementById("modal-type").textContent = typeLabel;
    const defaultEmoji = card.type === "field" ? "🏫" : card.type === "trap" ? "🪤" : "🃏";
    document.getElementById("modal-art").innerHTML = card.image
      ? `<img src="${card.image}" alt="${card.name}" />`
      : (card.emoji || defaultEmoji);
    document.getElementById("modal-name").textContent = card.name;
    document.getElementById("modal-desc").textContent = card.desc;
    document.getElementById("modal-flavor").textContent = card.flavor || "";
  
    document.getElementById("modal-play-btn").style.display = "none";
    document.getElementById("modal-prev-btn").style.display = "none";
    document.getElementById("modal-next-btn").style.display = "none";
    setCardModalHintVisible(false);
    setModalDamagePreview("");
    document.getElementById("card-modal").style.display = "flex";
  }
  
  //played card pile and turn history modal
  const playedPileState = {
    player: { all: [], current: [], prev: [], currentTurn: 0, prevTurn: 0 },
    cpu:    { all: [], current: [], prev: [], currentTurn: 0, prevTurn: 0 }
  };
  
  function resetPlayedPiles() {
    ["player", "cpu"].forEach(who => {
      playedPileState[who] = { all: [], current: [], prev: [], currentTurn: 0, prevTurn: 0 };
      renderPlayedPile(who);
    });
  }
  
  function onTurnStartPlayedPile(who) {
    const pile = playedPileState[who];
    if (pile.current.length > 0) {
      pile.prev = [...pile.current];
      pile.prevTurn = pile.currentTurn;
      pile.current = [];
    }
    pile.currentTurn = state.turn;
    renderPlayedPile(who);
  }
  
  function recordPlayedCard(who, card) {
    if (!card) return;
    const pile = playedPileState[who];
    if (!pile) return;
    if (pile.currentTurn !== state.turn) {
      if (pile.current.length > 0) {
        pile.prev = [...pile.current];
        pile.prevTurn = pile.currentTurn;
        pile.current = [];
      }
      pile.currentTurn = state.turn;
    }
    pile.all.push(card);
    pile.current.push(card);
    renderPlayedPile(who);
  }
  
  function renderPlayedPile(who) {
    const zoneId = who === "player" ? "player-played-zone" : "cpu-played-zone";
    const zoneEl = document.getElementById(zoneId);
    if (!zoneEl) return;
  
    const pile = playedPileState[who];
    const activeCount = pile.current.length > 0 ? pile.current.length : pile.prev.length;
    const pileSig = `${pile.all.length}:${activeCount}`;
    if (zoneEl.dataset.pileSig === pileSig) return;
    zoneEl.dataset.pileSig = pileSig;
    zoneEl.innerHTML = "";
  
    if (pile.all.length === 0) {
      zoneEl.innerHTML = `<div class="played-pile-empty">履歴</div>`;
      return;
    }
  
    const stack = document.createElement("div");
    stack.className = "played-pile-stack";
    stack.title = "タップしてこのターン（または直前ターン）の使用カードを確認";
  
    const maxVisible = 6;
    const startIdx = Math.max(0, pile.all.length - maxVisible);
    const visibleCards = pile.all.slice(startIdx);
  
    const scatterPattern = [
      { rot: -15, posX: -4, posY: 3 },
      { rot: 12,  posX: 4,  posY: -3 },
      { rot: -9,  posX: -3, posY: -2 },
      { rot: 16,  posX: 3,  posY: 3 },
      { rot: -12, posX: 2,  posY: -3 },
      { rot: 8,   posX: -3, posY: 2 },
      { rot: -6,  posX: 3,  posY: -1 }
    ];
  
    visibleCards.forEach((card, idx) => {
      const absIdx = startIdx + idx;
      const isTop = idx === visibleCards.length - 1;
      const pat = scatterPattern[absIdx % scatterPattern.length];
      const rot = isTop ? (pat.rot > 0 ? 4 : -4) : pat.rot;
      const offsetX = isTop ? 0 : pat.posX;
      const offsetY = isTop ? -1 : pat.posY;
  
      const cardEl = document.createElement("div");
      cardEl.className = `pile-mini-card${isTop ? " is-top" : ""}`;
      cardEl.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(${rot}deg)`;
      cardEl.style.zIndex = String(idx + 1);
  
      const artHtml = card.image
        ? `<img src="${card.image}" alt="${card.name}" />`
        : (card.emoji || "🃏");
  
      cardEl.innerHTML = `
        <div class="pile-card-art">${artHtml}</div>
        <div class="pile-card-name">${card.name}</div>
        <div class="pile-card-short">${card.short || card.desc || ""}</div>
      `;
      stack.appendChild(cardEl);
    });
  
    const badge = document.createElement("div");
    badge.className = "pile-count-badge";
    badge.textContent = `${activeCount}`;
    stack.appendChild(badge);
  
    stack.onclick = () => openPlayedHistoryModal(who);
    zoneEl.appendChild(stack);
  }
  
  function openPlayedHistoryModal(who) {
    const pile = playedPileState[who];
    const ownerName = who === "player" ? "あなた" : getOppLabel();
  
    const sections = [];
    if (pile.current.length > 0) {
      sections.push({
        label: `このターン（ターン ${pile.currentTurn}）に使ったカード`,
        cards: pile.current
      });
      if (pile.prev.length > 0) {
        sections.push({
          label: `1つ前のターン（ターン ${pile.prevTurn}）に使ったカード`,
          cards: pile.prev
        });
      }
    } else if (pile.prev.length > 0) {
      sections.push({
        label: `1つ前のターン（ターン ${pile.prevTurn}）に使ったカード`,
        cards: pile.prev
      });
    } else if (pile.all.length > 0) {
      sections.push({
        label: `直近に使ったカード`,
        cards: pile.all.slice(-4)
      });
    }
  
    if (sections.length === 0) return;
  
    let modal = document.getElementById("played-history-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "played-history-modal";
      modal.innerHTML = `
        <div class="played-history-sheet">
          <div class="played-history-header">
            <span id="played-history-title">使用カード履歴</span>
            <button type="button" id="played-history-close" class="played-history-close">✕</button>
          </div>
          <div id="played-history-body" class="played-history-body"></div>
        </div>
      `;
      (document.getElementById("app") || document.body).appendChild(modal);
  
      modal.onclick = (event) => {
        if (event.target === modal) modal.style.display = "none";
      };
      document.getElementById("played-history-close").onclick = () => {
        modal.style.display = "none";
      };
    }
  
    document.getElementById("played-history-title").textContent = `🃏 ${ownerName}の使用カード`;
    const bodyEl = document.getElementById("played-history-body");
    bodyEl.innerHTML = "";
  
    const typeMap = { action: "アクション", trap: "トラップ", field: "フィールド" };
  
    sections.forEach(sec => {
      const secWrap = document.createElement("div");
      const title = document.createElement("div");
      title.className = "played-history-turn-label";
      title.textContent = `${sec.label}（${sec.cards.length}枚）`;
      secWrap.appendChild(title);
  
      const grid = document.createElement("div");
      grid.className = "played-history-grid";
  
      sec.cards.forEach(card => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "history-card-item";
        const artHtml = card.image
          ? `<img src="${card.image}" alt="${card.name}" />`
          : (card.emoji || "🃏");
  
        btn.innerHTML = `
          <div class="history-card-top">
            <span class="history-card-cost">${card.cost !== undefined ? card.cost : "-"}</span>
            <span class="history-card-type">${typeMap[card.type] || "カード"}</span>
          </div>
          <div class="history-card-art">${artHtml}</div>
          <div class="history-card-name">${card.name}</div>
          <div class="history-card-desc">${card.desc || card.short || ""}</div>
        `;
  
        btn.onclick = () => {
          openCardPreviewModal(card, `${ownerName}が使用したカード`);
        };
        grid.appendChild(btn);
      });
  
      secWrap.appendChild(grid);
      bodyEl.appendChild(secWrap);
    });
  
    const hint = document.createElement("div");
    hint.className = "played-history-hint";
    hint.textContent = "※カードをタップすると詳細を確認できます";
    bodyEl.appendChild(hint);
  
    modal.style.display = "flex";
  }
  
  function stepModalCard(delta) {
    if (state.selectedIndex === null) return;
    const nextIdx = state.selectedIndex + delta;
    if (nextIdx < 0 || nextIdx >= state.player.hand.length) return;
    sound.playSe("button");
    openCardModal(nextIdx);
  }
  
  function closeCardModal() {
    document.getElementById("card-modal").style.display = "none";
  }
  
  function showStartIntro(playerLeader, cpuLeader, playerFirst) {
    return new Promise(resolve => {
      renderAvatar(document.getElementById("vs-player-avatar"), playerLeader);
      renderAvatar(document.getElementById("vs-cpu-avatar"), cpuLeader);
      document.getElementById("vs-player-name").textContent = playerLeader.name;
      document.getElementById("vs-cpu-name").textContent = cpuLeader.name;
      const isOnline = typeof online !== "undefined" && online.enabled;
      const oppTag = document.querySelector(".vs-right .vs-tag");
      if (oppTag) oppTag.textContent = isOnline ? "RIVAL" : "CPU";
      document.getElementById("vs-first-badge").textContent = playerFirst
        ? "✨ あなたが先攻！"
        : (isOnline ? "🔥 相手が先攻！" : "🤖 CPUが先攻！");
  
        const el = document.getElementById("start-overlay");
        el.style.display = "flex";
        sound.playSe("battle_start", () => {
          sound.startBgm();
        }, false);
        if (playerLeader?.startVoice) {
          setTimeout(() => {
            sound.playVoice(playerLeader.startVoice, "start", playerLeader.startVoiceVolume, false);
          }, 350);
        }
  
      setTimeout(() => {
        el.style.display = "none";
        resolve();
      }, 1800);
    });
  }
  
  let turnBannerTimer = null;
function showTurnBanner(who) {
  if (typeof online !== "undefined" && online.isHost()) {
    online.pushEvent("turnBanner", { who });
  }
  return new Promise(resolve => {
    const bannerEl = document.getElementById("turn-banner");
    if (!bannerEl) {
      resolve();
      return;
    }
    const mainEl = document.getElementById("turn-banner-main");
    const subEl = document.getElementById("turn-banner-sub");

    const isOnline = typeof online !== "undefined" && online.enabled;
    mainEl.textContent = who === "player" ? "YOUR TURN" : (isOnline ? "OPPONENT TURN" : "CPU TURN");
    subEl.textContent = `ターン ${state.turn}：${who === "player" ? "あなたのターン" : `${getOppLabel()}のターン`}`;

    bannerEl.classList.remove("show", "is-player", "is-cpu");
    void bannerEl.offsetWidth;
    bannerEl.classList.add("show", who === "player" ? "is-player" : "is-cpu");

    clearTimeout(turnBannerTimer);
    turnBannerTimer = setTimeout(() => {
      bannerEl.classList.remove("show");
      resolve();
    }, 950);
  });
}
  
function openLeaderModal(who) {
    const actor = state[who];
    if (!actor) return;
    const leader = getEffectiveLeader(actor);
  
    renderAvatar(document.getElementById("ld-avatar"), leader);
    document.getElementById("ld-name").textContent = `${leader.name}（${who === "player" ? "あなた" : getOppLabel()}）`;
    const badge = document.getElementById("ld-badge");
    badge.textContent = leader.badge;
    badge.className = `badge ${leader.badgeClass}`;
    document.getElementById("ld-role").textContent = leader.role || "";
    document.getElementById("ld-hp").textContent = `HP ${actor.hp} / ${actor.maxHp}（🛡️ ${actor.shield}）`;
  
    const costText = leader.skillType === "passive" ? "" : ` / コスト ${leader.skillCost}`;
    document.getElementById("ld-skill-title").textContent = `【${leader.skillName}】${costText}`;
    document.getElementById("ld-skill-desc").textContent = leader.desc;
  
    let statusText = "";
    if (leader.skillType === "ultimate") {
      statusText = actor.ultimateCooldown > 0
        ? `必殺技：あと ${actor.ultimateCooldown} ターンで再使用可`
        : "必殺技：使用可能（CT4ターン）";
    } else if (leader.skillType === "heroPower") {
      statusText = actor.skillUsedThisTurn ? "このターン：使用済み" : "このターン：使用可能";
    } else if (leader.id === "ruika") {
      statusText = actor.ruikaRevived ? "コンティニュー：使用済み" : "コンティニュー：未使用";
    } else if (leader.id === "taiga") {
        const bonus = getTaigaAttackBonus(actor);
        statusText = `現在の攻撃ボーナス：+${bonus}（捨札 ${state.discard.length} 枚）`;
      }
    document.getElementById("ld-skill-status").textContent = statusText;
  
    document.getElementById("leader-modal").style.display = "flex";
  }
  
  function closeLeaderModal() {
    document.getElementById("leader-modal").style.display = "none";
  }
  
  function setTicker(text) {
    if (
      !text.includes("最大2枚") &&
      !text.includes("攻撃カードを使えません") &&
      !text.includes("二日酔い")
    ) return;
  
    const el = document.getElementById("action-ticker");
    const div = document.createElement("div");
    div.className = "ticker-line system";
    div.textContent = text;
    el.appendChild(div);
    while (el.children.length > 4) {
      el.removeChild(el.firstChild);
    }
    el.scrollTop = el.scrollHeight;
  }
  
  function addLog(msg, cls = "") {
    if (typeof online !== "undefined" && online.isHost()) {
      online.pushEvent("log", { msg, cls });
    }
    const displayMsg = (typeof online !== "undefined" && online.enabled)
      ? msg.replace(/CPU/g, "相手")
      : msg;

    const box = document.getElementById("log-box");
    const item = document.createElement("div");
    item.className = `log-item ${cls}`;
    item.textContent = displayMsg;
    box.prepend(item);
    box.scrollTop = 0;
  
    const ticker = document.getElementById("action-ticker");
    const line = document.createElement("div");
    line.className = `ticker-line-v2 ${cls}`;
  
    const safeMsg = displayMsg
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/(あなた)/g, '<span class="log-tag-player">$1</span>')
      .replace(/(CPU|相手)/g, '<span class="log-tag-cpu">$1</span>');
  
    line.innerHTML = safeMsg;
    ticker.appendChild(line);
    while (ticker.children.length > 3) {
      ticker.removeChild(ticker.firstChild);
    }
    ticker.scrollTop = ticker.scrollHeight;
  }
  
  function spawnPopup(targetKey, text, type, syncOnline = true) {
    if (syncOnline && typeof online !== "undefined" && online.isHost()) {
      online.pushEvent("popup", { targetKey, text, type });
    }
    const anchor = document.getElementById(`${targetKey}-popup-anchor`);
    const popupDiv = document.createElement("div");
    popupDiv.className = `float-popup popup-${type}`;
    if (type === "shield") {
      const cleanText = text.replace("🛡️", "");
      popupDiv.innerHTML = `<span class="popup-shield-wrap"><img src="images/shird.png" alt="" class="popup-shield-icon" /></span><span>${cleanText}</span>`;
    } else {
      popupDiv.textContent = text;
    }
    anchor.appendChild(popupDiv);
    setTimeout(() => popupDiv.remove(), 900);
  }
  
  function shakePanel(targetKey, syncOnline = true) {
    if (syncOnline && typeof online !== "undefined" && online.isHost()) {
      online.pushEvent("shake", { targetKey });
    }
    const panel = document.getElementById(`${targetKey}-panel`);
    panel.classList.remove("shake");
    void panel.offsetWidth;
    panel.classList.add("shake");
  }
  
  let cutinTimer = null;
  async function showCutin(label, text, sub, imgPath = "", extraClass = "") {
    if (state.over) return;
    if (typeof online !== "undefined" && online.isHost()) {
      online.pushEvent("cutin", { label, text, sub, mediaPath: imgPath, extraClass });
    }
    await waitStatusToast();
    if (state.over) return;
    return new Promise(resolve => {
      const el = document.getElementById("cutin");
      el.classList.remove("cutin-taiga-max", "cutin-horumon-oten");
      if (extraClass) el.classList.add(extraClass);
      document.getElementById("cutin-label").textContent = label;
      document.getElementById("cutin-text").textContent = text;
      document.getElementById("cutin-sub").textContent = sub;
      const art = document.getElementById("cutin-art");
      if (imgPath) {
        art.innerHTML = `<img src="${imgPath}" alt="" onerror="this.style.display='none'" />`;
        art.style.display = "block";
      } else {
        art.style.display = "none";
      }
      el.style.display = "flex";
      const isGuest = typeof online !== "undefined" && online.isGuest();
      const duration = extraClass ? (isGuest ? 2000 : 2300) : (isGuest ? 1700 : 2000);
      clearTimeout(cutinTimer);
      cutinTimer = setTimeout(() => {
        el.style.display = "none";
        el.classList.remove("cutin-taiga-max", "cutin-horumon-oten");
        resolve();
      }, duration);
    });
  }

  //show played card briefly at center (tap anywhere to skip)
  function showCardSplash(who, card, syncOnline = true) {
    if (!card || state.over) return Promise.resolve();
    if (syncOnline && typeof online !== "undefined" && online.isHost()) {
      online.pushEvent("cardSplash", {
        who,
        card: {
          name: card.name || "",
          type: card.type || "action",
          cost: card.cost !== undefined ? card.cost : null,
          image: card.image || "",
          emoji: card.emoji || "🃏",
          short: card.short || card.desc || "",
          desc: card.desc || card.short || "",
          flavor: card.flavor || "",
          isTrapSet: Boolean(card.isTrapSet)
        }
      });
    } else if (!syncOnline && !card.isTrapSet && card.type === "action") {
      //ゲスト側でもアクションカード使用時に履歴の山へ追加
      recordPlayedCard(who, card);
    }

    return new Promise(resolve => {
      let overlay = document.getElementById("card-splash-overlay");
      if (!overlay) {
        overlay = document.createElement("div");
        overlay.id = "card-splash-overlay";
        document.body.appendChild(overlay);
      }

      const ownerLabel = who === "player" ? "あなたのカード" : `${getOppLabel()}のカード`;
      const artHtml = card.image
        ? `<img src="${card.image}" alt="${card.name}" />`
        : (card.emoji || "🃏");

        overlay.innerHTML = `
        <div class="card-splash-box is-${who}${card.isTrapSet ? " is-trap-set" : ""}">
          <div class="card-splash-owner">${ownerLabel}</div>
          <div class="card-splash-art">${artHtml}</div>
          <div class="card-splash-name">${card.name}</div>
          <div class="card-splash-short">${card.short || card.desc || ""}</div>
          <div class="card-splash-skip">タップでスキップ</div>
        </div>
      `;
      overlay.classList.add("is-visible");

      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        overlay.onclick = null;
        overlay.classList.remove("is-visible");
        resolve();
      };

      overlay.onclick = finish;
      const timer = setTimeout(finish, 750);
    });
  }

  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  async function runPlayerAction(actionFn) {
    if (state.busy || state.over || state.current !== "player") return;
    state.busy = true;
    render();
    try {
      await actionFn();
    } finally {
      if (!state.over && state.current === "player") {
        state.busy = false;
        render();
      }
      if (typeof online !== "undefined" && online.isHost()) {
        online.syncState();
      }
    }
  }
  
  //event bindings
  function initEvents() {
    const endTurnBtn = document.getElementById("end-turn-btn");
    if (endTurnBtn) {
      endTurnBtn.onclick = () => {
        if (state.busy || state.over || state.current !== "player") return;
        if (typeof online !== "undefined" && online.isGuest()) {
          online.sendAction("endTurn");
          return;
        }
        endTurn();
      };
    }
  
    const skillBtn = document.getElementById("skill-btn");
    if (skillBtn) {
      skillBtn.onclick = () => openSkillConfirmModal();
    }
  
    const muteBtn = document.getElementById("mute-btn");
    if (muteBtn) {
      muteBtn.onclick = () => {
        sound.muted = !sound.muted;
        const muteImg = document.getElementById("mute-btn-img");
        if (muteImg) {
          muteImg.src = sound.muted ? "images/music_off.png" : "images/music_on.png";
        }
        if (sound.bgm) {
          if (sound.muted) sound.bgm.pause();
          else sound.bgm.play().catch(() => {});
        }
      };
    }
  
    const logBtn = document.getElementById("log-btn");
    if (logBtn) {
      logBtn.onclick = () => {
        document.getElementById("log-modal").style.display = "flex";
      };
    }
  
    const logCloseBtn = document.getElementById("log-close-btn");
    if (logCloseBtn) {
      logCloseBtn.onclick = () => {
        document.getElementById("log-modal").style.display = "none";
      };
    }
  
    const resetBtn = document.getElementById("reset-btn");
    if (resetBtn) {
      resetBtn.onclick = () => {
        if (confirm("対戦を中断して最初からやり直しますか？")) {
          if (typeof online !== "undefined" && online.enabled) {
            online.leaveRoom();
          }
          location.reload();
        }
      };
    }
  
    const modalCancelBtn = document.getElementById("modal-cancel-btn");
    if (modalCancelBtn) {
      modalCancelBtn.onclick = () => closeCardModal();
    }
  
    const modalPlayBtn = document.getElementById("modal-play-btn");
    if (modalPlayBtn) {
      modalPlayBtn.onclick = () => {
        if (isSkillConfirm) {
          if (typeof online !== "undefined" && online.isGuest()) {
            closeCardModal();
            online.sendAction("useSkill");
            return;
          }
          runPlayerAction(async () => {
            closeCardModal();
            await useLeaderSkill("player");
          });
          return;
        }
        if (state.selectedIndex !== null) {
          const targetIndex = state.selectedIndex;
          const selectedCard = state.player?.hand[targetIndex];
          if (!selectedCard) return;
          const cardCost = getCardCost("player", selectedCard);
          if (!canPlayerPlayCard(selectedCard, cardCost)) return;
          if (typeof online !== "undefined" && online.isGuest()) {
            if (selectedCard.id) markCardAsUsed(selectedCard.id);
            closeCardModal();
            state.selectedIndex = null;
            online.sendAction("playCard", { handIndex: targetIndex });
            return;
          }
          runPlayerAction(() => playCard("player", targetIndex));
        }
      };
    }
  
    const modalPrevBtn = document.getElementById("modal-prev-btn");
    if (modalPrevBtn) {
      modalPrevBtn.onclick = () => stepModalCard(-1);
    }
  
    const modalNextBtn = document.getElementById("modal-next-btn");
    if (modalNextBtn) {
      modalNextBtn.onclick = () => stepModalCard(1);
    }
  
    const modalCardEl = document.getElementById("modal-card");
    let modalJustSwiped = false;
    if (modalCardEl) {
      modalCardEl.onclick = () => {
        if (modalJustSwiped) {
          modalJustSwiped = false;
          return;
        }
        if (isSkillConfirm) {
            const player = state.player;
            const effLeader = player ? getEffectiveLeader(player) : null;
            const canUse = (
              player &&
              effLeader &&
              state.current === "player" &&
              !state.busy &&
              !state.over &&
              !player.skillUsedThisTurn &&
              (effLeader.skillType === "ultimate" ? player.ultimateCooldown <= 0 : player.skillUsesLeft > 0) &&
              player.mana >= effLeader.skillCost
            );
            if (canUse) {
              if (typeof online !== "undefined" && online.isGuest()) {
                closeCardModal();
                online.sendAction("useSkill");
                return;
              }
              runPlayerAction(async () => {
                closeCardModal();
                await useLeaderSkill("player");
              });
            }
            return;
          }
          if (state.selectedIndex !== null) {
            const targetIndex = state.selectedIndex;
            const selectedCard = state.player?.hand[targetIndex];
            if (!selectedCard) return;
            const cardCost = getCardCost("player", selectedCard);
            if (!canPlayerPlayCard(selectedCard, cardCost)) return;
            if (typeof online !== "undefined" && online.isGuest()) {
              if (selectedCard.id) markCardAsUsed(selectedCard.id);
              closeCardModal();
              state.selectedIndex = null;
              online.sendAction("playCard", { handIndex: targetIndex });
              return;
            }
            runPlayerAction(() => playCard("player", targetIndex));
          }
      };
  
      let touchStartX = 0;
      modalCardEl.ontouchstart = (event) => {
        touchStartX = event.changedTouches[0].screenX;
      };
      modalCardEl.ontouchend = (event) => {
        const diffX = event.changedTouches[0].screenX - touchStartX;
        if (Math.abs(diffX) > 45) {
          modalJustSwiped = true;
          if (diffX > 0) stepModalCard(-1);
          else stepModalCard(1);
        }
      };
    }
  
    const cardModalEl = document.getElementById("card-modal");
    if (cardModalEl) {
      cardModalEl.onclick = (event) => {
        if (event.target === cardModalEl) closeCardModal();
      };
    }
  
    const ldCloseBtn = document.getElementById("leader-modal-close");
    if (ldCloseBtn) {
      ldCloseBtn.onclick = () => closeLeaderModal();
    }
  
    const leaderModalEl = document.getElementById("leader-modal");
    if (leaderModalEl) {
      leaderModalEl.onclick = (event) => {
        if (event.target === leaderModalEl) closeLeaderModal();
      };
    }
  
    const bindLeaderModal = (id, who) => {
      const el = document.getElementById(id);
      if (el) {
        el.style.cursor = "pointer";
        el.onclick = () => openLeaderModal(who);
      }
    };
    bindLeaderModal("player-avatar", "player");
    bindLeaderModal("player-name", "player");
    bindLeaderModal("cpu-avatar", "cpu");
    bindLeaderModal("cpu-name", "cpu");
  
    const fieldDisplayEl = document.getElementById("field-card-display");
    if (fieldDisplayEl) {
      fieldDisplayEl.onclick = () => {
        if (state.field) {
          openCardPreviewModal(state.field, "現在のフィールド");
        } else {
          openCardPreviewModal({
            name: "放課後の教室",
            desc: "フィールドカードを出すと場のルールが変わります（現在は通常ルール）。",
            cost: "-",
            image: "images/放課後の教室.jpg",
            emoji: "🏫",
            flavor: "いつも通りの教室。まだ波乱は起きていない。"
          }, "現在のフィールド");
        }
      };
    }

    const resultLogBtn = document.getElementById("result-log-btn");
    if (resultLogBtn) {
      resultLogBtn.onclick = () => {
        sound.playSe("button");
        document.getElementById("log-modal").style.display = "flex";
      };
    }
  
    const retryBtn = document.getElementById("result-retry-btn");
    if (retryBtn) {
      retryBtn.onclick = () => location.reload();
    }

    //ルール説明モーダルの開閉・タブ切替
    const rulesModal = document.getElementById("rules-modal");
    const openRulesModal = (defaultTab = "basic") => {
      if (!rulesModal) return;
      sound.playSe("button");
      rulesModal.querySelectorAll(".rules-tab").forEach(btn => {
        btn.classList.toggle("is-active", btn.dataset.rulesTab === defaultTab);
      });
      rulesModal.querySelectorAll(".rules-panel").forEach(panel => {
        panel.classList.toggle("is-active", panel.dataset.rulesPanel === defaultTab);
      });
      rulesModal.style.display = "flex";
    };

    const openRulesBtn = document.getElementById("open-rules-btn");
    if (openRulesBtn) openRulesBtn.onclick = () => openRulesModal("basic");

    const battleRulesBtn = document.getElementById("battle-rules-btn");
    if (battleRulesBtn) battleRulesBtn.onclick = () => openRulesModal("basic");

    const rulesCloseBtn = document.getElementById("rules-close-btn");
    if (rulesCloseBtn && rulesModal) {
      rulesCloseBtn.onclick = () => {
        sound.playSe("button");
        rulesModal.style.display = "none";
      };
    }

    if (rulesModal) {
      rulesModal.onclick = (event) => {
        if (event.target === rulesModal) rulesModal.style.display = "none";
      };
      rulesModal.querySelectorAll(".rules-tab").forEach(tabBtn => {
        tabBtn.onclick = () => {
          sound.playSe("button");
          const target = tabBtn.dataset.rulesTab;
          rulesModal.querySelectorAll(".rules-tab").forEach(b => {
            b.classList.toggle("is-active", b.dataset.rulesTab === target);
          });
          rulesModal.querySelectorAll(".rules-panel").forEach(p => {
            p.classList.toggle("is-active", p.dataset.rulesPanel === target);
          });
        };
      });
    }
  
    //カード図鑑モーダルの開閉・フィルター切替
    const dexModal = document.getElementById("dex-modal");
    const openDexBtn = document.getElementById("open-dex-btn");
    const dexCloseBtn = document.getElementById("dex-close-btn");

    if (openDexBtn) {
      openDexBtn.onclick = () => openCardDexModal("all");
    }
    if (dexCloseBtn && dexModal) {
      dexCloseBtn.onclick = () => {
        sound.playSe("button");
        dexModal.style.display = "none";
      };
    }
    if (dexModal) {
      dexModal.onclick = (event) => {
        if (event.target === dexModal) dexModal.style.display = "none";
      };
      dexModal.querySelectorAll(".dex-tab").forEach(tabBtn => {
        tabBtn.onclick = () => {
          sound.playSe("button");
          renderCardDex(tabBtn.dataset.dexFilter || "all");
        };
      });
    }

    window.addEventListener("resize", fitBattleScreen);
    window.addEventListener("orientationchange", fitBattleScreen);
    if (window.visualViewport) {
      window.visualViewport.addEventListener("resize", fitBattleScreen);
    }
  }
  
  //choose up to maxCount cards from own hand to discard (0 is allowed)
function openSelfDiscardModal(ownHand, maxCount) {
    return new Promise(resolve => {
      const pickLimit = Math.min(maxCount, ownHand.length);
      if (pickLimit <= 0) {
        resolve([]);
        return;
      }
  
      let modal = document.getElementById("discard-pick-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "discard-pick-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet">
            <div class="discard-pick-header">
              <span id="discard-pick-title">選択</span>
            </div>
            <div id="discard-pick-grid" class="discard-pick-grid"></div>
            <button type="button" id="discard-pick-confirm" class="discard-pick-confirm">決定</button>
          </div>
        `;
        document.body.appendChild(modal);
      } else if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
      }
  
      modal.style.position = "fixed";
      modal.style.inset = "0";
      modal.style.zIndex = "9999";
      modal.style.alignItems = "center";
      modal.style.justifyContent = "center";
      modal.style.background = "rgba(8, 12, 10, 0.82)";
  
      const titleEl = document.getElementById("discard-pick-title");
      const gridEl = document.getElementById("discard-pick-grid");
      const confirmBtn = document.getElementById("discard-pick-confirm");
      const selectedIndices = new Set();
  
      function updateUi() {
        titleEl.textContent = `捨てる手札を最大${pickLimit}枚選択（${selectedIndices.size}/${pickLimit}）`;
        confirmBtn.disabled = false;
        confirmBtn.textContent = selectedIndices.size === 0
          ? "捨てずに完了する"
          : `${selectedIndices.size}枚捨てて${selectedIndices.size}枚引く`;
      }
  
      gridEl.innerHTML = "";
      const typeMap = { action: "アクション", trap: "トラップ", field: "フィールド" };
  
      ownHand.forEach((cardItem, handIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "discard-pick-card";
        const artHtml = cardItem.image
          ? `<img src="${cardItem.image}" alt="${cardItem.name}" />`
          : (cardItem.emoji || "🃏");
  
        btn.innerHTML = `
          <div class="discard-pick-top">
            <span class="discard-pick-cost">${cardItem.cost}</span>
            <span class="discard-pick-type">${typeMap[cardItem.type] || ""}</span>
          </div>
          <div class="discard-pick-art">${artHtml}</div>
          <div class="discard-pick-name">${cardItem.name}</div>
          <div class="discard-pick-short">${cardItem.short || ""}</div>
        `;
  
        btn.onclick = () => {
          if (selectedIndices.has(handIdx)) {
            selectedIndices.delete(handIdx);
            btn.classList.remove("is-selected");
          } else if (selectedIndices.size < pickLimit) {
            selectedIndices.add(handIdx);
            btn.classList.add("is-selected");
          }
          updateUi();
        };
        gridEl.appendChild(btn);
      });
  
      confirmBtn.onclick = () => {
        modal.style.display = "none";
        resolve(Array.from(selectedIndices));
      };
  
      updateUi();
      modal.style.display = "flex";
    });
  }

  //choose 1 opponent trap to destroy (face-down)
function openTrapDestroyModal(oppTraps) {
    return new Promise(resolve => {
      if (oppTraps.length === 0) {
        resolve(-1);
        return;
      }
      if (oppTraps.length === 1) {
        resolve(0);
        return;
      }
  
      let modal = document.getElementById("discard-pick-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "discard-pick-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet">
            <div class="discard-pick-header">
              <span id="discard-pick-title">選択</span>
            </div>
            <div id="discard-pick-grid" class="discard-pick-grid"></div>
            <button type="button" id="discard-pick-confirm" class="discard-pick-confirm" disabled>決定</button>
          </div>
        `;
        document.body.appendChild(modal);
      } else if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
      }
  
      modal.style.position = "fixed";
      modal.style.inset = "0";
      modal.style.zIndex = "9999";
      modal.style.alignItems = "center";
      modal.style.justifyContent = "center";
      modal.style.background = "rgba(8, 12, 10, 0.82)";
  
      const titleEl = document.getElementById("discard-pick-title");
      const gridEl = document.getElementById("discard-pick-grid");
      const confirmBtn = document.getElementById("discard-pick-confirm");
      let chosenIdx = -1;
  
      function updateUi() {
        titleEl.textContent = "破壊する相手のトラップを1枚選択";
        confirmBtn.disabled = chosenIdx === -1;
        confirmBtn.textContent = chosenIdx === -1 ? "トラップを選択してください" : "選択したトラップを破壊する";
      }
  
      gridEl.innerHTML = "";
      oppTraps.forEach((_, trapIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "discard-pick-card";
        btn.innerHTML = `
          <div class="discard-pick-top">
            <span class="discard-pick-cost">?</span>
            <span class="discard-pick-type">トラップ</span>
          </div>
          <div class="discard-pick-art">🪤</div>
          <div class="discard-pick-name">伏せトラップ ${trapIdx + 1}</div>
          <div class="discard-pick-short">タップして破壊対象に選択</div>
        `;
  
        btn.onclick = () => {
          chosenIdx = trapIdx;
          gridEl.querySelectorAll(".discard-pick-card").forEach((cardBtn, btnIdx) => {
            cardBtn.classList.toggle("is-selected", btnIdx === chosenIdx);
          });
          updateUi();
        };
        gridEl.appendChild(btn);
      });
  
      confirmBtn.onclick = () => {
        if (chosenIdx === -1) return;
        modal.style.display = "none";
        resolve(chosenIdx);
      };
  
      updateUi();
      modal.style.display = "flex";
    });
  }

  //uzucha hero power: opponent chooses 1 of 3 options
//uzucha hero power: opponent chooses 1 of 3 options
function openUzuchaChoiceModal(oppHandLen) {
  return new Promise(resolve => {
    let modal = document.getElementById("uzucha-choice-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "uzucha-choice-modal";
      modal.innerHTML = `
        <div class="discard-pick-sheet uzucha-choice-sheet">
          <div class="discard-pick-header">
            <span>うづちゃ「APEX最強」：効果を選択</span>
          </div>
          <div id="uzucha-choice-list" class="uzucha-choice-list"></div>
        </div>
      `;
      document.body.appendChild(modal);
    }

    const headerEl = modal.querySelector(".discard-pick-header span");
    if (headerEl) headerEl.textContent = "うづちゃ「APEX最強」：効果を選択";

    modal.style.position = "fixed";
    modal.style.inset = "0";
    modal.style.zIndex = "9999";
    modal.style.display = "flex";
    modal.style.alignItems = "center";
    modal.style.justifyContent = "center";
    modal.style.background = "rgba(8, 12, 10, 0.82)";

    const listEl = document.getElementById("uzucha-choice-list");
    listEl.innerHTML = "";

    const discardLabel = oppHandLen === 0
      ? "手札が0枚のため選択不可"
      : oppHandLen === 1
        ? "自分の手札をランダムに1枚捨てる"
        : "自分の手札をランダムに2枚捨てる";

    const options = [
      { id: 1, title: "① 自分が4ダメージを受ける", sub: "HPまたはシールドで4ダメージを受ける", disabled: false },
      { id: 2, title: "② 自分の手札を2枚捨てる", sub: discardLabel, disabled: oppHandLen === 0 },
      { id: 3, title: "③ 相手（うづちゃ）がシールド+4", sub: "うづちゃにシールドを4付与する", disabled: false }
    ];

    options.forEach(opt => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "uzucha-choice-btn";
      btn.disabled = opt.disabled;
      btn.innerHTML = `
        <div class="uzucha-choice-title">${opt.title}</div>
        <div class="uzucha-choice-sub">${opt.sub}</div>
      `;
      btn.onclick = () => {
        if (opt.disabled) return;
        modal.style.display = "none";
        resolve(opt.id);
      };
      listEl.appendChild(btn);
    });
  });
}

  //amenbo frenzy: choose self or opponent for amenbo status
function openAmenboTargetModal() {
    return new Promise(resolve => {
      let modal = document.getElementById("uzucha-choice-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "uzucha-choice-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet uzucha-choice-sheet">
            <div class="discard-pick-header">
              <span id="uzucha-choice-header">選択</span>
            </div>
            <div id="uzucha-choice-list" class="uzucha-choice-list"></div>
          </div>
        `;
        document.body.appendChild(modal);
      }
  
      const headerEl = modal.querySelector(".discard-pick-header span");
      if (headerEl) headerEl.textContent = "あめんぼの狂乱：対象を選択";
  
      modal.style.position = "fixed";
      modal.style.inset = "0";
      modal.style.zIndex = "9999";
      modal.style.display = "flex";
      modal.style.alignItems = "center";
      modal.style.justifyContent = "center";
      modal.style.background = "rgba(8, 12, 10, 0.82)";
  
      const listEl = document.getElementById("uzucha-choice-list");
      listEl.innerHTML = "";
  
      const options = [
        { key: "player", title: "自分に「あめんぼ化現象」を付与", sub: "2ターン：自分の攻撃+2・被ダメ+2" },
        { key: "cpu", title: "相手に「あめんぼ化現象」を付与", sub: "2ターン：相手の攻撃+2・被ダメ+2" }
      ];
  
      options.forEach(opt => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "uzucha-choice-btn";
        btn.innerHTML = `
          <div class="uzucha-choice-title">${opt.title}</div>
          <div class="uzucha-choice-sub">${opt.sub}</div>
        `;
        btn.onclick = () => {
          modal.style.display = "none";
          resolve(opt.key);
        };
        listEl.appendChild(btn);
      });
    });
  }

  //amenbo hero power: choose whether to inflict amenbo status on opponent
  function openAmenboStatusChoiceModal() {
    return new Promise(resolve => {
      let modal = document.getElementById("uzucha-choice-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "uzucha-choice-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet uzucha-choice-sheet">
            <div class="discard-pick-header">
              <span>選択</span>
            </div>
            <div id="uzucha-choice-list" class="uzucha-choice-list"></div>
          </div>
        `;
        document.body.appendChild(modal);
      }

      const headerEl = modal.querySelector(".discard-pick-header span");
      if (headerEl) headerEl.textContent = "でかいケツで解決！：あめんぼ化を付与する？";

      modal.style.position = "fixed";
      modal.style.inset = "0";
      modal.style.zIndex = "9999";
      modal.style.display = "flex";
      modal.style.alignItems = "center";
      modal.style.justifyContent = "center";
      modal.style.background = "rgba(8, 12, 10, 0.82)";

      const listEl = document.getElementById("uzucha-choice-list");
      listEl.innerHTML = "";

      const options = [
        { val: true,  title: "① 相手を「あめんぼ化現象」にする", sub: "2ターン：相手の攻撃+2・被ダメ+2" },
        { val: false, title: "② 付与しない", sub: "あめんぼ化現象を付与せず、シールド効果のみ発動" }
      ];

      options.forEach(opt => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "uzucha-choice-btn";
        btn.innerHTML = `
          <div class="uzucha-choice-title">${opt.title}</div>
          <div class="uzucha-choice-sub">${opt.sub}</div>
        `;
        btn.onclick = () => {
          modal.style.display = "none";
          resolve(opt.val);
        };
        listEl.appendChild(btn);
      });
    });
  }

  //choose 1 card from top 5 of deck
function openDeckScryModal(candidates) {
    return new Promise(resolve => {
      if (!candidates || candidates.length === 0) {
        resolve(0);
        return;
      }
  
      let modal = document.getElementById("discard-pick-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "discard-pick-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet">
            <div class="discard-pick-header">
              <span id="discard-pick-title">選択</span>
            </div>
            <div id="discard-pick-grid" class="discard-pick-grid"></div>
            <button type="button" id="discard-pick-confirm" class="discard-pick-confirm" disabled>決定</button>
          </div>
        `;
        document.body.appendChild(modal);
      } else if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
      }
  
      modal.style.position = "fixed";
      modal.style.inset = "0";
      modal.style.zIndex = "9999";
      modal.style.alignItems = "center";
      modal.style.justifyContent = "center";
      modal.style.background = "rgba(8, 12, 10, 0.82)";
  
      const titleEl = document.getElementById("discard-pick-title");
      const gridEl = document.getElementById("discard-pick-grid");
      const confirmBtn = document.getElementById("discard-pick-confirm");
      let chosenIdx = -1;
  
      function updateUi() {
        titleEl.textContent = `山札の上から${candidates.length}枚：手札に加える1枚を選択`;
        confirmBtn.disabled = chosenIdx === -1;
        confirmBtn.textContent = chosenIdx === -1 ? "カードを1枚選択してください" : "選択したカードを手札に加える";
      }
  
      gridEl.innerHTML = "";
      const typeMap = { action: "アクション", trap: "トラップ", field: "フィールド" };
  
      candidates.forEach((cardItem, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "discard-pick-card";
        const artHtml = cardItem.image
          ? `<img src="${cardItem.image}" alt="${cardItem.name}" />`
          : (cardItem.emoji || "🃏");
  
        btn.innerHTML = `
          <div class="discard-pick-top">
            <span class="discard-pick-cost">${cardItem.cost}</span>
            <span class="discard-pick-type">${typeMap[cardItem.type] || ""}</span>
          </div>
          <div class="discard-pick-art">${artHtml}</div>
          <div class="discard-pick-name">${cardItem.name}</div>
          <div class="discard-pick-short">${cardItem.short || ""}</div>
        `;
  
        btn.onclick = () => {
          chosenIdx = idx;
          gridEl.querySelectorAll(".discard-pick-card").forEach((cardBtn, btnIdx) => {
            cardBtn.classList.toggle("is-selected", btnIdx === chosenIdx);
          });
          updateUi();
        };
        gridEl.appendChild(btn);
      });
  
      confirmBtn.onclick = () => {
        if (chosenIdx === -1) return;
        modal.style.display = "none";
        resolve(chosenIdx);
      };
  
      updateUi();
      modal.style.display = "flex";
    });
  }

  //りむちの寝返り: choose 1 card from opponent's hand to steal
  function openStealHandModal(oppHand) {
    return new Promise(resolve => {
      if (!oppHand || oppHand.length === 0) {
        resolve(-1);
        return;
      }

      let modal = document.getElementById("discard-pick-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "discard-pick-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet">
            <div class="discard-pick-header">
              <span id="discard-pick-title">選択</span>
            </div>
            <div id="discard-pick-grid" class="discard-pick-grid"></div>
            <button type="button" id="discard-pick-confirm" class="discard-pick-confirm" disabled>決定</button>
          </div>
        `;
        document.body.appendChild(modal);
      } else if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
      }

      modal.style.position = "fixed";
      modal.style.inset = "0";
      modal.style.zIndex = "9999";
      modal.style.alignItems = "center";
      modal.style.justifyContent = "center";
      modal.style.background = "rgba(8, 12, 10, 0.82)";

      const titleEl = document.getElementById("discard-pick-title");
      const gridEl = document.getElementById("discard-pick-grid");
      const confirmBtn = document.getElementById("discard-pick-confirm");
      let chosenIdx = -1;

      function updateUi() {
        titleEl.textContent = "相手の手札から奪うカードを1枚選択";
        confirmBtn.disabled = chosenIdx === -1;
        confirmBtn.textContent = chosenIdx === -1 ? "カードを1枚選択してください" : "選択したカードを奪う";
      }

      gridEl.innerHTML = "";
      const typeMap = { action: "アクション", trap: "トラップ", field: "フィールド" };

      oppHand.forEach((cardItem, handIdx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "discard-pick-card";
        const artHtml = cardItem.image
          ? `<img src="${cardItem.image}" alt="${cardItem.name}" />`
          : (cardItem.emoji || "🃏");

        btn.innerHTML = `
          <div class="discard-pick-top">
            <span class="discard-pick-cost">${cardItem.cost}</span>
            <span class="discard-pick-type">${typeMap[cardItem.type] || ""}</span>
          </div>
          <div class="discard-pick-art">${artHtml}</div>
          <div class="discard-pick-name">${cardItem.name}</div>
          <div class="discard-pick-short">${cardItem.short || ""}</div>
        `;

        btn.onclick = () => {
          chosenIdx = handIdx;
          gridEl.querySelectorAll(".discard-pick-card").forEach((cardBtn, btnIdx) => {
            cardBtn.classList.toggle("is-selected", btnIdx === chosenIdx);
          });
          updateUi();
        };
        gridEl.appendChild(btn);
      });

      confirmBtn.onclick = () => {
        if (chosenIdx === -1) return;
        modal.style.display = "none";
        resolve(chosenIdx);
      };

      updateUi();
      modal.style.display = "flex";
    });
  }

  //もうあの人1人でよくないですか？: choose any number of cost>=3 cards to discard
  function openHighCostDiscardModal(ownHand, minCost = 3, dmgPerCard = 4) {
    return new Promise(resolve => {
      const eligible = ownHand
        .map((cardItem, handIdx) => ({ cardItem, handIdx }))
        .filter(item => item.cardItem.cost >= minCost);

      if (eligible.length === 0) {
        resolve([]);
        return;
      }

      let modal = document.getElementById("discard-pick-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "discard-pick-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet">
            <div class="discard-pick-header">
              <span id="discard-pick-title">選択</span>
            </div>
            <div id="discard-pick-grid" class="discard-pick-grid"></div>
            <button type="button" id="discard-pick-confirm" class="discard-pick-confirm">決定</button>
          </div>
        `;
        document.body.appendChild(modal);
      } else if (modal.parentElement !== document.body) {
        document.body.appendChild(modal);
      }

      modal.style.position = "fixed";
      modal.style.inset = "0";
      modal.style.zIndex = "9999";
      modal.style.alignItems = "center";
      modal.style.justifyContent = "center";
      modal.style.background = "rgba(8, 12, 10, 0.82)";

      const titleEl = document.getElementById("discard-pick-title");
      const gridEl = document.getElementById("discard-pick-grid");
      const confirmBtn = document.getElementById("discard-pick-confirm");
      const selectedIndices = new Set();

      function updateUi() {
        titleEl.textContent = `捨てるコスト${minCost}以上のカードを選択（${selectedIndices.size}枚）`;
        confirmBtn.disabled = false;
        confirmBtn.textContent = selectedIndices.size === 0
          ? "捨てずに完了する"
          : `${selectedIndices.size}枚捨てて${selectedIndices.size * dmgPerCard}ダメージ`;
      }

      gridEl.innerHTML = "";
      const typeMap = { action: "アクション", trap: "トラップ", field: "フィールド" };

      eligible.forEach(({ cardItem, handIdx }) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "discard-pick-card";
        const artHtml = cardItem.image
          ? `<img src="${cardItem.image}" alt="${cardItem.name}" />`
          : (cardItem.emoji || "🃏");

        btn.innerHTML = `
          <div class="discard-pick-top">
            <span class="discard-pick-cost">${cardItem.cost}</span>
            <span class="discard-pick-type">${typeMap[cardItem.type] || ""}</span>
          </div>
          <div class="discard-pick-art">${artHtml}</div>
          <div class="discard-pick-name">${cardItem.name}</div>
          <div class="discard-pick-short">${cardItem.short || ""}</div>
        `;

        btn.onclick = () => {
          if (selectedIndices.has(handIdx)) {
            selectedIndices.delete(handIdx);
            btn.classList.remove("is-selected");
          } else {
            selectedIndices.add(handIdx);
            btn.classList.add("is-selected");
          }
          updateUi();
        };
        gridEl.appendChild(btn);
      });

      confirmBtn.onclick = () => {
        modal.style.display = "none";
        resolve(Array.from(selectedIndices));
      };

      updateUi();
      modal.style.display = "flex";
    });
  }

  //rimuchi hero power: opponent chooses how to soothe rimuchi
  function openRimuchiChoiceModal(oppHandLen) {
    return new Promise(resolve => {
      let modal = document.getElementById("uzucha-choice-modal");
      if (!modal) {
        modal = document.createElement("div");
        modal.id = "uzucha-choice-modal";
        modal.innerHTML = `
          <div class="discard-pick-sheet uzucha-choice-sheet">
            <div class="discard-pick-header">
              <span>りむちが泣き出した！どうやってあやす？</span>
            </div>
            <div id="uzucha-choice-list" class="uzucha-choice-list"></div>
          </div>
        `;
        document.body.appendChild(modal);
      }

      const headerEl = modal.querySelector(".discard-pick-header span");
      if (headerEl) headerEl.textContent = "りむちが泣き出した！どうやってあやす？";

      modal.style.position = "fixed";
      modal.style.inset = "0";
      modal.style.zIndex = "9999";
      modal.style.display = "flex";
      modal.style.alignItems = "center";
      modal.style.justifyContent = "center";
      modal.style.background = "rgba(8, 12, 10, 0.82)";

      const listEl = document.getElementById("uzucha-choice-list");
      listEl.innerHTML = "";

      const options = [
        {
          id: 1,
          title: "① 手札を1枚あげる（ランダム）",
          sub: oppHandLen === 0 ? "手札が0枚のため選択不可" : "自分の手札からランダムに1枚りむちへ渡す",
          disabled: oppHandLen === 0
        },
        {
          id: 2,
          title: "② りむちのHPを3回復してあやす",
          sub: "りむちのHPを3回復させる",
          disabled: false
        }
      ];

      options.forEach(opt => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "uzucha-choice-btn";
        btn.disabled = opt.disabled;
        btn.innerHTML = `
          <div class="uzucha-choice-title">${opt.title}</div>
          <div class="uzucha-choice-sub">${opt.sub}</div>
        `;
        btn.onclick = () => {
          if (opt.disabled) return;
          modal.style.display = "none";
          resolve(opt.id);
        };
        listEl.appendChild(btn);
      });
    });
  }

  //カード本体とボタンの間に予想ダメージを表示
  function setModalDamagePreview(text) {
    let slot = document.getElementById("modal-dmg-preview-slot");
    if (!slot) {
      const controls = document.querySelector("#card-modal .modal-controls");
      if (!controls || !controls.parentElement) return;
      slot = document.createElement("div");
      slot.id = "modal-dmg-preview-slot";
      slot.className = "modal-dmg-preview";
      controls.parentElement.insertBefore(slot, controls);
    }
    if (text) {
      slot.textContent = text;
      slot.style.display = "block";
    } else {
      slot.textContent = "";
      slot.style.display = "none";
    }
  }

  //全攻撃カードの予想ダメージを計算
  function getCardDamagePreviewText(card) {
    if (!card || card.type !== "action" || !card.effect || !state.player || !state.cpu) return "";
    const actor = state.player;
    const opp = state.cpu;
    const eff = card.effect;
    const atkBonus = getAttackBonus("player");
    const minus = actor.damageDealtMinusThisTurn || 0;
    const dbl = actor.doubleDamageThisTurn ? 2 : 1;
    const applyHitMod = (raw) => Math.max(0, raw * dbl - minus);

    const wholeCardBonus =
      (actor.statuses.amenbo > 0 ? 2 : 0) +
      (opp.statuses.amenbo > 0 ? 2 : 0) +
      getTaigaAttackBonus(actor) +
      (actor.kurotoMode && actor.kurotoNextAttackPlus3 ? 3 : 0);

    const isDoubleTrigger =
      (actor.doubleNextLowCost && card.cost <= 2 && !eff.doubleNextLowCost) ||
      (state.field?.fieldEffect === "firstActionDouble" && !actor.firstActionDoubledThisTurn);
    const repeatSuffix = isDoubleTrigger ? " ×2回発動" : "";

    let minTotal = null;
    let maxTotal = null;
    let note = "";

    if (eff.damagePerCardPlayed) {
      const cnt = (actor.cardsPlayedThisTurn || 0) + 1;
      const dmg = applyHitMod(cnt * eff.damagePerCardPlayed + atkBonus + wholeCardBonus);
      minTotal = maxTotal = dmg;
      note = `（計${cnt}枚目）`;
    } else if (eff.damage) {
      let base = eff.damage;
      if (eff.statusBonusDamage && hasAnyStatus(opp)) base = eff.statusBonusDamage;
      if (eff.comebackDamage && actor.hp < opp.hp) base = eff.comebackDamage;
      if (eff.bullyBonus && actor.hp > opp.hp) base += eff.bullyBonus;
      const minDmg = applyHitMod(base + atkBonus + wholeCardBonus);
      const maxDmg = eff.chanceBonusDamage
        ? applyHitMod(base + eff.chanceBonusDamage.amount + atkBonus + wholeCardBonus)
        : minDmg;
      minTotal = minDmg;
      maxTotal = maxDmg;
    } else if (eff.multiDamage) {
      let hits = eff.multiDamage.hits;
      if (eff.amenboExtraHits && actor.statuses.amenbo > 0) hits += eff.amenboExtraHits;
      let sum = 0;
      for (let i = 0; i < hits; i++) {
        sum += applyHitMod(eff.multiDamage.amount + atkBonus + (i === 0 ? wholeCardBonus : 0));
      }
      minTotal = maxTotal = sum;
      note = `（${hits}ヒット）`;
    } else if (eff.randomMultiDamage) {
      const calcHits = (h) => {
        let s = 0;
        for (let i = 0; i < h; i++) {
          s += applyHitMod(eff.randomMultiDamage.amount + atkBonus + (i === 0 ? wholeCardBonus : 0));
        }
        return s;
      };
      minTotal = calcHits(eff.randomMultiDamage.minHits);
      maxTotal = calcHits(eff.randomMultiDamage.maxHits);
      note = `（${eff.randomMultiDamage.minHits}〜${eff.randomMultiDamage.maxHits}ヒット）`;
    } else if (eff.randomDamage) {
      minTotal = applyHitMod(eff.randomDamage.min + atkBonus + wholeCardBonus);
      maxTotal = applyHitMod(eff.randomDamage.max + atkBonus + wholeCardBonus);
    } else if (eff.pierceDamage) {
      minTotal = maxTotal = applyHitMod(eff.pierceDamage + atkBonus + wholeCardBonus);
      note = "（盾無視）";
    } else if (eff.spendAllManaDamage) {
      const spent = Math.max(getCardCost("player", card), actor.mana);
      minTotal = maxTotal = applyHitMod(spent * eff.spendAllManaDamage + atkBonus + wholeCardBonus);
      note = `（消費マナ${spent}）`;
    } else if (eff.absorbBoard) {
      const destroyed = (state.field ? 1 : 0) + opp.traps.length;
      minTotal = maxTotal = destroyed > 0 ? applyHitMod(destroyed * 3) : 0;
      note = `（対象${destroyed}枚）`;
    } else if (eff.wipeAllBoard) {
      const destroyed = (state.field ? 1 : 0) + opp.traps.length + actor.traps.length;
      minTotal = maxTotal = destroyed > 0 ? applyHitMod(destroyed * 2) : 0;
      note = `（対象${destroyed}枚）`;
    } else if (eff.yamikiOrPierceDamage && opp.statuses.yamiki) {
      minTotal = maxTotal = applyHitMod(eff.yamikiOrPierceDamage);
      note = "（盾無視）";
    } else if (eff.copySelfStatusesOrDrawDmg && !hasAnyStatus(actor)) {
      minTotal = maxTotal = applyHitMod(2);
    }

    if (minTotal === null) return "";
    const dmgStr = minTotal === maxTotal ? `${minTotal}` : `${minTotal}〜${maxTotal}`;
    return `💥 予想ダメージ：${dmgStr}${note}${repeatSuffix}`;
  }

  //ダメージ系リーダースキルの予想ダメージを計算
  function getSkillDamagePreviewText(actor, leader) {
    if (!actor || !leader || !state.cpu) return "";
    const opp = state.cpu;
    const minus = actor.damageDealtMinusThisTurn || 0;
    const dbl = actor.doubleDamageThisTurn ? 2 : 1;
    const applyHitMod = (raw) => Math.max(0, raw * dbl - minus);

    if (leader.id === "fire") {
      const extra = hasAnyStatus(opp) ? 1 : 0;
      const minH = 3 + extra;
      const maxH = 4 + extra;
      const firstBonus =
        getAttackBonus("player") +
        (actor.statuses.amenbo > 0 ? 2 : 0) +
        (opp.statuses.amenbo > 0 ? 2 : 0);
      const calcHits = (h) => {
        let s = 0;
        for (let i = 0; i < h; i++) s += applyHitMod(1 + (i === 0 ? firstBonus : 0));
        return s;
      };
      return `💥 予想ダメージ：${calcHits(minH)}〜${calcHits(maxH)}（${minH}〜${maxH}ヒット）`;
    }
    if (leader.id === "kyabana") {
      return `💥 予想ダメージ：${applyHitMod(4)}`;
    }
    if (leader.id === "renzan") {
      return `💥 予想ダメージ：${applyHitMod(6)}`;
    }
    if (leader.id === "amenbo" && actor.shield >= 5) {
      const drop = actor.shield;
      return `💥 ケツドロップ予想ダメージ：${applyHitMod(drop)}（盾${drop}消費）`;
    }
    if (leader.id === "uzucha") {
      return `💥 予想ダメージ：${applyHitMod(4)}（相手が①を選択時）`;
    }
    return "";
  }

  //カード図鑑：使用済みカードIDをlocalStorageで管理
  const USED_CARDS_STORAGE_KEY = "puripuri_used_cards_v1";

  function getUsedCardIds() {
    try {
      const raw = localStorage.getItem(USED_CARDS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return new Set(Array.isArray(parsed) ? parsed : []);
    } catch (_) {
      return new Set();
    }
  }

  function markCardAsUsed(cardId) {
    if (!cardId) return;
    const used = getUsedCardIds();
    if (used.has(cardId)) return;
    used.add(cardId);
    try {
      localStorage.setItem(USED_CARDS_STORAGE_KEY, JSON.stringify(Array.from(used)));
    } catch (_) {}
  }

  function openCardDexModal(filterType = "all") {
    const dexModal = document.getElementById("dex-modal");
    if (!dexModal) return;
    sound.playSe("button");
    renderCardDex(filterType);
    dexModal.style.display = "flex";
  }

  function renderCardDex(filterType = "all") {
    const dexModal = document.getElementById("dex-modal");
    const gridEl = document.getElementById("dex-grid");
    const progressEl = document.getElementById("dex-progress");
    if (!dexModal || !gridEl || typeof CARD_TEMPLATES === "undefined") return;

    dexModal.querySelectorAll(".dex-tab").forEach(btn => {
      btn.classList.toggle("is-active", btn.dataset.dexFilter === filterType);
    });

    const usedIds = getUsedCardIds();
    const totalCount = CARD_TEMPLATES.length;
    const unlockedCount = CARD_TEMPLATES.filter(c => usedIds.has(c.id)).length;
    if (progressEl) {
      progressEl.textContent = `${unlockedCount} / ${totalCount}`;
    }

    const filtered = CARD_TEMPLATES.filter(c => filterType === "all" || c.type === filterType);
    const typeMap = { action: "アクション", trap: "トラップ", field: "フィールド" };

    gridEl.innerHTML = "";
    filtered.forEach(card => {
      const unlocked = usedIds.has(card.id);
      const item = document.createElement("button");
      item.type = "button";
      item.className = `dex-card type-${card.type}${unlocked ? " is-unlocked" : " is-locked"}`;

      if (unlocked) {
        const artHtml = card.image
          ? `<img src="${card.image}" alt="${card.name}" loading="lazy" />`
          : `<span>${card.emoji || "🃏"}</span>`;
        item.innerHTML = `
          <div class="dex-card-top">
            <span class="dex-card-cost">${card.cost}</span>
            <span class="dex-card-type">${typeMap[card.type] || ""}</span>
          </div>
          <div class="dex-card-art">${artHtml}</div>
          <div class="dex-card-name">${card.name}</div>
        `;
        item.onclick = () => {
          sound.playSe("button");
          openCardPreviewModal(card, `カード図鑑（${typeMap[card.type] || ""}）`);
        };
      } else {
        item.disabled = true;
        item.innerHTML = `
          <div class="dex-card-top">
            <span class="dex-card-cost">?</span>
            <span class="dex-card-type">${typeMap[card.type] || ""}</span>
          </div>
          <div class="dex-card-art is-locked-art">
            <img src="images/card-back.png" alt="未開放" loading="lazy" />
          </div>
          <div class="dex-card-name">？？？</div>
        `;
      }

      gridEl.appendChild(item);
    });
  }

  //400px軽量化済み画像をブラウザキャッシュへ少しずつ先読み（配列保持しないので省メモリ）
  function preloadAllGameImages() {
    const urls = new Set(["images/card-back.png"]);
    if (typeof LEADERS !== "undefined") {
      LEADERS.forEach(l => {
        if (l.image) urls.add(l.image);
      });
    }
    if (typeof CARD_TEMPLATES !== "undefined") {
      CARD_TEMPLATES.forEach(c => {
        if (c.image) urls.add(c.image);
      });
    }
    const list = Array.from(urls);
    let idx = 0;
    const loadNextBatch = () => {
      const end = Math.min(idx + 6, list.length);
      for (; idx < end; idx++) {
        const img = new Image();
        img.src = list[idx];
      }
      if (idx < list.length) {
        setTimeout(loadNextBatch, 120);
      }
    };
    loadNextBatch();
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.addEventListener("pointerdown", () => sound.unlock(), { once: true });
    initEvents();
    if (typeof initSelectScreen === "function") {
      initSelectScreen();
    }
    //タイトル画面の初期描画を邪魔しないよう少し遅らせてプリロード開始
    setTimeout(preloadAllGameImages, 300);

    //PWA用 Service Worker 登録（HTTPS環境でのみ動作）
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    }
  });