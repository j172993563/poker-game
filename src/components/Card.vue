<template>
  <div
    class="card-box"
    :class="{
      finish: isFinish,
      'not-click': !isClick,
      skill: isClick && isSkill,
    }"
    @click="$emit('click')"
    :style="{
      transition: `${animationTime}ms left ease-in-out, ${animationTime}ms top ease-in-out`,
      color,
      top: top + 'px',
      left: left + 'px',
      zIndex,
    }"
  >
    <span>{{ value }}</span>
  </div>
</template>

<script lang="ts">
import { defineComponent } from "vue";

export default defineComponent({
  name: "Card",
  emits: ["click"],
  props: {
    value: String,
    type: String,
    color: String,
    isSkill: Boolean,
    animationTime: Number,
  },
  data() {
    return {
      top: 0,
      left: 0,
      isClick: false,
      zIndex: 0,
      isFinish: false,
    };
  },
});
</script>
<style scoped>
.card-box {
  width: 54px;
  height: 64px;
  background: linear-gradient(145deg, #fffdf7, #eee8d8);
  border-radius: 8px;
  border: 1px solid #d5cdbb;
  display: inline-flex;
  justify-content: center;
  align-items: center;
  font-weight: 700;
  font-size: 19px;
  padding-top: 8px;
  margin: 1px;
  position: absolute;
  user-select: none;
  box-shadow: 0 4px 10px #071d1866, inset 0 1px #fff;
  transition: box-shadow .15s, background .15s;
}

.not-click {
  color: transparent !important;
  background: repeating-linear-gradient(135deg, #d9bd7c 0 5px, #c9a963 5px 10px);
  border: 2px solid #f0dfa9;
  box-shadow: 0 5px 12px #061a1580, inset 0 0 0 3px #b0904d;
}
.not-click > span {
  display: none;
}
.not-click:hover {
  background: repeating-linear-gradient(135deg, #e5cc8e 0 5px, #d5b976 5px 10px);
  cursor: pointer;
  box-shadow: 0 7px 15px #061a15a0, inset 0 0 0 3px #b0904d;
}

.finish {
  display: none !important;
}

.skill:hover {
  background: #f4e5b9 !important;
  outline: 3px solid #dfc47c;
  cursor: pointer !important;
}
</style>
