# CPU Player — Game Design Document

> Document Status: Initial Design Draft
> Core Goal: Play as a CPU, process incoming tasks, and survive 5 minutes without overloading.

Code structure and quality standards follow [DEVELOPMENT_GUIDELINES_ENG.md](./DEVELOPMENT_GUIDELINES_ENG.md).

## 1. Game Overview

**CPU Player** is a real-time strategy game in which the player takes the role of a CPU, assigning a continuous stream of incoming tasks to processing slots. The goal is to survive 5 minutes while deciding what to handle first — fast tasks, long tasks, or important tasks.

On the play screen, technical jargon is minimized in favor of plain language. In code and development documents, accurate technical terms are used where needed.

### Core Goals

- Operate the CPU for a 5-minute time limit.
- Keep the waiting-task count below 21.
- Do not miss important tasks or tasks approaching their deadline.
- Handle overheat and incidents while earning the highest score possible.

### Win & Lose

- **Game Complete:** Survive 5 minutes without the waiting-task count reaching 21.
- **Game Over:** The waiting-task count (excluding tasks currently being processed) reaches 21.

## 2. Overall User Flow

```text
Login
  ↓
Main Menu
  ├─ Start Game → Play → Result → Save Score
  ├─ Shop
  ├─ Ranking
  ├─ Settings
  └─ Quit
```

## 3. Login & Accounts

There is no separate registration screen. Users log in by entering a username and password.

### Login Rules

1. If the entered username does not exist, ask whether to create a new account.
2. If the user confirms, automatically create an account with the entered username and password.
3. If the username already exists, verify the stored password.
4. If the password is correct, log in; if incorrect, show an error message.
5. Username and password recovery are not provided.
6. Passwords are stored as a secure hash, not as plain text.
7. CAPTCHA must be completed only when creating a new username.
8. The GitHub Pages online version uses Cloudflare Turnstile and Supabase Auth for CAPTCHA verification.

### Login Screen Example

```text
CPU Player

Username
[                         ]

Password
[                         ]

[ Log In ]

New usernames are registered automatically.
You cannot recover your username or password — please remember them.
```

### New Account Confirmation

```text
This is a new username.

Create an account as 'player01'?

[ Create Account ]  [ Go Back ]
```

## 4. Main Menu

After a successful login, the user's high score and current coins are displayed.

```text
CPU Player

Welcome, player01!

High Score: 12,450
Coins: 830

[ 1. Start Game ]
[ 2. Shop ]
[ 3. Ranking ]
[ 4. Settings ]
[ 5. Quit ]
```

### 4.1 Start Game

Pressing Start Game begins a 5-minute game based on the logged-in user's current level. No separate difficulty selection is provided. Each new game applies the difficulty multiplier, task types, and incident stages for that user's level.

### 4.2 Shop

Spend coins earned in-game to purchase CPU, Process, Thread, and Skill items. All items are priced high to serve as long-term goals. CPUs, Processes, and Threads affect appearance along with real gameplay stats such as processing speed, bonus time, score, or cooling performance. Skill items unlock special abilities with in-game cooldowns.

- Processing slot color
- Task card shape
- Background theme
- Click effects
- Task-complete effects
- Skills: Overclock Burst, Emergency Clear, Input Shield, Queue Purge, Input Freeze, Emergency Recovery

Each item card shows its features and effects in roughly three bullet points. Purchased items and the currently equipped CPU are clearly distinguished.

### 4.3 Ranking

Displays the top 10 players by all-time high score.

```text
Global Ranking TOP 10

1. CPU_Master       25,800
2. fastcore         23,450
3. player01         21,900
...
10. scheduler       14,200

Your Rank: 27th
Your High Score: 12,450

[ Refresh ]  [ Main Menu ]
```

Ranking tie-breaker rules:

1. The player with the higher high score ranks first.
2. If scores are equal, the player who achieved it first ranks higher.

### 4.4 Settings

