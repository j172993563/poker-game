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

<script lang="ts">
// @ts-nocheck
import { defineComponent } from "vue";

export default defineComponent({
  props: {
    cardCount: {
      type: Number,
      default: 20,
    },
  },
  data() {
    return {
      cardPosition: [],
      currentIndex: 0,
    };
  },
  watch: {
    cardCount() {
      this.currentIndex = 0;
      this.cardPosition = [];
      this.$nextTick(() => this.setCardPosition());
    },
  },
  mounted() {
    this.setCardPosition();
  },
  methods: {
    getCardPosition(index: number) {
      const dom = this.$refs["shadow" + (index + 1)][0];
      const bounds = dom.getBoundingClientRect();
      return { top: bounds.top, left: bounds.left };
    },
    setCardPosition() {
      const positions = [];
      for (let i = 0; i < this.cardCount; i++) {
        const dom = this.$refs["shadow" + (i + 1)][0];
        const bounds = dom.getBoundingClientRect();
        positions.push({ top: bounds.top, left: bounds.left });
      }
      this.cardPosition = positions;
    },
  },
});
</script>
<style>
.slot-box-outer {
  padding: 12px;
  border: 1px solid rgba(217,189,126,.3);
  border-radius: 13px;
  background: rgba(7,31,25,.36);
  box-shadow: inset 0 2px 8px rgba(3,18,14,.2);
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
  height: 64px;
  flex: 0 0 54px;
  border-radius: 8px;
  border: 1px solid rgba(232,211,158,.72);
  background: rgba(10,42,33,.54);
  box-shadow: inset 0 1px 5px rgba(2,16,12,.28), 0 0 0 1px rgba(232,211,158,.08);
}
</style>
