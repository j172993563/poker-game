# Card Match / 纸牌消除

A single-player card-matching game built with Vue 3 and Vite. Reveal cards from a shuffled standard 52-card deck and clear all four cards of a rank before your open-card spaces fill up.

## Game rules

1. Choose a difficulty. Each difficulty sets the number of spaces in the open-card area:

   | Level | Open-card spaces |
   | --- | ---: |
   | Relaxed | 25 |
   | Classic | 23 |
   | Expert | 20 |

2. Select a face-down card to move it into the next open space. The card shows its rank and suit when revealed.
3. Match by **rank** (A, 2–10, J, Q, or K), regardless of suit. When all four suits of one rank are in the open-card area, those four cards are cleared and their spaces become available again.
4. You win when all 52 cards have been cleared. You lose when every open-card space is occupied.
5. Changing difficulty starts a new deal. Reshuffle also starts a new deal and resets the timer and skill uses.

## Controls

- **Reshuffle** — start a fresh shuffled deal.
- **Reveal random** — reveal one randomly chosen face-down card.
- **Auto reveal** — keep revealing random cards until the game ends or one open-card space remains. You can then continue manually.
- **Clear a rank** — activate the skill, then select an already revealed card. All four cards of that rank are cleared. Each deal starts with four skill uses.
- **Cancel skill** — leave skill-selection mode without using a charge.
- **English / 中文** — switch the interface language.

The timer counts elapsed seconds during a deal.

## Run locally

```sh
npm install
npm run dev
```

Create a production build with `npm run build`.

---

## 游戏规则

这是一个单人纸牌配对游戏。使用一副洗乱的 52 张标准扑克牌，在已翻开的纸牌位置被占满前，消除每种点数的四张牌。

1. 选择难度。难度决定已翻开纸牌区域的位置数量：

   | 难度 | 已翻开纸牌位置 |
   | --- | ---: |
   | 轻松 | 25 |
   | 经典 | 23 |
   | 挑战 | 20 |

2. 点击一张未翻开的牌，它会移到下一个空位并显示点数和花色。
3. 按**点数**配对（A、2–10、J、Q、K），花色不影响配对。当同一点数的四种花色都在已翻开的区域时，这四张牌会被消除，空位可再次使用。
4. 消除全部 52 张牌即可获胜。所有已翻开的纸牌位置都被占满则游戏失败。
5. 更换难度会开始新的一局。重新洗牌也会开始新的一局，并重置计时和技能次数。

## 操作说明

- **重新洗牌**：开始一局新的洗牌。
- **随机翻牌**：随机翻开一张未翻开的牌。
- **自动翻牌**：持续随机翻牌，直到游戏结束或只剩一个空位；之后可手动继续。
- **消除同点数**：启用技能后，选择一张已翻开的牌，即可消除该点数的四张牌。每局有四次技能机会。
- **取消技能**：退出技能选择模式，不消耗次数。
- **English / 中文**：切换界面语言。

计时器记录本局已用秒数。