- Background music on/off
- Sound effects on/off
- Master volume control
- Screen shake on/off
- Keyboard key remapping
- Log out

Logging out returns the user to the login screen.

In key settings, the player can remap: task selection 1–9, processing slot 1–4, cooling, pause, sound, and help keys. The same key cannot be assigned to two actions, and keys can be reset to defaults at any time.

### 4.5 Quit

A confirmation dialog appears before quitting. If the browser window cannot be closed directly (web version), show a quit-instruction screen or return to the login screen.

Pressing the back button during play does not immediately exit — it shows a `Really stop playing?` confirmation dialog. While the dialog is open, the game timer and task processing pause. Choosing to continue returns the game to its previous state.

## 5. Core Gameplay

Tasks arrive and are appended to the end of the waiting list in arrival order, but the player may freely select any task from the list. In other words, task arrival is Queue-based while player selection is List-based.

```text
New Task Generated
     ↓
Added to end of waiting list
     ↓
Player selects desired task
     ↓
Assigned to an empty processing slot
     ↓
Task completes → score earned
```

In the initial implementation, waiting tasks can be managed with a single array.

```ts
const waitingJobs: Job[] = [];
```

### Next Task Arrival Timer

The play screen always displays the time remaining until the next task arrives at the top. Players can use this timer to decide whether to process a current task or leave a slot open in anticipation.

```text
Next task in 3.2 s
```

- During normal play, the timer counts down in seconds.
- When 1 second or less remains, the color and a gentle blink signal that a task is imminent.
- When the timer reaches 0, a new task is added to the waiting list and the next arrival time is set immediately.
- If the game is paused, the timer also pauses.
- After game complete or game over, the timer stops.
- During a request surge, the time shortens and `Tasks are flooding in!` is displayed next to the timer.
- When a task-generation pause occurs due to an incident, `On hold` replaces the numeric display.

The exact arrival interval may vary by play phase and event. Internally, the next arrival time is tracked in game-time units; the screen shows the time remaining until that moment. The timer display and actual task generation use the same time source to stay in sync.

### Waiting Task Limit

- Tasks currently being processed are excluded from the waiting-task count.
- The game ends the moment the waiting-task count reaches 21.
- The current waiting-task count is always displayed at the top of the screen.

```text
Waiting Tasks 12 / 20
```

| Waiting Tasks | Status | Visual |
|---:|---|---|
| 0–9 | Stable | Default |
| 10–14 | Caution | Yellow warning |
| 15–18 | Danger | Red warning |
| 20 | Critical | Screen effect + strong warning |
| 21+ | Game Over | CPU Overload |

Warning message at 19 tasks:

```text
Danger! One more task will trigger shutdown.
```

Message at 21 tasks:

```text
CPU Overload

Too many unprocessed tasks have piled up.
```

### Bottom Task Bar & Skill Bar

- Waiting tasks are arranged horizontally at the bottom of the play screen.
- The bar stays fixed at the bottom and remains visible while scrolling.
- The skill bar is placed directly above the waiting-task bar.
- The bottom task bar can be collapsed or expanded via a button or the user's configured key.
- Even when collapsed, the button and keyboard shortcut to reopen it remain visible.

## 6. 5-Minute Structure

### 0:00–1:00 — Learning the Basics

- Simple tasks dominate.
- Failure penalty is kept low.
- The player naturally learns how to select tasks and assign them to slots.

Example tasks:

- Simple calculation
- Open photo
- Send message
- Save file

### 1:00–2:00 — Task Characteristics Introduced

- Fast, normal, and slow tasks appear.
- Importance and remaining time are shown on each task.

```text
Save File

Duration: Normal
Importance: High
Bonus Time: 8 s
```

### 2:00–3:00 — Strategic Decision-Making Begins

- Long and important tasks appear more frequently.
- The player must choose between multiple fast tasks and a single important long task.
- Tasks that have been waiting too long show a prominent warning.

