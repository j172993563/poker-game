<template>
  <div class="slot-box-outer">
    <div class="slot-box-inner">
      <div
        v-for="count in cardCount"
        :key="count"
        class="shadow-card"
        :ref="'shadow' + count"
      ></div>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      cardCount: 20,
      cardPosition: [],
      currentIndex: 0,
    };
  },
  mounted() {
    this.setCardPosition();
  },
  methods: {
    setCardPosition() {
      for (let i = 0; i < this.cardCount; i++) {
        const dom = this.$refs["shadow" + (i + 1)][0];
        const top = dom.offsetTop - 1;
        const left = dom.offsetLeft - 1;
        this.cardPosition.push({ top, left });
      }
    },
  },
};
</script>
<style>
.slot-box-outer {
  padding: 0;
  background: transparent;
}
.slot-box-outer,
.slot-box-inner {
  border: 0;
}
.slot-box-inner {
  padding: 0;
  width: 100%;
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
}
.shadow-card {
  width: 54px;
  height: 72px;
  flex: 0 0 54px;
  border-radius: 8px;
  border: 1px dashed rgba(240,226,188,.35);
  background: rgba(8,35,28,.18);
}
</style>
