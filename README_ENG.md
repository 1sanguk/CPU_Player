# CPU Player

The game concept and overall design were created by the developer, who then built and completed this web game together with Codex.

🎮 **Play Now:** [https://1sanguk.github.io/CPU_Player/](https://1sanguk.github.io/CPU_Player/)

![CPU Player Key Art](public/images/cpu-player-key-art.png)

> You are the CPU. Assign incoming tasks to processing slots and complete as many as you can before the system halts.

CPU Player is a 5-minute web strategy game where you directly manage task scheduling and CPU temperature. You must constantly decide: finish a short task quickly, chase the bonus on an important task, or leave a slot open to brace for danger.

The process of building this game with Codex is documented in [Codex Collaboration](basicdata/CODEX_COLLABORATION_ENG.md). The service expansion roadmap is in [Release Potential](basicdata/RELEASE_POTENTIAL_ENG.md).

---

## Quick Start

You can start instantly by clicking `Play as Guest` on the login screen — no account needed.

- Guests earn scores, coins, levels, achievements, and shop items in the full 5-minute game.
- Guest data is stored only in the current browser session, not on the server.
- Data persists on refresh within the same session but resets on logout or when the browser session ends.
- Guest records are not shared with the online ranking or other devices.

## 2-Minute Demo Mode

Toggle `2-Min Demo` next to Start Game in the menu to experience the core gameplay and crisis phases in a compressed run. Scores, coins, levels, and achievements earned in demo mode are not saved to your account or guest progress.

| Elapsed Time | Task Arrival Interval |
|---:|---:|
| 0–30 s | 4.5 s |
| 30–60 s | 3 s |
| 60–90 s | 2 s |
| 90–120 s | 1 s |

When a phase changes, the active task arrival timer resets immediately to the new interval. In demo mode, user level, special stage modifiers, and surge speed multipliers are not applied, so the intervals above are used as-is. All skills are temporarily unlocked within the demo.

## Objectives

- Protect the CPU for 5 minutes.
- Keep the waiting-task count below 20.
- Assign tasks with remaining bonus time first to maximize your score.
- Manage CPU temperature and incidents to complete as many tasks as possible.
- Use coins earned in game to buy equipment and skills.
- Climb the global leaderboard and aim for a TOP 10 spot.

You can hold up to 20 waiting tasks. When a 21st task stacks up, CPU overload ends the game. Tasks currently being processed do not count toward the waiting-task limit.

## Gameplay

1. Select a card from the waiting tasks at the bottom.
2. Assign the selected task to an empty CORE.
3. Earn score when the task completes, and coins after the game ends.
4. Monitor CPU temperature, next-task arrival time, and incident status.
5. Use cooling and your equipped skills to survive 5 minutes.

If a task's bonus timer reaches 0, the task is not removed — only its timer display disappears. If you place the task in a CORE before the bonus expires, you receive an additional 50% of the base score on completion.

After the game ends, you receive personalized feedback based on queue management, peak temperature, and bonus-task completion rate to help you improve next time. The BGM gradually speeds up with game time, waiting tasks, temperature, and incidents, and stops immediately when the game ends.

## User Level

Your user level increases by 1 for every 1,000 cumulative coins earned. Spending coins in the shop does not reduce your cumulative total or lower your level.

- Max level: 50
- Each new game starts at your current user level
- Higher level → tasks arrive more frequently
- Higher level → task processing time increases
- At level 50, tasks arrive twice as often as at level 1
- At level 50, processing time increases by 50%
- Score multipliers also increase at higher levels

## Stage Brackets

Stages are not separate progression numbers — they are difficulty brackets determined by your current user level.

| User Level | Stage | Key Changes |
|---:|---|---|
| 1–5 | Basic Processing | Learn basic tasks and controls |
| 6–10 | Priority Training | Surge events begin |
| 11–20 | Temperature Management | Long tasks and heat influx appear |
| 21–30 | Incident Response | Slot failures and dedicated tasks appear |
| 31–40 | Resource Shortage | Cooling lock and memory shortage appear |
| 41–50 | Final Stress Test | All tasks and incidents active |

Every 5 levels applies a **Burst Processing Trial**, and every 10 levels applies a **CPU Limit Trial**. During special trials, tasks arrive 10% faster than usual.

## Task Types

| Task | Description |
|---|---|
| Send Message | Basic task that finishes quickly |
| Open Photo | Short-duration standard task |
| Save File | Mid-length basic task |
| Verify Payment | High-importance, high-score task |
| Organize Photos | Slightly longer processing task |
| Urgent Request | Short bonus window, high reward |
| Large File Computation | Long-occupying important task |
| Background Backup | Very long processing task |
| Security Lock Check | Can only be processed in CORE 1 |
| Batch Data Cleanup | Counts as 2 completed tasks when done |
| Split Compression | Spawns 2 new tasks in the queue when done |
| Error Recovery | Raises CPU temperature by 8°C when assigned to a CORE |

## Incident Events

| Incident | Effect |
|---|---|
| Request Surge | Task arrival speed temporarily increases |
| Heat Influx | CPU temperature rises rapidly |
| Slot Failure | The last CORE halts for 8 seconds |
| Cooling Maintenance | Cooling cannot be used temporarily |
| Memory Shortage | Waiting-task limit temporarily drops to 16 |
| Info Glitch | Task names, durations, and bonus info are temporarily hidden |

Incidents occur more frequently as your user level increases, and higher stages unlock additional incident types.

## Default Abilities & Skills

| Ability | Effect | Cooldown |
|---|---|---:|
| Cooling | Rapidly lowers CPU temperature for 5 seconds | Based on cooling duration |
| Overclock Burst | Advances all active tasks by 1.8 s, raises temperature 7°C | 15 s |
| Emergency Clear | Removes the oldest waiting task, –80 score | 24 s |
| Input Shield | Delays next task arrival by 5 seconds | 20 s |
| Queue Purge | Removes up to 3 old waiting tasks, –200 score | 35 s |
| Input Freeze | Delays next task arrival by 10 seconds | 35 s |
| Emergency Recovery | Immediately ends the current incident | 45 s |

Cooling is available by default. All other skills can be purchased in the shop and activated from the skill bar at the bottom of the game screen.

## CPU Cores

Only one CPU can be equipped at a time. It changes the overall color theme and performance.

| CPU | Price | Performance |
|---|---:|---|
| Neon Blue CPU | Default | Base performance, cyan theme |
| Amber Core CPU | 12,000 | +8% speed, +15% cooling |
| Violet CPU | 28,000 | +15% speed, +8% score |
| Frost CPU | 48,000 | +10% speed, +40% cooling |
| Solar Flare CPU | 75,000 | +20% speed, +15% score, –10% cooling |
| Singularity CPU | 120,000 | +30% speed, +20% score, +25% cooling |

## Process Modules

Purchased process effects stack with each other.

| Process | Price | Performance |
|---|---:|---|
| Glass Process | 8,000 | +12% bonus time on all tasks |
| Pulse Process | 18,000 | +12% score earned |
| Retro Process | 32,000 | Additional +8% bonus time |
| Cache Process | 52,000 | +7% speed, +5% score |
| Oracle Process | 82,000 | +15% bonus time, +8% score |

## Thread Modules

Purchased thread effects also stack and apply on top of CPU and process bonuses.

| Thread | Price | Performance |
|---|---:|---|
| Ring Thread | 10,000 | +6% processing speed |
| Grid Thread | 24,000 | +20% cooling effect |
| Quantum Thread | 45,000 | +12% processing speed |
| Nano Thread | 70,000 | +10% speed, +6% bonus time |
| Cryo Thread | 100,000 | +8% speed, +30% cooling |

## Profile Avatars

- 120 vector avatars are available in the shop.
- Each avatar has a unique robot model, symbol, color, and background pattern.
- Any purchased avatar can be re-equipped at any time.
- Your equipped avatar appears on the main menu profile and in the TOP 10 ranking.
- The default avatar is free; premium avatars are purchased with coins.

## Achievements

- A total of 150 records can be viewed on the Achievements screen in the menu.
- Achievements are organized into 10 series: game plays, 5-minute survivals, cumulative score, cumulative coins, completed tasks, bonus tasks, high score, most tasks in one game, shop collection, and user level.
- Each series has 15 tiers and is unlocked automatically when conditions are met.
- The Achievements screen shows overall completion rate, per-series lists, and next-tier progress.

## Coins & Ranking

- Earn 1 coin per 6 score points.
- Earn 600 bonus coins for surviving 5 minutes.
- Coins are used to buy equipment and skills.
- Cumulative coins do not decrease when spent; they are used to calculate your user level.
- The ranking shows the top 10 players by all-time high score.

## Keyboard Controls

| Action | Default Key |
|---|---|
| Select waiting task 1–9 | `1`–`9` |
| Select CORE 1–4 | `Q` `W` `E` `R` |
| Cooling | `Space` |
| Pause | `P` |
| Toggle sound | `M` |
| Key help | `?` |
| Collapse / expand task bar | `B` |
| Menu navigation | `↑` `↓` |
| Menu select | `Enter` |
| Back / confirm game exit | `Esc` |

Key bindings can be changed in Settings. Keys are recognized by physical position, not input language, so the same key works even in Korean input mode.
