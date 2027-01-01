# Poker Game Architecture

## Component Architecture

```mermaid
flowchart LR
    Browser["Browser"] --> Main["src/main.ts<br/>createApp(App)"]
    Main --> App["App.vue<br/>Game state and orchestration"]

    App --> Card["Card.vue<br/>52 face-down/revealed cards"]
    App --> Slot["Slot.vue<br/>Open-card positions"]
    App --> EN["locales/en.json"]
    App --> ZH["locales/zh.json"]

    Card -. emits click .-> App
    Slot -. exposes card positions .-> App

    subgraph State["App state"]
        Deck["52-card deck"]
        Leave["leaveList<br/>not yet revealed"]
        Open["insertSlotList<br/>revealed in open area"]
        Rules["difficulty, timer, skill charges"]
    end

    App --- State
```

## Game Flow

```mermaid
flowchart TD
    Start(["Open or reshuffle"]) --> Reset["Reset timer, skill charges, and open slots"]
    Reset --> MakeDeck["Generate 52 cards"]
    MakeDeck --> Shuffle["Shuffle and lay out face-down cards"]
    Shuffle --> Choose{"Choose an action"}

    Choose -->|Reveal| Reveal["Select a face-down card"]
    Choose -->|Random| Random["Randomly select an available card"]
    Choose -->|Auto| Auto["Repeatedly reveal random cards"]
    Choose -->|Use skill| Skill{"Card is revealed?"}

    Reveal --> Move["Move card to next open slot"]
    Random --> Move
    Auto --> Move
    Move --> Animate["Animate card into open area"]
    Animate --> Match["Count ranks in open area"]
    Match --> Rank{"Four cards of one rank?"}

    Rank -->|Yes| Clear["Mark cards finished and free the slots"]
    Rank -->|No| Resort["Pack remaining cards and update positions"]
    Clear --> Resort

    Skill -->|Yes| ClearRank["Clear all four cards of that rank"]
    Skill -->|No| Alert["Ask for a revealed card"]
    ClearRank --> Resort
    Alert --> Choose

    Resort --> Finish{"Game state?"}
    Finish -->|All 52 cleared| Win["Win"]
    Finish -->|Slots full| Lose["Lose"]
    Finish -->|Continue| Choose
    Win --> Restart{"Restart?"}
    Lose --> Restart
    Restart -->|Yes| Start
    Restart -->|No| End(["Stay on final state"])
```
