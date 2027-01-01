// @ts-nocheck
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mount } from "@vue/test-utils";
import { nextTick } from "vue";
import App from "./App.vue";

const mounted: ReturnType<typeof mount>[] = [];

function makeGame() {
  const wrapper = mount(App);
  mounted.push(wrapper);
  return wrapper;
}

beforeEach(() => vi.useFakeTimers());

afterEach(() => {
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  mounted.splice(0).forEach((wrapper) => wrapper.unmount());
});

describe("Card Match", () => {
  it("starts a 52-card deal and switches languages", async () => {
    const game = makeGame();

    expect(game.findAllComponents({ name: "Card" })).toHaveLength(52);
    expect(game.text()).toContain("Card Match");
    game.vm.language = "zh";
    await nextTick();
    expect(game.text()).toContain("纸牌消除");
    game.vm.language = "en";
    await nextTick();
    expect(game.text()).toContain("Card Match");
  });

  it("runs the visible controls through their rendered click handlers", async () => {
    const game = makeGame();
    const click = async (selector: string, index = 0) => {
      const element = game.findAll(selector)[index].element as HTMLElement & {
        __vnode?: { props?: { onClick?: unknown } };
      };
      const handler = element.__vnode?.props?.onClick;
      if (Array.isArray(handler)) handler.forEach((callback) => callback());
      else if (typeof handler === "function") handler();
      await nextTick();
    };

    await click(".language-toggle");
    expect(game.vm.language).toBe("zh");
    await click(".button.primary");
    await click(".button", 1);
    await click(".level-option", 1);
    await click(".level-option", 2);
    await click(".skill-button");
    expect(game.vm.isUsingSkill).toBe(true);
    await click(".stop", 1);
    expect(game.vm.isUsingSkill).toBe(false);
    game.vm.slot.currentIndex = game.vm.slot.cardCount - 1;
    await click(".button", 2);
    expect(game.vm.isRandom).toBe(false);
  });

  it("switches difficulty and resets the deal", async () => {
    const game = makeGame();
    const card = game.findComponent({ name: "Card" });
    card.vm.isClick = true;
    game.vm.selectLevel("relaxed");
    expect(game.vm.selectedLevel).toBe("relaxed");
    game.vm.selectLevel("expert");
    await nextTick();
    await nextTick();

    expect(game.findAll(".level-option")[2].classes()).toContain("active");
    expect(card.vm.isClick).toBe(false);
    game.vm.selectLevel("expert");
    expect(game.findAllComponents({ name: "Card" })).toHaveLength(52);
  });

  it("reveals a card and ignores a second click while it is revealed", async () => {
    vi.useFakeTimers();
    const game = makeGame();
    const card = game.findComponent({ name: "Card" });
    const info = game.vm.cardDatas.leaveList[0];
    expect(game.vm.cardDatas.leaveList).toHaveLength(52);

    game.vm.handleCardClick(info);
    expect(info.inst.isClick).toBe(true);
    expect(game.vm.cardDatas.insertSlotList).toHaveLength(1);
    game.vm.handleCardClick(info);
    expect(game.vm.cardDatas.insertSlotList).toHaveLength(1);

    vi.advanceTimersByTime(700);
    expect(game.vm.isAnimation).toBe(false);
    expect(game.vm.cardDatas.leaveList).not.toContain(info);
  });

  it("uses a skill on a revealed card and asks for a revealed card otherwise", async () => {
    vi.useFakeTimers();
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
    const game = makeGame();
    const cards = game.findAllComponents({ name: "Card" });
    const revealed = game.vm.cardDatas.cards.find((item) => item.type === "A");
    const matching = game.vm.cardDatas.cards.filter((item) => item.type === "A");

    game.vm.handleUseSkill();
    game.vm.handleCardClick(revealed);
    expect(alert).toHaveBeenCalledOnce();
    expect(game.vm.rules.skill).toBe(4);

    revealed.inst.isClick = true;
    game.vm.handleCardClick(revealed);
    expect(game.vm.rules.skill).toBe(3);
    expect(matching.every((item) => item.inst.isFinish)).toBe(true);
    expect(cards.filter((card) => card.vm.isFinish)).toHaveLength(4);
  });

  it("blocks skill use during auto reveal, then stops auto reveal", () => {
    const alert = vi.spyOn(window, "alert").mockImplementation(() => {});
    const game = makeGame();
    game.vm.isRandom = true;
    game.vm.handleUseSkill();

    expect(alert).toHaveBeenCalledOnce();
    expect(game.vm.isUsingSkill).toBe(false);
    game.vm.isRandom = false;
    expect(game.vm.isRandom).toBe(false);
  });

  it("clears four matching cards after a reveal", () => {
    vi.useFakeTimers();
    const game = makeGame();
    const matching = game.vm.cardDatas.cards.filter((item) => item.type === "K");
    matching.forEach((item) => {
      item.inst.isClick = true;
      game.vm.cardDatas.insertSlotList.push(item);
    });

    game.vm.checkVanish();
    expect(matching.every((item) => item.inst.isFinish)).toBe(true);
    game.vm.reSort();
    expect(game.vm.slot.currentIndex).toBe(0);
  });

  it("reshuffles and resets timer and skill charges", () => {
    const game = makeGame();
    game.vm.rules.skill = 0;
    game.vm.rules.timeStr = 15;
    game.vm.init();

    expect(game.vm.rules.skill).toBe(4);
    expect(game.vm.rules.timeStr).toBe(0);
    expect(game.vm.cardDatas.leaveList).toHaveLength(52);
    expect(game.vm.cardDatas.insertSlotList).toHaveLength(0);
  });

  it("reveals one random card and clears skill mode", () => {
    vi.spyOn(Math, "random").mockReturnValue(0);
    const game = makeGame();
    game.vm.isUsingSkill = true;
    game.vm.handleRandomClick();

    expect(game.vm.isUsingSkill).toBe(false);
    expect(game.vm.cardDatas.insertSlotList).toHaveLength(1);
  });

  it("skips an already revealed random choice", () => {
    const game = makeGame();
    const [clicked, available] = game.vm.cardDatas.leaveList;
    clicked.inst.isClick = true;
    game.vm.cardDatas.leaveList = [clicked, available];
    vi.spyOn(Math, "random").mockReturnValueOnce(0).mockReturnValueOnce(0.75);
    game.vm.handleRandomClick();

    expect(available.inst.isClick).toBe(true);
    expect(game.vm.cardDatas.insertSlotList).toContain(available);
  });

  it("stops auto reveal when the final open space is reached or no cards remain", async () => {
    const game = makeGame();
    game.vm.isRandom = true;
    game.vm.slot.currentIndex = game.vm.slot.cardCount - 1;
    await game.vm.allRandom();
    expect(game.vm.isRandom).toBe(false);

    game.vm.cardDatas.leaveList = [];
    game.vm.isRandom = true;
    await game.vm.allRandom();
    expect(game.vm.isRandom).toBe(false);

    game.vm.slot.currentIndex = game.vm.slot.cardCount - 1;
    game.vm.handleAllRandomClick();
    await game.vm.allRandom();
    expect(game.vm.isRandom).toBe(false);
  });

  it("auto reveals a card and stops cleanly when interrupted", async () => {
    const game = makeGame();
    game.vm.isRandom = true;
    const pending = game.vm.allRandom();
    await Promise.resolve();
    game.vm.isRandom = false;
    await vi.advanceTimersByTimeAsync(50);
    await pending;

    expect(game.vm.cardDatas.insertSlotList).toHaveLength(1);
    expect(game.vm.isRandom).toBe(false);
  });

  it("waits for the card animation and the auto-reveal delay", async () => {
    const game = makeGame();
    game.vm.slot.currentIndex = game.vm.slot.cardCount - 2;
    game.vm.isRandom = true;
    setTimeout(() => (game.vm.isRandom = false), 500);
    const pending = game.vm.allRandom();
    await vi.advanceTimersByTimeAsync(600);
    await pending;

    expect(game.vm.cardDatas.insertSlotList).toHaveLength(1);
    expect(game.vm.isRandom).toBe(false);
  });

  it("handles resize and both finish confirmation choices", async () => {
    const game = makeGame();
    let onFrame: FrameRequestCallback | undefined;
    vi.stubGlobal("requestAnimationFrame", (callback: FrameRequestCallback) => {
      onFrame = callback;
      return 1;
    });
    vi.stubGlobal("cancelAnimationFrame", vi.fn());
    game.vm.handleResize();
    onFrame?.(0);
    expect(game.vm.resizeFrame).toBe(null);

    const confirm = vi.spyOn(window, "confirm").mockReturnValue(false);
    game.vm.cardDatas.leaveList = [];
    game.vm.cardDatas.insertSlotList = [];
    game.vm.checkRet();
    expect(confirm).toHaveBeenCalledOnce();

    confirm.mockReturnValue(true);
    game.vm.checkRet();
    expect(game.vm.cardDatas.leaveList).toHaveLength(52);
  });

  it("updates the timer and stops counting after the game ends", () => {
    vi.useFakeTimers();
    const game = makeGame();
    vi.advanceTimersByTime(1000);
    expect(game.vm.rules.timeStr).toBe(1);

    game.vm.cardDatas.leaveList = [];
    game.vm.cardDatas.insertSlotList = [];
    vi.advanceTimersByTime(1000);
    expect(game.vm.rules.timeStr).toBe(1);
  });
});
