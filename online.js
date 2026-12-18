//online manager (firebase realtime database - compat sdk)
const firebaseConfig = {
    apiKey: "AIzaSyD_EjvNZahXVBppJBJ1ui0V3Sai-_jkx-4",
    authDomain: "puripuri-card-battle.firebaseapp.com",
    databaseURL: "https://puripuri-card-battle-default-rtdb.asia-southeast1.firebasedatabase.app",
    projectId: "puripuri-card-battle",
    storageBucket: "puripuri-card-battle.firebasestorage.app",
    messagingSenderId: "323630470039",
    appId: "1:323630470039:web:1b5bcd28468a407cebead2",
    measurementId: "G-NDTZ0FV2GL"
  };
  
  const online = {
    db: null,
    enabled: false,
    role: null,      //"host" or "guest"
    roomCode: null,
    roomRef: null,
    statusListener: null,
  
    init() {
      if (this.db) return true;
      if (typeof firebase === "undefined") {
        alert("Firebaseの読み込みに失敗しました。ネット接続を確認してください。");
        return false;
      }
      if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
      }
      this.db = firebase.database();
      return true;
    },
  
    normalizeCode(raw) {
      return String(raw || "").trim().replace(/[.#$[\]/]/g, "");
    },
  
    setLobbyStatus(msg, isError = false) {
      const el = document.getElementById("online-status-msg");
      if (!el) return;
      el.textContent = msg;
      el.classList.toggle("is-error", isError);
    },
  
    async createRoom(rawCode) {
      if (!this.init()) return;
      const code = this.normalizeCode(rawCode);
      if (!code) {
        this.setLobbyStatus("合言葉を入力してください。", true);
        return;
      }
  
      this.leaveRoom();
      const ref = this.db.ref(`rooms/${code}`);
  
      try {
        const snap = await ref.once("value");
        if (snap.exists() && snap.val().status === "playing") {
          this.setLobbyStatus("その合言葉は現在対戦中です。別の合言葉にしてください。", true);
          return;
        }
  
        this.enabled = true;
        this.role = "host";
        this.roomCode = code;
        this.roomRef = ref;
  
        await ref.set({
          status: "waiting",
          createdAt: Date.now(),
          host: { joined: true, leaderId: null, ready: false },
          guest: { joined: false, leaderId: null, ready: false }
        });
  
        //remove room if host closes tab while waiting
        ref.onDisconnect().remove();
  
        this.setLobbyStatus(`部屋「${code}」を作成しました！相手の入室を待っています...`);
        this.watchRoom();
      } catch (err) {
        console.error(err);
        this.setLobbyStatus("部屋の作成に失敗しました。", true);
      }
    },
  
    async joinRoom(rawCode) {
      if (!this.init()) return;
      const code = this.normalizeCode(rawCode);
      if (!code) {
        this.setLobbyStatus("合言葉を入力してください。", true);
        return;
      }
  
      this.leaveRoom();
      const ref = this.db.ref(`rooms/${code}`);
  
      try {
        const snap = await ref.once("value");
        if (!snap.exists()) {
          this.setLobbyStatus(`部屋「${code}」が見つかりません。`, true);
          return;
        }
        const data = snap.val();
        if (data.status !== "waiting" || data.guest?.joined) {
          this.setLobbyStatus("その部屋は満員か、すでに対戦が始まっています。", true);
          return;
        }
  
        this.enabled = true;
        this.role = "guest";
        this.roomCode = code;
        this.roomRef = ref;
  
        await ref.child("guest").update({ joined: true, ready: false });
        await ref.update({ status: "selecting" });
  
        ref.child("guest/joined").onDisconnect().set(false);
  
        this.setLobbyStatus(`部屋「${code}」に入室しました！リーダー選択へ進みます...`);
        this.watchRoom();
      } catch (err) {
        console.error(err);
        this.setLobbyStatus("入室に失敗しました。", true);
      }
    },
  
    enterLeaderSelect() {
      const titleView = document.getElementById("title-mode-view");
      const lobbyView = document.getElementById("online-lobby-view");
      const typeView = document.getElementById("type-select-view");
      const leaderView = document.getElementById("leader-select-view");
      const typeNavBar = document.getElementById("type-nav-bar");
      const subtitle = document.querySelector("#select-screen .subtitle");
  
      if (titleView) titleView.style.display = "none";
      if (lobbyView) lobbyView.style.display = "none";
      if (leaderView) leaderView.style.display = "none";
      if (typeView) typeView.style.display = "flex";
      if (typeNavBar) typeNavBar.style.display = "none";
      if (subtitle) {
        subtitle.textContent = `🌐 部屋「${this.roomCode}」マッチング成立！使うリーダーを選ぼう！`;
      }
    },
    
      async selectLeader(leader) {
        if (!this.roomRef || !this.role || !leader) return;
        const typeView = document.getElementById("type-select-view");
        const leaderView = document.getElementById("leader-select-view");
        const lobbyView = document.getElementById("online-lobby-view");
    
        //show waiting message in lobby view
        if (typeView) typeView.style.display = "none";
        if (leaderView) leaderView.style.display = "none";
        if (lobbyView) lobbyView.style.display = "flex";
        this.setLobbyStatus(`「${leader.name}」を選択しました！相手の選択を待っています...`);
    
        try {
          await this.roomRef.child(this.role).update({
            leaderId: leader.id,
            ready: true
          });
        } catch (err) {
          console.error(err);
          this.setLobbyStatus("リーダー選択の送信に失敗しました。", true);
        }
      },
    
      watchRoom() {
        if (!this.roomRef) return;
        let enteredSelect = false;
        let startedBattle = false;
    
        this.statusListener = this.roomRef.on("value", snap => {
          const data = snap.val();
          if (!data) {
            if (this.enabled) {
              if (startedBattle && typeof state !== "undefined" && !state.over) {
                this.handleOpponentDisconnect("ホストが退室したため、対戦を終了しました。");
              } else {
                this.setLobbyStatus("ホストが退出したため部屋が解散されました。", true);
              }
              this.resetLocalState();
            }
            return;
          }

          //対戦中にゲストが退室（切断）した場合、ホスト側でゲーム終了
          if (
            this.role === "host" &&
            startedBattle &&
            data.status === "playing" &&
            data.guest?.joined === false &&
            typeof state !== "undefined" &&
            !state.over
          ) {
            this.handleOpponentDisconnect("相手が退室したため、対戦を終了しました。");
            return;
          }
    
          //1. both players joined -> move to leader select
          if (data.status === "selecting" && !enteredSelect) {
            enteredSelect = true;
            this.enterLeaderSelect();
          }
    
          //2. host starts battle once both players are ready
          if (
            this.role === "host" &&
            data.status === "selecting" &&
            data.host?.ready &&
            data.guest?.ready &&
            data.host?.leaderId &&
            data.guest?.leaderId
          ) {
            const firstRole = Math.random() < 0.5 ? "host" : "guest";
            this.roomRef.update({
              status: "playing",
              firstRole
            });
          }
    
          //3. both players enter battle screen
          if (data.status === "playing" && !startedBattle && data.host?.leaderId && data.guest?.leaderId) {
            startedBattle = true;
            if (typeof startOnlineGame === "function") {
              startOnlineGame(data.host.leaderId, data.guest.leaderId, data.firstRole || "host");
            }
          }
        });
      },
    
      leaveRoom() {
        if (this.roomRef && this.statusListener) {
          this.roomRef.off("value", this.statusListener);
        }
        if (this.roomRef && this.role === "host") {
          this.roomRef.remove().catch(() => {});
        } else if (this.roomRef && this.role === "guest") {
          this.roomRef.child("guest").update({ joined: false }).catch(() => {});
        }
        const openOnlineBtn = document.getElementById("open-online-btn");
        if (openOnlineBtn) openOnlineBtn.style.display = "";
        this.resetLocalState();
      },

      isHost() {
        return this.enabled && this.role === "host";
      },
    
      isGuest() {
        return this.enabled && this.role === "guest";
      },
    
      //sanitize participant for firebase (remove Infinity/undefined)
      packParticipant(p) {
        if (!p) return null;
        return {
          leaderId: p.leader.id,
          hp: p.hp,
          maxHp: p.maxHp,
          shield: p.shield,
          mana: p.mana,
          maxMana: p.maxMana,
          hand: p.hand || [],
          traps: p.traps || [],
          skillUsedThisTurn: Boolean(p.skillUsedThisTurn),
          skillUsesLeft: p.skillUsesLeft === Infinity ? -1 : p.skillUsesLeft,
          ultimateCooldown: p.ultimateCooldown || 0,
          ruikaRevived: Boolean(p.ruikaRevived),
          kurotoMode: Boolean(p.kurotoMode),
          kurotoNextAttackPlus3: Boolean(p.kurotoNextAttackPlus3),
          attackLockedThisTurn: Boolean(p.attackLockedThisTurn),
          turnAttackBonus: p.turnAttackBonus || 0,
          turnAllCostMinus: p.turnAllCostMinus || 0,
          nextCardCostMinus: p.nextCardCostMinus || 0,
          damageDealtMinusThisTurn: p.damageDealtMinusThisTurn || 0,
          turnCostPlus: p.turnCostPlus || 0,
          cardsPlayedThisTurn: p.cardsPlayedThisTurn || 0,
          doubleDamageThisTurn: Boolean(p.doubleDamageThisTurn),
          doubleNextLowCost: Boolean(p.doubleNextLowCost),
          firstActionDoubledThisTurn: Boolean(p.firstActionDoubledThisTurn),
          taigaFirstAttackUsedThisTurn: Boolean(p.taigaFirstAttackUsedThisTurn),
          statuses: {
            yamiki: Boolean(p.statuses?.yamiki),
            amenbo: p.statuses?.amenbo || 0,
            hangover: p.statuses?.hangover
              ? {
                  turnsStarted: p.statuses.hangover.turnsStarted || 0,
                  failedUids: p.statuses.hangover.failedUids || []
                }
              : null
          }
        };
      },
    
      unpackParticipant(raw) {
        if (!raw) return null;
        const leader = LEADERS.find(l => l.id === raw.leaderId) || LEADERS[0];
        const base = createParticipant(leader);
        return {
          ...base,
          hp: raw.hp ?? leader.hp,
          maxHp: raw.maxHp ?? leader.hp,
          shield: raw.shield || 0,
          mana: raw.mana || 0,
          maxMana: raw.maxMana || 0,
          hand: Array.isArray(raw.hand) ? raw.hand : [],
          traps: Array.isArray(raw.traps) ? raw.traps : [],
          skillUsedThisTurn: Boolean(raw.skillUsedThisTurn),
          skillUsesLeft: raw.skillUsesLeft === -1 ? Infinity : (raw.skillUsesLeft ?? 0),
          ultimateCooldown: raw.ultimateCooldown || 0,
          ruikaRevived: Boolean(raw.ruikaRevived),
          kurotoMode: Boolean(raw.kurotoMode),
          kurotoNextAttackPlus3: Boolean(raw.kurotoNextAttackPlus3),
          attackLockedThisTurn: Boolean(raw.attackLockedThisTurn),
          turnAttackBonus: raw.turnAttackBonus || 0,
          turnAllCostMinus: raw.turnAllCostMinus || 0,
          nextCardCostMinus: raw.nextCardCostMinus || 0,
          damageDealtMinusThisTurn: raw.damageDealtMinusThisTurn || 0,
          turnCostPlus: raw.turnCostPlus || 0,
          cardsPlayedThisTurn: raw.cardsPlayedThisTurn || 0,
          doubleDamageThisTurn: Boolean(raw.doubleDamageThisTurn),
          doubleNextLowCost: Boolean(raw.doubleNextLowCost),
          firstActionDoubledThisTurn: Boolean(raw.firstActionDoubledThisTurn),
          taigaFirstAttackUsedThisTurn: Boolean(raw.taigaFirstAttackUsedThisTurn),
          statuses: {
            yamiki: Boolean(raw.statuses?.yamiki),
            amenbo: raw.statuses?.amenbo || 0,
            hangover: raw.statuses?.hangover
              ? {
                  turnsStarted: raw.statuses.hangover.turnsStarted || 0,
                  failedUids: Array.isArray(raw.statuses.hangover.failedUids)
                    ? raw.statuses.hangover.failedUids
                    : []
                }
              : null
          }
        };
      },
    
      //host pushes current board state to firebase
      syncState(winnerRole = null) {
        if (!this.isHost() || !this.roomRef) return;
        const payload = {
          turn: state.turn,
          firstPlayer: state.firstPlayer, //host perspective: "player"=host, "cpu"=guest
          current: state.current,
          deckCount: state.deck.length,
          discardCount: state.discard.length,
          field: state.field || null,
          over: Boolean(state.over),
          winnerRole: winnerRole || null,
          host: this.packParticipant(state.player),
          guest: this.packParticipant(state.cpu),
          updatedAt: Date.now()
        };
        const safePayload = JSON.parse(JSON.stringify(payload));
        this.roomRef.child("battleState").set(safePayload).catch(console.error);
      },
    
      //guest sends action request to host
      sendAction(type, data = {}) {
        if (!this.isGuest() || !this.roomRef) return;
        state.busy = true;
        render();
        this.roomRef.child("guestAction").set({
          id: Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          type,
          ...data
        }).catch(console.error);
      },
    
      //host pushes ui/audio events (cutin, se, log, turnBanner) to guest
      pushEvent(type, payload = {}) {
        if (!this.isHost() || !this.roomRef) return;
        const safePayload = JSON.parse(JSON.stringify(payload || {}));
        this.roomRef.child("events").push({
          type,
          payload: safePayload,
          ts: Date.now()
        }).catch(console.error);
      },
    
      //host asks guest to answer a choice modal and awaits response
      requestGuestChoice(modalType, payload = {}) {
        if (!this.isHost() || !this.roomRef) return Promise.resolve(null);
        const reqId = Date.now() + "_" + Math.random().toString(36).slice(2, 6);
        const promptRef = this.roomRef.child("guestPrompt");
        const responseRef = this.roomRef.child("guestResponse");
        const safePayload = JSON.parse(JSON.stringify(payload || {}));
    
        return new Promise(resolve => {
          const onResp = snap => {
            const val = snap.val();
            if (!val || val.reqId !== reqId) return;
            responseRef.off("value", onResp);
            promptRef.remove().catch(() => {});
            responseRef.remove().catch(() => {});
            resolve(val.result);
          };
          responseRef.on("value", onResp);
          promptRef.set({ reqId, modalType, payload: safePayload }).catch(console.error);
        });
      },

      //start listeners once battle begins
      startBattleSync() {
        if (!this.roomRef) return;
    
        if (this.isHost()) {
          //host listens for guest actions
          this.roomRef.child("guestAction").on("value", async snap => {
            const act = snap.val();
            if (!act || !act.type) return;
            await this.roomRef.child("guestAction").remove();
    
            if (state.over || state.current !== "cpu") {
              this.syncState();
              return;
            }
            try {
              if (act.type === "playCard" && typeof act.handIndex === "number") {
                await playCard("cpu", act.handIndex);
              } else if (act.type === "useSkill") {
                await useLeaderSkill("cpu");
              } else if (act.type === "endTurn") {
                endTurn();
                return;
              }
            } catch (err) {
              console.error("guestAction error:", err);
            } finally {
              this.syncState();
            }
          });
        } else if (this.isGuest()) {
          //guest listens for host's battleState and mirrors it
          this.roomRef.child("battleState").on("value", snap => {
            const data = snap.val();
            if (!data || !data.host || !data.guest) return;
    
            state.turn = data.turn || 1;
            state.firstPlayer = data.firstPlayer === "player" ? "cpu" : "player";
            state.current = data.current === "player" ? "cpu" : "player";
            state.field = data.field || null;
            state.deck = new Array(data.deckCount || 0).fill(null);
            state.discard = new Array(data.discardCount || 0).fill(null);
            state.player = this.unpackParticipant(data.guest);
            state.cpu = this.unpackParticipant(data.host);
            state.busy = state.current !== "player" || Boolean(data.over);
    
            renderAvatar(document.getElementById("player-avatar"), getEffectiveLeader(state.player));
            renderAvatar(document.getElementById("cpu-avatar"), getEffectiveLeader(state.cpu));
            render();
    
            if (data.over && !state.over) {
              const iWon = data.winnerRole === "guest";
              finishGame(iWon ? "player" : "cpu");
            }
          });
          //guest receives cutin, se, log, and turn banner events
      const startedAt = Date.now() - 2000;
      this.roomRef.child("events").on("child_added", snap => {
        const ev = snap.val();
        if (!ev || (ev.ts && ev.ts < startedAt)) return;
        const p = ev.payload || {};

        if (ev.type === "se" && p.key) {
          sound.playSe(p.key);
        } else if (ev.type === "voice" && p.src) {
            sound.playVoice(p.src, p.category || "action", p.volume);
          } else if (ev.type === "bgm" && p.src) {
            sound.switchBgm(p.src, p.volume, false);
          } else if (ev.type === "cardSplash" && p.card) {
            const guestWho = p.who === "player" ? "cpu" : "player";
            showCardSplash(guestWho, p.card, false);
          } else if (ev.type === "log" && p.msg) {
          //swap perspective labels for guest
          const mirroredMsg = p.msg
            .replace(/あなた/g, "__HOST__")
            .replace(/CPU/g, "あなた")
            .replace(/__HOST__/g, "相手");
          const mirroredCls = p.cls === "player" ? "cpu" : p.cls === "cpu" ? "player" : (p.cls || "");
          addLog(mirroredMsg, mirroredCls);
        } else if (ev.type === "cutin") {
          showCutin(p.label, p.text, p.sub, p.mediaPath || "", p.extraClass || "");
        } else if (ev.type === "turnBanner") {
          const guestWho = p.who === "player" ? "cpu" : "player";
          if (typeof onTurnStartPlayedPile === "function") {
            onTurnStartPlayedPile(guestWho);
          }
          showTurnBanner(guestWho);
        } else if (ev.type === "popup") {
          const guestTarget = p.targetKey === "player" ? "cpu" : "player";
          spawnPopup(guestTarget, p.text, p.type, false);
        } else if (ev.type === "shake") {
          const guestTarget = p.targetKey === "player" ? "cpu" : "player";
          shakePanel(guestTarget, false);
        } else if (ev.type === "statusToast") {
          const mirroredSub = (p.sub || "")
            .replace(/あなた/g, "__HOST__")
            .replace(/CPU/g, "あなた")
            .replace(/__HOST__/g, "相手");
          showStatusToast(p.title, mirroredSub, p.themeClass, false);
        } else if (ev.type === "pulsePanel") {
          const guestTarget = p.targetKey === "player" ? "cpu" : "player";
          pulseStatusPanel(guestTarget, p.pulseClass, false);
        }
      });

      //guest receives modal choice prompts from host
      this.roomRef.child("guestPrompt").on("value", async snap => {
        const prompt = snap.val();
        if (!prompt || !prompt.reqId) return;
        const p = prompt.payload || {};
        let result = null;

        if (prompt.modalType === "uzucha") {
          result = await openUzuchaChoiceModal(p.oppHandLen || 0);
        } else if (prompt.modalType === "handDiscard") {
          result = await openHandDiscardModal(p.oppHand || [], p.pickCount || 1);
        } else if (prompt.modalType === "trapDestroy") {
          result = await openTrapDestroyModal(p.oppTraps || []);
        } else if (prompt.modalType === "selfDiscard") {
          result = await openSelfDiscardModal(p.ownHand || [], p.maxDiscard || 1);
        } else if (prompt.modalType === "deckScry") {
          result = await openDeckScryModal(p.candidates || []);
        } else if (prompt.modalType === "amenboTarget") {
            const picked = await openAmenboTargetModal();
            //mirror back to host perspective ("player"=host, "cpu"=guest)
            result = picked === "player" ? "cpu" : "player";
          } else if (prompt.modalType === "stealHand") {
            result = await openStealHandModal(p.oppHand || []);
          } else if (prompt.modalType === "highCostDiscard") {
            result = await openHighCostDiscardModal(
              p.ownHand || [],
              p.minCost || 3,
              p.dmgPerCard || 4
            );
          } else if (prompt.modalType === "rimuchi") {
            result = await openRimuchiChoiceModal(p.oppHandLen || 0);
          } else if (prompt.modalType === "amenboStatusChoice") {
            result = await openAmenboStatusChoiceModal();
          }

        await this.roomRef.child("guestResponse").set({
          reqId: prompt.reqId,
          result
        });
      });
        }
      },
    
      //相手が退室・切断したときにゲームを終了してリザルトを表示
      handleOpponentDisconnect(reasonMsg) {
        if (typeof state === "undefined" || state.over) return;
        state.over = true;
        state.busy = true;
        if (typeof render === "function") render();
        if (typeof sound !== "undefined") {
          sound.stopBgm();
          sound.playSe("win");
        }
        const modal = document.getElementById("result-modal");
        const title = document.getElementById("result-title");
        const sub = document.getElementById("result-sub");
        if (title) {
          title.textContent = "対戦終了";
          title.style.color = "#f59e0b";
        }
        if (sub) {
          sub.textContent = reasonMsg || "相手が退室したため、対戦を終了しました。";
        }
        if (modal) {
          modal.style.display = "flex";
        }
      },

      resetLocalState() {
        this.enabled = false;
        this.role = null;
        this.roomCode = null;
        this.roomRef = null;
        this.statusListener = null;
      }
  }
  
  //bind lobby ui events
  document.addEventListener("DOMContentLoaded", () => {
    const openBtn = document.getElementById("mode-online-btn") || document.getElementById("open-online-btn");
    const backBtn = document.getElementById("online-back-btn");
    const createBtn = document.getElementById("online-create-btn");
    const joinBtn = document.getElementById("online-join-btn");
    const codeInput = document.getElementById("online-room-input");
  
    const titleView = document.getElementById("title-mode-view");
    const typeView = document.getElementById("type-select-view");
    const lobbyView = document.getElementById("online-lobby-view");
    const subtitle = document.querySelector("#select-screen .subtitle");
  
    if (openBtn && lobbyView) {
      openBtn.onclick = () => {
        if (typeof sound !== "undefined") {
          sound.init();
          sound.startTitleBgm();
          sound.playSe("button");
        }
        if (titleView) titleView.style.display = "none";
        if (typeView) typeView.style.display = "none";
        lobbyView.style.display = "flex";
        if (subtitle) subtitle.textContent = "オンライン対戦ロビー";
        online.setLobbyStatus("合言葉を決めて「部屋を作る」か「部屋に入る」を押してください。");
      };
    }
  
    if (backBtn && lobbyView) {
      backBtn.onclick = () => {
        if (typeof sound !== "undefined") sound.playSe("button");
        online.leaveRoom();
        lobbyView.style.display = "none";
        if (titleView) titleView.style.display = "flex";
        if (subtitle) subtitle.textContent = "対戦モードを選んで授業開始！";
      };
    }
  
    if (createBtn && codeInput) {
      createBtn.onclick = () => {
        if (typeof sound !== "undefined") sound.playSe("button");
        online.createRoom(codeInput.value);
      };
    }
  
    if (joinBtn && codeInput) {
      joinBtn.onclick = () => {
        if (typeof sound !== "undefined") sound.playSe("button");
        online.joinRoom(codeInput.value);
      };
    }
  });