### 3:00–5:00 — Crisis Phase

From the 3-minute mark, request surges, overheat, and incident events begin. Incidents occur one at a time, giving players time to understand and respond.

#### Request Surge

- Task generation speed increases for a period.
- Display message: `Tasks are flooding in!`
- The next-task arrival timer immediately reflects the faster generation interval.

#### Overheat

- Continuously using all processing slots raises CPU temperature.
- Higher temperature slows task processing speed.
- Use cooling or leave some slots idle to lower the temperature.

```text
CPU Temp: 86°C
Processing speed is slowing down.
```

#### Incident Events

- A processing slot temporarily stalls.
- Heavy tasks flood in.
- A memory shortage temporarily reduces the waiting-queue capacity.
- An urgent task arrives; completing it on time earns bonus points.

## 7. Task Cards

Task cards display only the information needed for gameplay.

```text
┌──────────────────┐
│ ⭐ Verify Payment │
│ Duration: Long    │
│ Importance: High  │
│ Bonus Time: 8 s   │
└──────────────────┘
```

Indicator icons:

- ⚡ Fast
- 🕒 Slow
- ⭐ Important
- ⏰ Expiring Soon

When a task's bonus timer reaches 0, it disappears from the waiting list and 50 points are deducted. Waiting tasks are browsed by horizontal scroll; the first 9 tasks display keyboard shortcut keys.

Waiting task cards retain the task icon, name, speed/importance indicators, processing time, and bonus time. On small screens, the card size is reduced and arranged in a `2-column × 2-row` layout so four cards are visible at once. Task cards are not reordered by importance or remaining time — arrival order is preserved.

## 8. Plain-Language Screen Terms

| Technical Term | Player-Facing Label |
|---|---|
| Job | Task |
| Thread / Worker | Processing Slot |
| Process | Workspace |
| Priority | Importance |
| Deadline | Time Remaining |
| Starvation | Waiting Too Long |
| CPU Load | CPU Load |
| Overheat | Overheat |
| Context Switching | Task Swap Cost |
| Race Condition | Task Conflict |
| Parallel Processing | Process Together |

## 9. Score & Game Result

Completing tasks during the game earns score. Finishing important or urgent tasks on time earns bonus points. Failed tasks or missed deadlines may apply a score penalty or forfeited reward.

After the game ends, the following information is shown:

```text
Game Complete!

This Score: 12,450
High Score: 12,450
Coins Earned: 320

New Personal Best!

[ Play Again ]  [ Main Menu ]
```

Score calculation candidates:

- Number of tasks completed
- Important-task success rate
- Urgent-task successes
- Number of tasks with missed deadlines
- Waiting tasks remaining at game end
- Peak temperature or overheat management result
- Whether the player survived 5 minutes

The exact scoring formula and coin payout are to be finalized after playtesting.

### Level & Cumulative Coins

- Cumulative coins earned so far are saved separately from current spendable coins.
- Spending coins in the shop does not reduce cumulative coins.
- User level increases by 1 for every 1,000 cumulative coins; max level is 50.
- Game coins are awarded at 1 coin per 6 score points, plus 600 coins for surviving 5 minutes.
- At level 50, tasks arrive twice as often as at level 1, and processing time is 50% longer.
- Level brackets: 1–5 basic processing, 6–10 priority, 11–20 temperature management, 21–30 incident response, 31–40 resource shortage, 41–50 final stress test.
- Events are unlocked progressively per bracket: request surges, heat influx, slot failures, cooling locks, memory shortages, and task-info glitches.
- Every 5 levels applies a Burst Processing Trial; every 10 levels applies a CPU Limit Trial, adding an extra 10% reduction in task arrival interval.
- The play screen shows only the user level, current stage bracket, and active incident — no separate objective display.
- At higher levels, background tasks, slot-specific tasks, batch tasks (count as 2), split tasks (spawn 2), and error tasks (raise temperature on assign) appear.
- New users see an automatic how-to-play guide on first login; it can be reopened from the main menu.
- Main menu navigates with Up/Down arrow keys and selects with Enter. Sub-screens return to the previous screen with Esc.
- Game keys and key mappings are handled by physical key position rather than input language, so the same physical key works even in Korean input mode.
- Higher levels shorten task arrival intervals and increase base processing time.
- Score bonuses also increase at higher levels, so risk and reward grow together.
- CPU, Process, and Thread equipment effects can be combined to handle rising difficulty.
- Shop prices range from 8,000–130,000 coins as a long-term growth ladder: 5 CPUs, 5 Processes, 5 Threads, and 6 Skills.

