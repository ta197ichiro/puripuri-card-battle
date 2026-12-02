// =========================================================
// 暇人のプリプリ学校 カードバトル：メインロジック
// =========================================================

// ---------------------------------------------------------
// 1. サウンド管理（sounds/ にmp3があれば再生、なければ簡易SE）
// ---------------------------------------------------------
const sound = {
    muted: false,
    bgm: null,
    audioCtx: null,
  
    initBgm() {
      if (this.bgm) return;
      this.bgm = new Audio("sounds/bgm.mp3");
      this.bgm.loop = true;
      this.bgm.volume = 0.25;
    },
  
    startBgm() {
      this.initBgm();
      if (!this.muted) {
        this.bgm.play().catch(() => {});
      }
    },
  
    playSe(type) {
      if (this.muted) return;
      const fileMap = {
        play: "sounds/se_play.mp3",
        damage: "sounds/se_damage.mp3",
        heal: "sounds/se_heal.mp3",
        shield: "sounds/se_shield.mp3",
        trap: "sounds/se_trap.mp3",
        win: "sounds/se_win.mp3"
      };
  
      const audio = new Audio(fileMap[type]);
      audio.volume = 0.5;
      audio.play().catch(() => {
        //fallback to web audio api synth se
        this.playBeep(type);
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
        if (type === "damage") {
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(180, now);
          osc.frequency.exponentialRampToValueAtTime(60, now + 0.14);
          gain.gain.setValueAtTime(0.12, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.start(now);
          osc.stop(now + 0.15);
        } else if (type === "heal" || type === "shield") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(520, now);
          osc.frequency.exponentialRampToValueAtTime(780, now + 0.14);
          gain.gain.setValueAtTime(0.1, now);
          gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
          osc.start(now);
          osc.stop(now + 0.15);
        } else if (type === "trap") {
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
  
  // ---------------------------------------------------------
  // 2. ゲーム状態
  // ---------------------------------------------------------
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
      awakened: false,
      ruikaRevived: false,
      nextTurnManaBonus: 0,
      nextTurnDrawBonus: 0,
      attackLockedThisTurn: false,
      cardsPlayedThisTurn: 0,
      turnsTaken: 0,
      playedActions: []
    };
  }
  
  // ---------------------------------------------------------
  // 3. 初期化・山札
  // ---------------------------------------------------------
  function initSelectScreen() {
    const typeView = document.getElementById("type-select-view");
    const leaderView = document.getElementById("leader-select-view");
    const typeLabel = document.getElementById("selected-type-label");
    const subtitle = document.querySelector("#select-screen .subtitle");
  
    const typeNames = {
      passive: "パッシブ",
      heroPower: "ヒロパ",
      ultimate: "必殺技"
    };
  
    function showTypeSelect() {
      typeView.style.display = "flex";
      leaderView.style.display = "none";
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
  
        //build trait strip html for leader selection banner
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
          sound.startBgm();
          sound.playSe("play");
          startGame(leader);
        };
        list.appendChild(btn);
      });
    }
  
    document.querySelectorAll(".type-choice-btn").forEach(btn => {
      btn.onclick = () => {
        sound.playSe("play");
        showLeadersByType(btn.dataset.skillType);
      };
    });
  
    document.getElementById("back-to-type-btn").onclick = () => {
      sound.playSe("play");
      showTypeSelect();
    };
  
    showTypeSelect();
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
  
  function drawCards(who, count, isEffectDraw = false) {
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
      if (actor.hand.length < GAME_CONFIG.maxHand) {
        actor.hand.push(card);
        drawn++;
      } else {
        state.discard.push(card);
        addLog(`${actor.leader.name}の手札が満杯のため「${card.name}」は破棄された。`, who);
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
  
    const pInitHand = (playerFirst ? 4 : 5) + (playerLeader.initialHandBonus || 0);
    const cInitHand = (playerFirst ? 5 : 4) + (cpuLeader.initialHandBonus || 0);
    drawCards("player", pInitHand);
    drawCards("cpu", cInitHand);
  
    document.getElementById("select-screen").style.display = "none";
    document.getElementById("battle-screen").style.display = "flex";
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
  
  // ---------------------------------------------------------
  // 4. コスト・ダメージ計算ヘルパー
  // ---------------------------------------------------------
  function getCardCost(who, card) {
    let cost = card.cost;
    if (state.field?.fieldEffect === "trapCostMinus1" && card.type === "trap") {
      cost = Math.max(0, cost - 1);
    }
    if (state.field?.fieldEffect === "allCostMinus1") {
      cost = Math.max(1, cost - 1);
    }
    return cost;
  }
  
  function isAttackCard(card) {
    if (card.type !== "action" || !card.effect) return false;
    const eff = card.effect;
    return Boolean(
      eff.damage || eff.multiDamage || eff.randomMultiDamage ||
      eff.randomDamage || eff.pierceDamage || eff.spendAllManaDamage
    );
  }
  
  function getAttackBonus(who) {
    const actor = state[who];
    let bonus = 0;
    if (actor.leader.id === "taiga") {
      if (state.discard.length >= 20) bonus += 2;
      else if (state.discard.length >= 10) bonus += 1;
    }
    if (actor.leader.id === "kyabana" && actor.awakened) {
      bonus += 2;
    }
    if (state.field?.fieldEffect === "damagePlus2") {
      bonus += 2;
    }
    return bonus;
  }
  
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  
  // ---------------------------------------------------------
  // 5. ターン進行
  // ---------------------------------------------------------
  function startTurn(who) {
    if (state.over) return;
    onTurnStartPlayedPile(who);
    state.current = who;
    state.selectedIndex = null;
    const actor = state[who];
    actor.turnsTaken++;
    actor.cardsPlayedThisTurn = 0;
    actor.attackLockedThisTurn = false;
    actor.skillUsedThisTurn = false;
    actor.playedActions = [];
  
    const manaCap = GAME_CONFIG.baseMaxMana + (actor.leader.maxManaBonus || 0);
    if (actor.leader.slowStart && actor.turnsTaken === 1) {
      actor.maxMana = 0;
      actor.mana = 0;
      addLog(`${actor.leader.name}はかめなので1ターン目マナ0！`, who);
    } else {
      actor.maxMana = Math.min(manaCap, actor.maxMana + 1);
      let startMana = actor.maxMana + actor.nextTurnManaBonus;
      if (state.field?.fieldEffect === "manaMinus1") {
        startMana = Math.max(1, startMana - 1);
      }
      actor.mana = Math.max(0, startMana);
    }
    actor.nextTurnManaBonus = 0;
  
    const turnMsg = `ターン${state.turn}：${who === "player" ? "あなた" : "CPU"}のターン`;
    addLog(`--- ${turnMsg} ---`, "system");
    setTicker(turnMsg);
    showTurnBanner(who);
  
    //draw cards at turn start
    let drawCount = 1 + actor.nextTurnDrawBonus;
    actor.nextTurnDrawBonus = 0;
    if (state.field?.fieldEffect === "extraDraw1") drawCount += 1;
    drawCards(who, drawCount);
  
    //apply turn-start field effects
    if (state.field?.fieldEffect === "regen2") {
      healActor(who, 2, false);
      addLog(`フィールド「${state.field.name}」の効果でHP+2！`, who);
    } else if (state.field?.fieldEffect === "turnShield2") {
      addShield(who, 2);
      addLog(`フィールド「${state.field.name}」の効果でシールド+2！`, who);
    }
  
    render();
  
    if (who === "cpu") {
      state.busy = true;
      setTimeout(runCpuTurn, 700);
    } else {
      state.busy = false;
    }
  }
  
  function endTurn() {
    if (state.over) return;
    //increment turn count only after the second player finishes
    if (state.current !== state.firstPlayer) state.turn++;
    const next = state.current === "player" ? "cpu" : "player";
    startTurn(next);
  }
  
  // ---------------------------------------------------------
  // 6. トラップ判定
  // ---------------------------------------------------------
  async function checkOppTraps(oppKey, triggerType, context = {}) {
    const opp = state[oppKey];
    const actorKey = oppKey === "player" ? "cpu" : "player";
    const actor = state[actorKey];
  
    const idx = opp.traps.findIndex(trapItem => {
      if (trapItem.trigger === triggerType) return true;
      if (trapItem.trigger === "onDrawOrSkill" && (triggerType === "onDraw" || triggerType === "onSkill")) return true;
      return false;
    });
    if (idx === -1) return { cancelled: false, halved: false };
  
    const trap = opp.traps.splice(idx, 1)[0];
    state.discard.push(trap);
    sound.playSe("trap");
  
    let result = { cancelled: false, halved: false };
    let subMsg = trap.short;
  
    switch (trap.id) {
      case "trap_naniwo":
        drawCards(oppKey, 2);
        subMsg = "スキルに反応！カードを2枚引いた！";
        break;
      case "trap_keiken":
        opp.nextTurnManaBonus += 2;
        subMsg = "次のターンのマナ+2！";
        break;
      case "trap_hontoni":
        healActor(oppKey, context.healAmount || 2, false);
        subMsg = `共感してHPを${context.healAmount || 2}回復！`;
        break;
      case "trap_akachan":
        addShield(oppKey, 4);
        subMsg = "シールドを4獲得！";
        break;
      case "trap_yumechi":
        drawCards(oppKey, 1);
        healActor(oppKey, 2, false);
        subMsg = "1枚ドロー＆HP+2！";
        break;
      case "trap_suzuro":
        drawCards(oppKey, 2);
        subMsg = "カードを2枚引いた！";
        break;
      case "trap_naninani":
        drawCards(oppKey, 1);
        await dealDamage(actorKey, 2, false);
        subMsg = "1枚ドロー＆相手に2ダメージ！";
        break;
      case "trap_kaisan":
        if (state.field) {
          state.discard.push(state.field);
          state.field = null;
        }
        await dealDamage(actorKey, 2, false);
        subMsg = "フィールドを即破壊＆2ダメージ！";
        break;
      case "trap_taiyaki":
        if (actor.traps.length > 0) {
          state.discard.push(actor.traps.pop());
        }
        await dealDamage(actorKey, 2, false);
        subMsg = "伏せたトラップを即破壊＆2ダメージ！";
        break;
      case "trap_nukeru":
        result.cancelled = true;
        await dealDamage(actorKey, 2, false);
        subMsg = "攻撃を無効化し、反撃2ダメージ！";
        break;
      case "trap_hiroshima":
        await dealDamage(actorKey, 4, false);
        subMsg = "広島焼き呼びに激怒！反撃4ダメージ！";
        break;
      case "trap_yousei":
        result.halved = true;
        healActor(oppKey, 3, false);
        subMsg = "ダメージ半減＆HP+3！";
        break;
      case "trap_oten":
        await dealDamage(actorKey, 3, false);
        subMsg = "2枚目のカードに反応！3ダメージ！";
        break;
      case "trap_nankashita":
        result.halved = true;
        addShield(oppKey, 3);
        subMsg = "ダメージ半減＆シールド+3！";
        break;
      case "trap_shogai":
        result.cancelled = true;
        await dealDamage(actorKey, 3, false);
        subMsg = "攻撃を無効化し、反撃3ダメージ！";
        break;
      case "trap_babubabu":
        actor.shield = 0;
        await dealDamage(actorKey, 3, false);
        subMsg = "シールドを破壊＆3ダメージ！";
        break;
      case "trap_horror":
        result.cancelled = true;
        subMsg = "5ダメージ以上の攻撃を完全無効化！";
        break;
      case "trap_btype":
        await dealDamage(actorKey, 4, false);
        await dealDamage(oppKey, 4, false);
        subMsg = "ブチギレてお互いに4ダメージ！";
        break;
      case "trap_ryunen":
        actor.nextTurnManaBonus -= 2;
        subMsg = "相手の次ターンマナを-2！";
        break;
      case "trap_flying":
        result.cancelled = true;
        drawCards(oppKey, 1);
        subMsg = "スローモーション回避！攻撃無効＆1ドロー！";
        break;
    }
  
    await showCutin("TRAP ACTIVATED!", trap.name, subMsg, trap.image);
    addLog(`トラップ「${trap.name}」発動！${subMsg}`, "trap");
    setTicker(`🪤 ${trap.name} 発動！`);
    return result;
  }
  
  // ---------------------------------------------------------
  // 7. カードプレイ処理
  // ---------------------------------------------------------
  async function playCard(who, handIndex) {
    if (state.over) return;
    const actor = state[who];
    const oppKey = who === "player" ? "cpu" : "player";
    const opp = state[oppKey];
    const card = actor.hand[handIndex];
    if (!card) return;
  
    const cost = getCardCost(who, card);
    if (actor.mana < cost) return;
    if (card.type === "trap" && actor.traps.length >= GAME_CONFIG.maxTraps) {
      setTicker("トラップは最大2枚までです！");
      return;
    }
    if (actor.attackLockedThisTurn && isAttackCard(card)) {
      setTicker("パリブのチキンの効果で、このターンは攻撃できません！");
      return;
    }
  
    closeCardModal();
    state.selectedIndex = null;
  
    //pay mana cost
    let spentMana = cost;
    actor.mana -= cost;
    if (card.effect?.spendAllManaDamage) {
      spentMana += actor.mana;
      actor.mana = 0;
    }
  
    actor.hand.splice(handIndex, 1);
    actor.cardsPlayedThisTurn++;
    sound.playSe("play");
  
    //apply card-tax field effect
    if (state.field?.fieldEffect === "cardTax1") {
      await dealDamage(who, 1, true);
      if (state.over) return;
    }
  
    //check cost >= 4 trap
    if (cost >= 4) {
      await checkOppTraps(oppKey, "onHighCost");
      if (state.over) return;
    }
  
    //check second card trap
    if (actor.cardsPlayedThisTurn === 2) {
      await checkOppTraps(oppKey, "onSecondCard");
      if (state.over) return;
    }
  
    //check any card trap
    await checkOppTraps(oppKey, "onAnyCard");
    if (state.over) return;
  
    //handle trap card placement
    if (card.type === "trap") {
      actor.traps.push(card);
      const msg = `${who === "player" ? "あなた" : "CPU"}はトラップを1枚伏せた。`;
      addLog(msg, who);
      setTicker(msg);
      await checkOppTraps(oppKey, "onTrapSet");
      render();
      return;
    }
  
    //handle field card placement
    if (card.type === "field") {
      if (state.field) state.discard.push(state.field);
      state.field = card;
      const msg = `${who === "player" ? "あなた" : "CPU"}はフィールド「${card.name}」を展開！`;
      addLog(msg, who);
      setTicker(msg);
      await checkOppTraps(oppKey, "onField");
      render();
      return;
    }
  
    //handle action card execution
    state.discard.push(card);
    actor.playedActions.push(card);
    recordPlayedCard(who, card);
    const playMsg = `${who === "player" ? "あなた" : "CPU"}は「${card.name}」を使用！`;
    addLog(playMsg, who);
    setTicker(playMsg);
  
    const eff = card.effect || {};
    const atkBonus = getAttackBonus(who);
  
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
      opp.shield = Math.max(0, opp.shield - eff.reduceShield);
    }
  
    //calculate attack hits
    let totalHits = [];
    let pierce = false;
    if (eff.damage) {
      let base = eff.damage;
      if (eff.comebackDamage && actor.hp < opp.hp) base = eff.comebackDamage;
      if (eff.bullyBonus && actor.hp > opp.hp) base += eff.bullyBonus;
      if (eff.chanceBonusDamage && Math.random() < eff.chanceBonusDamage.prob) {
        base += eff.chanceBonusDamage.amount;
        addLog("追加ダメージが発生！", who);
      }
      totalHits.push(base + atkBonus);
    } else if (eff.multiDamage) {
      for (let hitIdx = 0; hitIdx < eff.multiDamage.hits; hitIdx++) {
        totalHits.push(eff.multiDamage.amount + atkBonus);
      }
    } else if (eff.randomMultiDamage) {
      const hits = randInt(eff.randomMultiDamage.minHits, eff.randomMultiDamage.maxHits);
      for (let hitIdx = 0; hitIdx < hits; hitIdx++) {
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
  
    //resolve attack and opponent attack traps
    if (totalHits.length > 0 && !state.over) {
      const sumDmg = totalHits.reduce((acc, val) => acc + val, 0);
      let trapRes = { cancelled: false, halved: false };
  
      if (sumDmg >= 5) {
        trapRes = await checkOppTraps(oppKey, "onHeavyAttack");
      }
      if (!trapRes.cancelled && !state.over) {
        const res2 = await checkOppTraps(oppKey, "onAttack");
        trapRes.cancelled = trapRes.cancelled || res2.cancelled;
        trapRes.halved = trapRes.halved || res2.halved;
      }
  
      if (!trapRes.cancelled && !state.over) {
        for (const hit of totalHits) {
          if (state.over) break;
          const finalDmg = trapRes.halved ? Math.ceil(hit / 2) : hit;
          await dealDamage(oppKey, finalDmg, pierce);
        }
      }
    }
  
    //chance to heal opponent
    if (eff.chanceOppHeal && !state.over && Math.random() < eff.chanceOppHeal.prob) {
      healActor(oppKey, eff.chanceOppHeal.amount, false);
      addLog("特級呪物の副作用で相手のHPが2回復してしまった！", "system");
    }
  
    //self damage
    if (eff.selfDamage && !state.over) {
      await dealDamage(who, eff.selfDamage, false);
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
  
    //shield
    if (eff.shield && !state.over) {
      addShield(who, eff.shield);
      await checkOppTraps(oppKey, "onShield");
    }
  
    //draw
    if (eff.draw && !state.over) {
      drawCards(who, eff.draw, true);
      await checkOppTraps(oppKey, "onDraw");
    }
    if (eff.oppDraw && !state.over) {
      drawCards(oppKey, eff.oppDraw, true);
    }
  
    //discard opponent hand
    if (eff.oppDiscard && opp.hand.length > 0 && !state.over) {
      for (let step = 0; step < eff.oppDiscard && opp.hand.length > 0; step++) {
        const rIdx = Math.floor(Math.random() * opp.hand.length);
        const removed = opp.hand.splice(rIdx, 1)[0];
        state.discard.push(removed);
        addLog(`相手の手札「${removed.name}」を破棄させた！`, who);
      }
    }
  
    //recover cards from discard without losing them or picking self
    if (eff.recoverDiscard && state.discard.length > 0 && !state.over) {
      let recoveredCount = 0;
      for (let step = 0; step < eff.recoverDiscard; step++) {
        if (actor.hand.length >= GAME_CONFIG.maxHand) break;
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
  
    //redraw both hands
    if (eff.redrawBoth && !state.over) {
      const pLen = state.player.hand.length;
      const cLen = state.cpu.hand.length;
      state.discard.push(...state.player.hand, ...state.cpu.hand);
      state.player.hand = [];
      state.cpu.hand = [];
      drawCards("player", pLen);
      drawCards("cpu", cLen);
      addLog("お互いの手札をすべて引き直した！", "system");
    }
  
    //swap random hand card
    if (eff.swapRandomHand && actor.hand.length > 0 && opp.hand.length > 0 && !state.over) {
      const aIdx = Math.floor(Math.random() * actor.hand.length);
      const oIdx = Math.floor(Math.random() * opp.hand.length);
      const tmp = actor.hand[aIdx];
      actor.hand[aIdx] = opp.hand[oIdx];
      opp.hand[oIdx] = tmp;
      addLog("お互いの手札を1枚ランダムに交換した！", "system");
    }
  
    //next turn bonuses and attack lock
    if (eff.nextTurnMana) actor.nextTurnManaBonus += eff.nextTurnMana;
    if (eff.nextTurnDraw) actor.nextTurnDrawBonus += eff.nextTurnDraw;
    if (eff.lockAttackThisTurn) actor.attackLockedThisTurn = true;
  
    render();
  }
  
  // ---------------------------------------------------------
  // 8. リーダースキル発動
  // ---------------------------------------------------------
  async function useLeaderSkill(who) {
    if (state.over) return;
    const actor = state[who];
    const oppKey = who === "player" ? "cpu" : "player";
    const leader = actor.leader;
  
    if (leader.skillType === "passive") return;
    if (actor.skillUsedThisTurn || actor.skillUsesLeft <= 0) return;
    if (actor.mana < leader.skillCost) return;
  
    actor.mana -= leader.skillCost;
    actor.skillUsedThisTurn = true;
    actor.skillUsesLeft--;
    sound.playSe("play");
  
    if (leader.skillType === "ultimate") {
      await showCutin("ULTIMATE SKILL!", leader.skillName, leader.desc, leader.image);
    }
  
    switch (leader.id) {
      case "fire": {
        const hits = randInt(1, 3);
        addLog(`ファイアーの「数を打つ」発動！（${hits}回攻撃）`, who);
        for (let hitIdx = 0; hitIdx < hits && !state.over; hitIdx++) {
          await dealDamage(oppKey, 1, false);
        }
        break;
      }
      case "chacha":
        drawCards(who, 2);
        actor.mana += 2;
        await dealDamage(oppKey, 2, false);
        addLog("ちゃちゃの「どぱーーーー」発動！2ドロー＆マナ+2＆2ダメージ！", who);
        break;
      case "amenbo":
        addShield(who, 3);
        addLog("あめんぼの「でかいけつで解決！」発動！シールド+3！", who);
        break;
      case "kyabana":
        actor.awakened = true;
        await dealDamage(oppKey, 4, false);
        addLog("キャバナが2mの妖精に覚醒！4ダメージ＆以降ずっと攻撃+2！", who);
        break;
      case "horumon":
        if (actor.hand.length > 0) {
          const rIdx = Math.floor(Math.random() * actor.hand.length);
          state.discard.push(actor.hand.splice(rIdx, 1)[0]);
        }
        drawCards(who, 2);
        await dealDamage(oppKey, 1, false);
        addLog("ホルモンの「飽き性で横転」発動！手札入替＆1ダメージ！", who);
        break;
      case "uzucha":
        await dealDamage(oppKey, 2, true);
        addLog("うづちゃの「APEX最強」発動！シールド無視2ダメージ！", who);
        break;
      case "renzan":
        await dealDamage(oppKey, 6, false);
        actor.mana = actor.maxMana;
        if (!state.over) await dealDamage(who, 3, false);
        addLog("連山の必殺技「人生」発動！6ダメージ＆マナ全回復（自傷3）！", who);
        break;
    }
  
    if (!state.over) {
      await checkOppTraps(oppKey, "onSkill");
    }
    render();
  }
  
  // ---------------------------------------------------------
  // 9. ダメージ・回復・シールド＆ポップアップ演出
  // ---------------------------------------------------------
  async function dealDamage(targetKey, amount, pierce = false) {
    if (amount <= 0 || state.over) return;
    const target = state[targetKey];
    let remain = amount;
  
    if (!pierce && target.shield > 0) {
      const blocked = Math.min(target.shield, remain);
      target.shield -= blocked;
      remain -= blocked;
    }
  
    target.hp = Math.max(0, target.hp - remain);
    sound.playSe("damage");
    spawnPopup(targetKey, `-${amount}`, "damage");
    shakePanel(targetKey);
    addLog(`${targetKey === "player" ? "あなた" : "CPU"}に ${amount} ダメージ！（残HP: ${target.hp}）`, targetKey === "player" ? "cpu" : "player");
  
    //ruika revive passive
    if (target.hp <= 0 && target.leader.id === "ruika" && !target.ruikaRevived) {
      target.ruikaRevived = true;
      target.hp = 1;
      await showCutin("CONTINUE!", "檀黎斗神の恵みを受け取れぇ！", "HP1で耐え、さらにHPを3回復した！", target.leader.image);
      healActor(targetKey, 3, false);
      addLog("るいかはコンティニューした！", "system");
      render();
      return;
    }
  
    if (target.hp <= 0) {
      finishGame(targetKey === "cpu" ? "player" : "cpu");
      return;
    }
  
    //on-damaged leader passives
    if (target.leader.id === "aoya") {
      addShield(targetKey, 1);
    } else if (target.leader.id === "rimuchi") {
      addShield(targetKey, 2);
    }
  
    //on-damaged traps
    await checkOppTraps(targetKey, "onDamaged");
  }
  
  function healActor(targetKey, amount, isFromCard = true) {
    if (state.field?.fieldEffect === "noHeal") {
      addLog("青森県の効果で回復が無効化された！", "system");
      return 0;
    }
    const target = state[targetKey];
    let finalHeal = amount;
    if (isFromCard && target.leader.id === "aoya") {
      finalHeal = Math.max(0, finalHeal - 1);
    }
    if (finalHeal <= 0) return 0;
  
    target.hp = Math.min(target.maxHp, target.hp + finalHeal);
    sound.playSe("heal");
    spawnPopup(targetKey, `+${finalHeal}`, "heal");
    return finalHeal;
  }
  
  function addShield(targetKey, amount) {
    if (amount <= 0) return;
    state[targetKey].shield += amount;
    sound.playSe("shield");
    spawnPopup(targetKey, `🛡️+${amount}`, "shield");
  }
  
  function finishGame(winner) {
    state.over = true;
    render();
    const modal = document.getElementById("result-modal");
    const title = document.getElementById("result-title");
    const sub = document.getElementById("result-sub");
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
  
  // ---------------------------------------------------------
  // 10. CPU思考
  // ---------------------------------------------------------
  async function runCpuTurn() {
    const cpu = state.cpu;
  
    if (cpu.leader.skillType === "ultimate" && cpu.skillUsesLeft > 0 && state.turn >= 3) {
      await useLeaderSkill("cpu");
      await sleep(550);
    }
  
    let acted = true;
    while (acted && !state.over) {
      acted = false;
      const playable = cpu.hand
        .map((card, idx) => ({ card, idx, cost: getCardCost("cpu", card) }))
        .filter(entry => {
          if (entry.cost > cpu.mana) return false;
          if (entry.card.type === "trap" && cpu.traps.length >= GAME_CONFIG.maxTraps) return false;
          if (cpu.attackLockedThisTurn && isAttackCard(entry.card)) return false;
          return true;
        })
        .sort((firstEntry, secondEntry) => secondEntry.cost - firstEntry.cost);
  
      if (playable.length > 0) {
        await playCard("cpu", playable[0].idx);
        acted = true;
        await sleep(650);
      }
    }
  
    if (!state.over && cpu.leader.skillType === "heroPower" && !cpu.skillUsedThisTurn && cpu.mana >= cpu.leader.skillCost) {
      await useLeaderSkill("cpu");
      await sleep(450);
    }
  
    if (!state.over) {
      state.busy = false;
      endTurn();
    }
  }
  
  // ---------------------------------------------------------
  // 11. UI描画・モーダル・演出
  // ---------------------------------------------------------
  function canPlayerPlayCard(card, cost) {
    if (!state.player || state.current !== "player" || state.busy || state.over) return false;
    if (state.player.mana < cost) return false;
    if (card.type === "trap" && state.player.traps.length >= GAME_CONFIG.maxTraps) return false;
    if (state.player.attackLockedThisTurn && isAttackCard(card)) return false;
    return true;
  }
  
  function getLeaderTrait(leader) {
    if (!leader) return null;
    if (leader.id === "aoya") {
      return { kind: "demerit", text: "回復カードの効果-1" };
    }
    if (leader.id === "uzucha" || leader.slowStart) {
      return { kind: "demerit", text: "1ターン目マナ0" };
    }
    if (leader.id === "chacha" || leader.maxManaBonus > 0) {
      const cap = GAME_CONFIG.baseMaxMana + (leader.maxManaBonus || 0);
      return { kind: "merit", text: `最大マナ上限${cap}` };
    }
    if (leader.id === "kyabana" || leader.initialHandBonus > 0) {
      return { kind: "merit", text: `初期手札+${leader.initialHandBonus || 1}` };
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
      turnBadge.textContent = `ターン ${state.turn}（${state.current === "player" ? "あなた" : "CPU"}）`;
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
    document.getElementById("cpu-name").textContent = cpu.leader.name;
    const cBadge = document.getElementById("cpu-skill-badge");
    cBadge.textContent = cpu.leader.badge;
    cBadge.className = `badge ${cpu.leader.badgeClass}`;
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
      cpuSkillDesc.textContent = `${cpu.leader.skillName}（${cpu.leader.desc}）`;
    }
    const cpuSkillIcon = document.getElementById("cpu-skill-icon");
    if (cpuSkillIcon) {
        cpuSkillIcon.classList.remove("is-passive", "is-heroPower", "is-ultimate");
        cpuSkillIcon.classList.add(`is-${cpu.leader.skillType}`);
    }
    renderCpuHandFan(cpu.hand.length);
    //cpu-skill-descの更新付近に追加
    renderLeaderTrait("cpu-trait-strip", "cpu-trait-text", cpu.leader);
  
    //update player panel
    document.getElementById("player-name").textContent = player.leader.name;
    const pBadge = document.getElementById("player-skill-badge");
    if (pBadge) {
      pBadge.textContent = player.leader.badge;
      pBadge.className = `badge ${player.leader.badgeClass}`;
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
    //player-mana-badgeの更新付近に追加
    renderLeaderTrait("player-trait-strip", "player-trait-text", player.leader);
  
    //update skill and end-turn buttons
    const skillBtn = document.getElementById("skill-btn");
    skillBtn.classList.remove("is-passive");
    //set leader icon as skill button background
    if (player.leader.image) {
        skillBtn.style.setProperty("--skill-bg-img", `url("${player.leader.image}")`);
    } else {
        skillBtn.style.setProperty("--skill-bg-img", "none");
    }
    if (player.leader.skillType === "passive") {
        skillBtn.innerHTML = `<span class="big-skill-title">パッシブ</span><span class="big-skill-sub">${player.leader.skillName}</span>`;
        skillBtn.disabled = false;
        skillBtn.classList.add("is-passive");
    } else if (player.leader.skillType === "heroPower") {
        skillBtn.innerHTML = `<span class="big-skill-title">ヒロパ(${player.leader.skillCost})</span><span class="big-skill-sub">${player.leader.skillName}</span>`;
        skillBtn.disabled =
        state.current !== "player" || state.busy || state.over ||
        player.skillUsedThisTurn || player.mana < player.leader.skillCost;
    } else {
        const title = player.skillUsesLeft > 0 ? "必殺技" : "使用済";
        skillBtn.innerHTML = `<span class="big-skill-title">${title}</span><span class="big-skill-sub">${player.leader.skillName}</span>`;
        skillBtn.disabled =
        state.current !== "player" || state.busy || state.over ||
        player.skillUsesLeft <= 0 || player.mana < player.leader.skillCost;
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
        document.getElementById("field-desc").textContent = state.field.desc;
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
  
    //render player hand
    const handEl = document.getElementById("player-hand") || document.querySelector(".hand-area");
    if (!handEl) return;
    handEl.innerHTML = "";
    const totalCards = player.hand.length;
    const mid = (totalCards - 1) / 2;
    const typeLabelMap = {
      action: "アクション",
      trap: "トラップ",
      field: "フィールド"
    };
  
    player.hand.forEach((card, idx) => {
      const cost = getCardCost("player", card);
      const playable = canPlayerPlayCard(card, cost);
      const div = document.createElement("div");
      div.className = `card card-v3 type-${card.type}${playable ? " playable" : " disabled"}`;
  
      const angle = totalCards > 1 ? (idx - mid) * 3.2 : 0;
      const offsetY = Math.abs(idx - mid) * 3.5;
      div.style.setProperty("--fan-angle", `${angle}deg`);
      div.style.setProperty("--fan-y", `${offsetY}px`);
  
      const thumbHtml = card.image
        ? `<img src="${card.image}" alt="${card.name}" />`
        : (card.emoji || "🃏");
  
      div.innerHTML = `
        <div class="card-v3-head">
          <div class="card-cost">${cost}</div>
          <div class="card-v3-type">${typeLabelMap[card.type] || ""}</div>
        </div>
        <div class="card-thumb">${thumbHtml}</div>
        <div class="card-name">${card.name}</div>
        <div class="card-short">${card.short}</div>
      `;
      div.onclick = () => openCardModal(idx);
      handEl.appendChild(div);
    });
    fitBattleScreen();
  }
  
  function renderAvatar(el, leader) {
    if (!el || !leader) return;
    el.innerHTML = leader.image
      ? `<img src="${leader.image}" alt="${leader.name}" />`
      : (leader.emoji || leader.name.slice(0, 1));
  }
  
  function renderCpuHandFan(count) {
    const fan = document.getElementById("cpu-hand-fan");
    if (!fan) return;
    fan.innerHTML = "";
    const visible = Math.min(count, 7);
    const mid = (visible - 1) / 2;
    for (let cardIdx = 0; cardIdx < visible; cardIdx++) {
      const card = document.createElement("div");
      card.className = "cpu-back-card";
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
        <div class="trap-card-ribbon">${card.name}</div>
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
      ? `<img src="${card.image}" alt="${card.name}" />`
      : (card.emoji || "🃏");
    document.getElementById("modal-name").textContent = card.name;
    document.getElementById("modal-desc").textContent = card.desc;
    document.getElementById("modal-flavor").textContent = card.flavor || "";
  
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
    const leader = player.leader;
  
    state.selectedIndex = null;
    const isPassive = leader.skillType === "passive";
    isSkillConfirm = !isPassive;
  
    const canUse = (
      !isPassive &&
      state.current === "player" &&
      !state.busy &&
      !state.over &&
      !player.skillUsedThisTurn &&
      player.skillUsesLeft > 0 &&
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
        const bonus = state.discard.length >= 20 ? 2 : state.discard.length >= 10 ? 1 : 0;
        hintText = `【常時発動】現在の攻撃ボーナス：+${bonus}（捨札 ${state.discard.length} 枚）`;
      } else {
        hintText = "【常時発動】条件を満たすと自動で効果が発揮されます";
      }
    } else if (leader.skillType === "ultimate") {
      hintText = `【切り札】試合中1回のみ使用可能（残り ${player.skillUsesLeft} 回）`;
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
    document.getElementById("card-modal").style.display = "flex";
  }
  
  // ---------------------------------------------------------
  // 使用カードの重なりパイル ＆ ターン履歴モーダル
  // ---------------------------------------------------------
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
      { rot: -15, x: -4, y: 3 },
      { rot: 12,  x: 4,  y: -3 },
      { rot: -9,  x: -3, y: -2 },
      { rot: 16,  x: 3,  y: 3 },
      { rot: -12, x: 2,  y: -3 },
      { rot: 8,   x: -3, y: 2 },
      { rot: -6,  x: 3,  y: -1 }
    ];
  
    visibleCards.forEach((card, idx) => {
      const absIdx = startIdx + idx;
      const isTop = idx === visibleCards.length - 1;
      const pat = scatterPattern[absIdx % scatterPattern.length];
      const rot = isTop ? (pat.rot > 0 ? 4 : -4) : pat.rot;
      const tx = isTop ? 0 : pat.x;
      const ty = isTop ? -1 : pat.y;
  
      const cardEl = document.createElement("div");
      cardEl.className = `pile-mini-card${isTop ? " is-top" : ""}`;
      cardEl.style.transform = `translate(${tx}px, ${ty}px) rotate(${rot}deg)`;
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
  
    const activeCount = pile.current.length > 0 ? pile.current.length : pile.prev.length;
    const badge = document.createElement("div");
    badge.className = "pile-count-badge";
    badge.textContent = `${activeCount}`;
    stack.appendChild(badge);
  
    stack.onclick = () => openPlayedHistoryModal(who);
    zoneEl.appendChild(stack);
  }
  
  function openPlayedHistoryModal(who) {
    const pile = playedPileState[who];
    const ownerName = who === "player" ? "あなた" : "CPU";
  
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
    sound.playSe("play");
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
      document.getElementById("vs-first-badge").textContent = playerFirst
        ? "✨ あなたが先攻！"
        : "🤖 CPUが先攻！";
  
      const el = document.getElementById("start-overlay");
      el.style.display = "flex";
      sound.playSe("trap");
  
      setTimeout(() => {
        el.style.display = "none";
        resolve();
      }, 1800);
    });
  }
  
  let turnBannerTimer = null;
  function showTurnBanner(who) {
    const el = document.getElementById("turn-banner");
    if (!el) return;
    const main = document.getElementById("turn-banner-main");
    const sub = document.getElementById("turn-banner-sub");
  
    main.textContent = who === "player" ? "YOUR TURN" : "CPU TURN";
    sub.textContent = `ターン ${state.turn}：${who === "player" ? "あなたのターン" : "CPUのターン"}`;
  
    el.classList.remove("show", "is-player", "is-cpu");
    void el.offsetWidth;
    el.classList.add("show", who === "player" ? "is-player" : "is-cpu");
  
    clearTimeout(turnBannerTimer);
    turnBannerTimer = setTimeout(() => {
      el.classList.remove("show");
    }, 980);
  }
  
  function openLeaderModal(who) {
    const actor = state[who];
    if (!actor) return;
    const leader = actor.leader;
  
    renderAvatar(document.getElementById("ld-avatar"), leader);
    document.getElementById("ld-name").textContent = `${leader.name}（${who === "player" ? "あなた" : "CPU"}）`;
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
      statusText = actor.skillUsesLeft > 0 ? `必殺技：残り ${actor.skillUsesLeft} 回` : "必殺技：使用済み";
      if (leader.id === "kyabana" && actor.awakened) statusText += "（2m覚醒中：攻撃+2）";
    } else if (leader.skillType === "heroPower") {
      statusText = actor.skillUsedThisTurn ? "このターン：使用済み" : "このターン：使用可能";
    } else if (leader.id === "ruika") {
      statusText = actor.ruikaRevived ? "コンティニュー：使用済み" : "コンティニュー：未使用";
    } else if (leader.id === "taiga") {
      const bonus = state.discard.length >= 20 ? 2 : state.discard.length >= 10 ? 1 : 0;
      statusText = `現在の攻撃ボーナス：+${bonus}（捨札 ${state.discard.length} 枚）`;
    }
    document.getElementById("ld-skill-status").textContent = statusText;
  
    document.getElementById("leader-modal").style.display = "flex";
  }
  
  function closeLeaderModal() {
    document.getElementById("leader-modal").style.display = "none";
  }
  
  function setTicker(text) {
    if (!text.includes("最大2枚") && !text.includes("攻撃できません")) return;
  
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
    const box = document.getElementById("log-box");
    const item = document.createElement("div");
    item.className = `log-item ${cls}`;
    item.textContent = msg;
    box.appendChild(item);
    box.scrollTop = box.scrollHeight;
  
    const ticker = document.getElementById("action-ticker");
    const line = document.createElement("div");
    line.className = `ticker-line-v2 ${cls}`;
  
    const safeMsg = msg
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/(あなた)/g, '<span class="log-tag-player">$1</span>')
      .replace(/(CPU)/g, '<span class="log-tag-cpu">$1</span>');
  
    line.innerHTML = safeMsg;
    ticker.appendChild(line);
    while (ticker.children.length > 3) {
      ticker.removeChild(ticker.firstChild);
    }
    ticker.scrollTop = ticker.scrollHeight;
  }
  
  function spawnPopup(targetKey, text, type) {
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
  
  function shakePanel(targetKey) {
    const panel = document.getElementById(`${targetKey}-panel`);
    panel.classList.remove("shake");
    void panel.offsetWidth;
    panel.classList.add("shake");
  }
  
  function showCutin(label, text, sub, imgPath = "") {
    return new Promise(resolve => {
      const el = document.getElementById("cutin");
      document.getElementById("cutin-label").textContent = label;
      document.getElementById("cutin-text").textContent = text;
      document.getElementById("cutin-sub").textContent = sub;
      const art = document.getElementById("cutin-art");
      if (imgPath) {
        art.innerHTML = `<img src="${imgPath}" alt="" />`;
        art.style.display = "block";
      } else {
        art.style.display = "none";
      }
      el.style.display = "flex";
      setTimeout(() => {
        el.style.display = "none";
        resolve();
      }, 2000);
    });
  }
  
  function sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
  
  //guard against double triggers during animations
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
    }
  }
  
  // ---------------------------------------------------------
  // 12. イベント登録
  // ---------------------------------------------------------
  function initEvents() {
    //1. end turn button
    const endTurnBtn = document.getElementById("end-turn-btn");
    if (endTurnBtn) {
      endTurnBtn.onclick = () => {
        if (state.busy || state.over || state.current !== "player") return;
        endTurn();
      };
    }
  
    //2. leader skill button
    const skillBtn = document.getElementById("skill-btn");
    if (skillBtn) {
      skillBtn.onclick = () => openSkillConfirmModal();
    }
  
    //3. header icon buttons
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
          location.reload();
        }
      };
    }
  
    //4. card and skill confirmation modal controls
    const modalCancelBtn = document.getElementById("modal-cancel-btn");
    if (modalCancelBtn) {
      modalCancelBtn.onclick = () => closeCardModal();
    }
  
    const modalPlayBtn = document.getElementById("modal-play-btn");
    if (modalPlayBtn) {
      modalPlayBtn.onclick = () => {
        if (isSkillConfirm) {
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
  
    //activate card or skill by tapping the enlarged card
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
          const canUse = (
            player &&
            state.current === "player" &&
            !state.busy &&
            !state.over &&
            !player.skillUsedThisTurn &&
            player.skillUsesLeft > 0 &&
            player.mana >= player.leader.skillCost
          );
          if (canUse) {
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
          runPlayerAction(() => playCard("player", targetIndex));
        }
      };
  
      //swipe left or right to switch hand cards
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
  
    //close card modal on backdrop tap
    const cardModalEl = document.getElementById("card-modal");
    if (cardModalEl) {
      cardModalEl.onclick = (event) => {
        if (event.target === cardModalEl) closeCardModal();
      };
    }
  
    //5. leader detail modal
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
  
    //6. field card detail preview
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
            emoji: "🏫",
            flavor: "いつも通りの教室。まだ波乱は起きていない。"
          }, "現在のフィールド");
        }
      };
    }
  
    //7. result modal retry button
    const retryBtn = document.getElementById("result-retry-btn");
    if (retryBtn) {
      retryBtn.onclick = () => location.reload();
    }
    //refit battle screen on resize or mobile toolbar toggle
    window.addEventListener("resize", fitBattleScreen);
    window.addEventListener("orientationchange", fitBattleScreen);
    if (window.visualViewport) {
        window.visualViewport.addEventListener("resize", fitBattleScreen);
    }

  }
  
  //initialize on dom ready
  document.addEventListener("DOMContentLoaded", () => {
    initEvents();
    if (typeof initSelectScreen === "function") {
      initSelectScreen();
    }
  });