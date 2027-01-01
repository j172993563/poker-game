<template>
  <div class="container">
    <header class="topbar">
      <div class="brand"><span class="brand-mark">♠</span><div><p class="eyebrow">SOLITAIRE · MATCH FOUR</p><h1>{{ copy.title }}</h1></div></div>
      <div class="header-tools"><p class="table-note">{{ copy.subtitle }}</p><button class="language-toggle" @click="language = language === 'en' ? 'zh' : 'en'">{{ language === 'en' ? '中文' : 'English' }}</button></div>
    </header>
    <main class="main">
      <section class="game-panel">
        <div class="panel-heading">
          <div><p class="eyebrow">{{ copy.gameStatus }}</p><h2>{{ copy.table }}</h2></div>
          <div class="stats">
            <div class="stat"><span>{{ copy.elapsed }}</span><strong>{{ rules.timeStr }}<small> {{ copy.seconds }}</small></strong></div>
            <div class="stat"><span>{{ copy.remaining }}</span><strong>{{ cardDatas.leaveList.length }}<small> {{ copy.cards }}</small></strong></div>
            <div class="stat"><span>{{ copy.matchGoal }}</span><strong>{{ rules.vanishCount }}<small> {{ copy.cards }}</small></strong></div>
          </div>
        </div>
        <div class="level-select">
          <span class="level-label">{{ copy.difficulty }}</span>
          <button class="level-option" :class="{ active: selectedLevel === 'relaxed' }" @click="selectLevel('relaxed')"><span>{{ copy.relaxed }}</span><small>25 {{ copy.spaces }}</small></button>
          <button class="level-option" :class="{ active: selectedLevel === 'classic' }" @click="selectLevel('classic')"><span>{{ copy.classic }}</span><small>23 {{ copy.spaces }}</small></button>
          <button class="level-option" :class="{ active: selectedLevel === 'expert' }" @click="selectLevel('expert')"><span>{{ copy.expert }}</span><small>20 {{ copy.spaces }}</small></button>
        </div>
        <div class="operator">
          <button class="button primary" @click="init"><span>⟳</span> {{ copy.shuffle }}</button>
          <button class="button" @click="handleRandomClick">{{ copy.random }}</button>
          <button v-show="!isRandom" class="button" @click="handleAllRandomClick">{{ copy.auto }}</button>
          <button v-show="isRandom" class="button stop" @click="isRandom = false">{{ copy.stopAuto }}</button>
        <button
          v-show="!isUsingSkill"
          :disabled="rules.skill <= 0"
          class="button skill-button"
          @click="handleUseSkill"
        >
          ✦ {{ copy.clearMatch }} <span class="skill-count">{{ rules.skill }}</span>
        </button>
        <button v-show="isUsingSkill" class="button stop" @click="isUsingSkill = false">
          {{ copy.cancelSkill }}
        </button>
      </div>
      <div class="cards" ref="cards" :aria-label="copy.faceDownCards">
        <Card
          v-for="cardInfo in cardDatas.cards"
          :key="cardInfo.key"
          :value="cardInfo.value"
          :type="cardInfo.type"
          :ref="'card' + cardInfo.key"
          :color="cardInfo.color"
          :isSkill="isUsingSkill"
          :animationTime="animationTime"
          @click="handleCardClick(cardInfo)"
        />
      </div>
      </section>
    </main>
    <section class="slot-panel"><div class="slot-heading"><div><p class="eyebrow">{{ copy.openCardsLabel }}</p><h2>{{ copy.openCards }}</h2></div><span class="slot-hint">{{ copy.spaces }}: {{ levelSlots }} · {{ copy.collect }} {{ rules.vanishCount }} {{ copy.toClear }}</span></div><div class="slot"><Slot ref="slot" :cardCount="levelSlots" /></div></section>
  </div>
</template>

<script>
import Card from "./components/Card.vue";
import Slot from "./components/Slot.vue";