## 10. Data Structure Draft

```ts
type UserSettings = {
  bgmEnabled: boolean;
  soundEffectEnabled: boolean;
  volume: number;
  screenShakeEnabled: boolean;
};

type User = {
  id: string;
  passwordHash: string;
  highScore: number;
  highScoreAchievedAt: string | null;
  coins: number;
  purchasedItems: string[];
  equippedItems: string[];
  settings: UserSettings;
};

type Job = {
  id: string;
  name: string;
  duration: number;
  importance: "low" | "normal" | "high";
  remainingTime: number;
  createdAt: number;
  status: "waiting" | "processing" | "completed" | "failed";
};
```

Sharing online rankings across multiple devices requires storing users and scores in a server database. A local prototype for a single machine can start with localStorage, but local data can be modified by users and is not suitable for an official ranking.

## 11. Screen List

1. Login Screen
2. New Account Confirmation Dialog
3. Main Menu
4. Game Play Screen
5. Pause Screen
6. Game Complete Screen
7. Game Over Screen
8. Shop Screen
9. TOP 10 Ranking Screen
10. Settings Screen
11. Quit Confirmation Dialog

## 12. Visual & UI Direction

- The overall aesthetic evokes the inside of a CPU without looking like a complex engineering dashboard.
- States are communicated quickly via color and icons.
- Stable = blue or green, caution = yellow, danger = red.
- Task cards, processing slots, temperature, and waiting-task count must be immediately visible.
- Place the next-task arrival timer near the waiting-task count for at-a-glance readability.
- Background decoration is kept low-contrast so it does not obscure gameplay information.
- Produce mockups in this order: login → main menu → game screen.
- When using image-generation tools, create backgrounds and decorative elements; render actual UI elements such as text and scores in code.

## 13. Initial Version Scope

### Included

- Auto account creation login flow
- 5 main menu items
- 5-minute game
- Queue + List hybrid task selection
- Next-task arrival countdown
- Keyboard controls for task selection and slot assignment
- Per-user key remapping and default restore in settings
- 21-task game over
- Request surge, overheat, and incidents after 3 minutes
- Personal high score save
- Global TOP 10 ranking
- Cosmetic-focused shop with coins
- Basic audio and screen-effect settings

### To Be Reviewed Later

- Difficulty selection
- Friend ranking
- Achievements
- Daily challenges
- Additional game modes
- Account recovery
- Performance-enhancing items

## 14. Items to Finalize Before Implementation

- Development platform and tech stack
- Server and database usage decision
- Exact scoring formula
- Coin award criteria and item prices
- Number of default processing slots and their individual characteristics
- Task spawn probability and processing duration per task
- Temperature rise and fall rates
- Incident duration and occurrence interval
- Minimum requirements for login username and password
- Anti-score-fraud measures

## 15. Tech Stack

- UI: React + TypeScript + Vite
- Deployment: GitHub Pages + GitHub Actions
- Online accounts & storage: Supabase Auth + PostgreSQL
- Offline experience: Browser localStorage
- Testing: Vitest

When Supabase credentials are unavailable, the app runs in local experience mode. The GitHub Pages version connects to Supabase to share user accounts, high scores, coins, purchased items, settings, and the TOP 10 ranking.