function getAllCards() {
  let key = 0;
  const cardType = [
    "A",
    "2",
    "3",
    "4",
    "5",
    "6",
    "7",
    "8",
    "9",
    "10",
    "J",
    "Q",
    "K",
  ];
  const shapes = ["♠", "♥", "♣", "♦"];
  const allCards = [];
  for (let i = 0; i < cardType.length; i++) {
    const num = cardType[i];
    const newType = shapes.map((shape, j) => ({
      value: shape + num,
      type: num,
      color: j % 2 ? "red" : "black",
      key: key++,
    }));
    allCards.push(...newType);
  }

  return allCards;
}

let count = {
  timer: null,
};

export default {
  name: "App",
  components: {
    Card,
    Slot,
  },
  data() {
    return {
      language: "en",
      selectedLevel: "relaxed",
      cardDatas: {
        insertSlotList: [],
        leaveList: [],
        cards: getAllCards(),
      },
      rules: {
        // 多少张牌就可以消除
        vanishCount: 4,
        timeStr: 0,
        // 技能的使用次数
        skill: 3,
      },
      isAnimation: false,
      isRandom: false,
      isUsingSkill: false,
      resizeFrame: null,
      system: {
        cardWidth: 0,
        cardHeight: 0,
        screenWidth: 0,
      },
    };
  },
  computed: {
    copy() {
      const text = {
        en: {
          title: "Card Match", subtitle: "Reveal cards and match four of a kind to clear them.",
          gameStatus: "GAME IN PROGRESS", table: "Game table", elapsed: "Time", seconds: "sec",
          remaining: "Cards left", matchGoal: "Match goal", cards: "cards", shuffle: "Reshuffle",
          random: "Reveal random", auto: "Auto reveal", stopAuto: "Stop auto", clearMatch: "Clear a rank",
          cancelSkill: "Cancel skill", faceDownCards: "Face-down cards", openCardsLabel: "YOUR OPEN CARDS",
          openCards: "Revealed cards", collect: "Match", toClear: "to clear", chooseRevealed: "Choose a revealed card first!",
          lost: "You lost", won: "You won", restart: "the game. Play again?", stopBeforeSkill: "Stop auto reveal before using the skill!",
          difficulty: "DIFFICULTY", relaxed: "Relaxed", classic: "Classic", expert: "Expert", spaces: "spaces",
        },
        zh: {
          title: "纸牌消除", subtitle: "翻开纸牌，凑齐四张相同点数即可消除。",
          gameStatus: "游戏进行中", table: "牌桌", elapsed: "用时", seconds: "秒",
          remaining: "剩余纸牌", matchGoal: "消除目标", cards: "张", shuffle: "重新洗牌",
          random: "随机翻牌", auto: "自动翻牌", stopAuto: "停止自动", clearMatch: "消除同点数",
          cancelSkill: "取消技能", faceDownCards: "未翻开的纸牌", openCardsLabel: "已翻开的纸牌",
          openCards: "已翻开的纸牌", collect: "凑齐", toClear: "张即可消除", chooseRevealed: "请先选择已翻开的牌！",
          lost: "输掉", won: "赢得", restart: "游戏，是否重新开始？", stopBeforeSkill: "正在自动翻牌，请先停止！",
          difficulty: "难度选择", relaxed: "轻松", classic: "经典", expert: "挑战", spaces: "个位置",
        },
      };
      return text[this.language];
    },
    // 动画的时长
    animationTime() {
      return this.isRandom ? 200 : 500;
    },
    levelSlots() {
      return { relaxed: 25, classic: 23, expert: 20 }[this.selectedLevel];
    },
    slot() {
      return this.$refs.slot;
    },
    isWin() {
      return (
        this.cardDatas.insertSlotList.length === 0 &&
        this.cardDatas.leaveList.length === 0
      );
    },
    isLose() {
      return this.slot.currentIndex >= this.slot.cardCount;
    },
    isFinish() {
      return this.isWin || this.isLose;
    },
  },
  mounted() {
    this.initSystemParams();
    this.setInstanceToCard();
    this.init();
    window.addEventListener("resize", this.handleResize);
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.handleResize);
    if (this.resizeFrame !== null) cancelAnimationFrame(this.resizeFrame);
  },
  methods: {
    selectLevel(level) {
      if (this.selectedLevel === level) return;
      this.selectedLevel = level;
      this.$nextTick(() => this.$nextTick(() => this.init()));
    },
    initSystemParams() {
      const cardDom = this.$refs["card0"][0]["$el"];
      this.system.cardWidth = cardDom.clientWidth;
      this.system.cardHeight = cardDom.clientHeight;
      this.system.screenWidth = this.$refs.cards.clientWidth;
    },
    handleResize() {
      if (this.resizeFrame !== null) cancelAnimationFrame(this.resizeFrame);
      this.resizeFrame = requestAnimationFrame(() => {
        this.resizeFrame = null;
        this.initSystemParams();
        this.positionRemainingCards();
        this.reSort();
      });
    },
    positionRemainingCards() {
      let rowStart = 0;
      let rowIndex = 0;
      this.cardDatas.leaveList.forEach((cardInfo, index) => {
        let left = (index - rowStart) * 25 + 10;
        if (left + this.system.cardWidth > this.system.screenWidth - 10) {
          rowStart = index;
          rowIndex++;
          left = 10;
        }
        cardInfo.inst.left = left;
        cardInfo.inst.top = 16 + (this.system.cardHeight / 2) * rowIndex;
      });
    },
    handleAllRandomClick() {
      this.isRandom = true;
      this.allRandom();
    },
    async allRandom() {
      while (this.isRandom && !this.isFinish && this.slot.currentIndex < this.slot.cardCount - 1) {
        while (this.isAnimation && this.isRandom) {
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
        if (!this.isRandom || this.isFinish || this.slot.currentIndex >= this.slot.cardCount - 1) break;

        const availableCards = this.cardDatas.leaveList.filter((card) => !card.inst.isClick);
        if (availableCards.length === 0) break;
        const index = Math.floor(Math.random() * availableCards.length);
        this.handleCardClick(availableCards[index]);

        while (this.isAnimation && this.isRandom) {
          await new Promise((resolve) => setTimeout(resolve, 50));
        }
        if (this.isRandom) await new Promise((resolve) => setTimeout(resolve, 120));
      }
      this.isRandom = false;
    },
    handleRandomClick() {
      // 已经结束游戏就直接退出
      if (this.isFinish) return;
      // 取消使用技能
      this.isUsingSkill = false;
      const { leaveList } = this.cardDatas;
      // 随机一个数字
      const currentIndex = Math.floor(Math.random() * leaveList.length);
      const currentCard = leaveList[currentIndex];
      // 判断是否已经被点击或者不存在，是则再次运行
      if (!currentCard || (currentCard && currentCard.inst.isClick)) {
        this.handleRandomClick();
      } else {
        this.handleCardClick(currentCard);
      }
    },
    usingSkill(cardInfo) {
      const cardInstance = cardInfo.inst;
      // 只能选已经被翻开过的牌
      if (!cardInstance.isClick) return alert(this.copy.chooseRevealed);
      // 遍历剩余卡片数组和已入卡槽数组，找出相同数点的牌，将牌isFinish状态设为true
      this.cardDatas.cards
        .filter((c) => c.type === cardInfo.type)
        .forEach((c) => {
          c.inst.isFinish = true;
          this.removeLeaveList(c);
          this.removeInsertSlotList(c);
        });
      this.rules.skill--;
      this.isUsingSkill = false;
      this.reSort();
    },
    removeLeaveList(cardInfo) {
      this.cardDatas.leaveList = this.cardDatas.leaveList.filter(
        (c) => c !== cardInfo
      );
    },
    removeInsertSlotList(cardInfo) {
      this.cardDatas.insertSlotList = this.cardDatas.insertSlotList.filter(
        (c) => c !== cardInfo
      );
    },
    handleCardClick(cardInfo) {
      // 如果正在动画或者已经结束，立即退出
      if (this.isAnimation || this.isFinish) return;
      // 如果是使用技能模式
      if (this.isUsingSkill) return this.usingSkill(cardInfo);
      // 非技能模式
      const cardInstance = cardInfo.inst;
      // 已经被点击过的牌立即退出
      if (cardInstance.isClick) return;
      // 正做动画
      this.isAnimation = true;
      this.moveCardIntoSlot(cardInstance, this.slot.currentIndex++);
      cardInstance.isClick = true;
      // 维护插槽数组
      this.cardDatas.insertSlotList.push(cardInfo);
      // 维护现有在场数组
      this.cardDatas.leaveList = this.cardDatas.leaveList.filter(
        (c) => c !== cardInfo
      );
      // 做完动画，将开关设回
      setTimeout(() => {
        this.checkVanish();
        this.reSort();
        this.checkRet();
        this.isAnimation = false;
      }, 200 + this.animationTime);
    },
    moveCardIntoSlot(cardInstance, slotIndex) {
      const currentPosition = this.slot.getCardPosition(slotIndex);
      const boardBounds = this.$refs.cards.getBoundingClientRect();
      cardInstance.left = currentPosition.left - boardBounds.left - this.$refs.cards.clientLeft;
      cardInstance.top = currentPosition.top - boardBounds.top - this.$refs.cards.clientTop;
    },
    checkRet() {
      if (this.isFinish) {
        const isContinued = confirm(
          (this.isLose ? this.copy.lost : this.copy.won) + " " + this.copy.restart
        );
        if (isContinued) {
          this.init();
        }
      }
    },
    reSort() {
      const notFinishList = (this.cardDatas.insertSlotList =
        this.cardDatas.insertSlotList.filter(
          (card) => !card.inst.isFinish
        )).sort((a, b) => a.key - b.key);
      this.slot.currentIndex = notFinishList.length;
      notFinishList.forEach((card, index) => {
        this.moveCardIntoSlot(card.inst, index);
      });
    },
    checkVanish() {
      const isClickList = this.cardDatas.insertSlotList;
      const cardsSlot = {};
      isClickList.forEach((card) => {
        const key = card.type;
        if (cardsSlot[key]) {
          cardsSlot[key]++;
        } else {
          cardsSlot[key] = 1;
        }
      });

      // 检查哪些是已经集齐了的
      for (const type in cardsSlot) {
        if (Object.hasOwnProperty.call(cardsSlot, type)) {
          const count = cardsSlot[type];
          if (count >= this.rules.vanishCount) {
            // 已经集齐
            isClickList
              .filter((card) => card.type === type)
              .forEach((card) => (card.inst.isFinish = true));
            cardsSlot[type] = 0;
          }
        }
      }
    },
    setInstanceToCard() {
      // 当卡片初始化后，还没有洗牌前，将实例绑定到inst属性上
      for (let i = 0; i < this.cardDatas.cards.length; i++) {
        const cardInstance = this.$refs["card" + i][0];
        const element = this.cardDatas.cards[i];
        element.inst = cardInstance;
      }
    },
    init() {
      // 初始化开关
      this.isAnimation = false;
      this.isRandom = false;
      this.rules.skill = 4;
      // 取消使用技能
      this.isUsingSkill = false;
      // 初始化牌
      this.initCard();
      // 初始化插槽
      this.initSlot();
      // 开始计时
      this.startCountTime();
    },
    startCountTime() {
      if (count.timer != null) {
        clearInterval(count.timer);
        this.rules.timeStr = 0;
      }
      count.timer = setInterval(() => {
        if (this.isFinish) {
          clearInterval(count.timer);
        } else {
          this.rules.timeStr++;
        }
      }, 1000);
    },
    washCard() {
      const total = this.cardDatas.cards.length;
      for (let i = 0; i < total; i++) {
        // 随机抽一数字
        const currentIndex = Math.ceil(Math.random() * total);
        const element = this.cardDatas.cards[i];
        // 将当前牌从数组中删除再插入
        this.cardDatas.cards.splice(i, 1);
        this.cardDatas.cards.splice(currentIndex, 0, element);
      }
    },
    initCard() {
      this.washCard();
      // 初始化在场牌列表
      this.cardDatas.insertSlotList = [];
      this.cardDatas.leaveList = [];
      this.initCardPosition();
    },
    initCardPosition() {
      let lastRowCardIndex = 0;
      let rowIndex = 0;
      for (let i = 0; i < this.cardDatas.cards.length; i++) {
        const cardInfo = this.cardDatas.cards[i];
        const card = cardInfo.inst;
        card.zIndex = i;
        card.isClick = false;
        card.isFinish = false;
        let calcLeft = (i - lastRowCardIndex) * 25 + 10;
        if (calcLeft + this.system.cardWidth > this.system.screenWidth - 10) {
          lastRowCardIndex = i + 1;
          rowIndex++;
          calcLeft = 10;
        }
        card.left = calcLeft;
        card.top = 16 + (this.system.cardHeight / 2) * rowIndex;
        this.cardDatas.leaveList.push(cardInfo);
      }
    },
    initSlot() {
      // 将指针置0
      this.slot.currentIndex = 0;
    },
    handleUseSkill() {
      if (this.rules.skill <= 0) return;
      if (this.isRandom) {
        return alert(this.copy.stopBeforeSkill);
      }
      this.isUsingSkill = true;
    },
  },
};
</script>
<style>
.container {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  color: #f6f2e8;
  background: #102c25;
}
.topbar { display:flex; align-items:center; justify-content:space-between; padding:22px clamp(20px, 4vw, 64px); border-bottom:1px solid rgba(239,226,190,.12); }
.brand { display:flex; align-items:center; gap:13px; }
.brand-mark { display:grid; place-items:center; width:46px; height:46px; border-radius:14px; background:#d9b875; color:#15352b; font-size:25px; box-shadow:0 5px 18px #071b1680; }
.eyebrow { color:#c4a96d; font-size:10px; font-weight:700; letter-spacing:.19em; margin-bottom:5px; }
.brand h1 { font-size:22px; letter-spacing:.04em; }
.table-note { color:#a9baad; font-size:13px; }
.header-tools { display:flex; align-items:center; gap:16px; }
.language-toggle { padding:8px 12px; border:1px solid rgba(230,221,196,.24); border-radius:9px; color:#f0dfb2; background:#153c31; font-family:inherit; font-size:12px; font-weight:600; cursor:pointer; }
.language-toggle:hover { background:#214c3f; border-color:#bba66f; }
.main {
  padding: 26px clamp(16px, 4vw, 64px) 20px;
  box-sizing: border-box;
}
.game-panel, .slot-panel { border:1px solid rgba(240,226,188,.13); border-radius:20px; background:linear-gradient(145deg,#174438,#12382f 65%,#103229); box-shadow:0 18px 50px #061c1770; }
.game-panel { overflow:visible; }
.slot-panel { overflow:hidden; }
.panel-heading { display:flex; align-items:center; justify-content:space-between; gap:20px; padding:22px 26px 16px; }
.panel-heading h2,.slot-heading h2 { font-size:17px; font-weight:600; letter-spacing:.02em; }
.stats { display:flex; gap:10px; }
.stat { min-width:104px; padding:9px 13px; border:1px solid rgba(238,224,185,.12); border-radius:12px; background:#0c2d2590; }
.stat span { display:block; color:#9eb4a6; font-size:11px; margin-bottom:3px; }
.stat strong { color:#f4e6c3; font-size:17px; }
.stat small { color:#afbea9; font-size:11px; font-weight:400; }
.level-select { display:flex; align-items:center; gap:8px; padding:0 26px 15px; }
.level-label { margin-right:5px; color:#9eb4a6; font-size:10px; font-weight:700; letter-spacing:.12em; }
.level-option { display:flex; align-items:center; gap:8px; padding:7px 10px; border:1px solid rgba(230,221,196,.15); border-radius:9px; color:#dbe5db; background:#10372d; font:inherit; font-size:11px; cursor:pointer; transition:background .15s, border-color .15s; }
.level-option small { color:#a5b5a4; font-size:10px; }
.level-option:hover { border-color:#bba66f; }
.level-option.active { border-color:#d9bd7e; color:#f3dfaa; background:#254b3b; box-shadow:inset 0 0 0 1px #d9bd7e40; }
.level-option.active small { color:#d6c69b; }
.operator { display:flex; flex-wrap:wrap; align-items:center; gap:9px; padding:0 26px 18px; }
.button { display:inline-flex; align-items:center; gap:7px; border:1px solid rgba(230,221,196,.2); border-radius:10px; padding:10px 14px; color:#e9eee7; background:#214c3f; font-family:inherit; font-weight:600; font-size:12px; cursor:pointer; transition:transform .15s, background .15s, border-color .15s; }
.button:hover:not(:disabled) { transform:translateY(-1px); background:#2b5b4c; border-color:#bba66f; }
.button:disabled { opacity:.45; cursor:not-allowed; }
.button.primary { color:#20382d; background:#d9bd7e; border-color:#d9bd7e; }
.button.primary:hover { background:#e8ce92; }
.button.stop { background:#633f37; }
.skill-button { color:#eddaa8; }
.skill-count { display:grid; place-items:center; min-width:20px; height:20px; border-radius:50%; background:#d7ba76; color:#19372c; font-size:11px; }
.cards { position:relative; min-height:180px; margin:0 18px 18px; padding-top:16px; border:1px solid rgba(230,219,182,.11); border-radius:15px; background:radial-gradient(ellipse at 50% 40%,#28624d 0%,#1b4c3d 58%,#153e33 100%); }
.slot-panel { margin:0 clamp(16px, 4vw, 64px) 28px; }
.slot-heading { display:flex; align-items:center; justify-content:space-between; padding:17px 24px 12px; }
.slot-hint { color:#a7b8a7; font-size:12px; }
.slot { padding:0 18px 18px; }
.slot-panel { border-color:rgba(217,189,126,.38); }
.slot-heading { min-height:67px; }
.main > *:not(:last-child) { margin-bottom:20px; }
.operator > button { margin:0; }
@media (max-width:700px) {
  .topbar { align-items:flex-start; flex-direction:column; gap:10px; padding:17px 18px; }
  .header-tools { width:100%; justify-content:space-between; gap:8px; }
  .table-note { font-size:12px; }
  .main { padding:16px 12px; }
  .panel-heading { align-items:flex-start; flex-direction:column; padding:18px 16px 13px; }
  .stats { width:100%; gap:6px; }
  .stat { min-width:0; flex:1; padding:8px; }
  .level-select { flex-wrap:wrap; padding:0 16px 14px; }
  .level-label { flex-basis:100%; }
  .level-option { flex:1; justify-content:center; flex-direction:column; gap:3px; padding:8px 5px; }
  .operator { padding:0 16px 14px; gap:7px; }
  .button { padding:9px 10px; }
  .cards { min-height:240px; margin:0 10px 12px; padding-top:16px; }
  .slot-panel { margin:0 12px 18px; }
  .slot-heading { min-height:62px; padding:15px 16px 10px; }
  .slot { padding:0 12px 12px; }
  .slot-hint { max-width:120px; text-align:right; }
}
</style>
