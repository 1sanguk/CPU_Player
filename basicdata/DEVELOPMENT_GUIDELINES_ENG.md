# CPU Player — Development Guidelines

> Goal: Write readable, changeable, and testable code — without creating God Objects or God Classes.

## 1. Core Principles

1. Classes and modules have **one responsibility**.
2. Separate game rules, display, data storage, and external communication.
3. Write functions and classes so that their name alone reveals their role.
4. Guard against premature abstraction more than duplication. Share code only once the meaning is clear.
5. Avoid global state and hidden state mutations.
6. Pass dependencies through constructors or explicit function arguments.
7. Make core game rules testable without UI or a specific game engine.
8. Do not hide errors — surface them as meaningful results or exceptions.
9. Use comments to explain **why**, not what the code does.
10. Use numeric thresholds as warning signals, not absolute rules — prioritize responsibility and cohesion.

## 2. No God Objects or God Classes

No single object should control the entire game or own too much information.

Do not create classes like the following:

```ts
// Prohibited example
class GameManager {
  login() {}
  createAccount() {}
  spawnJob() {}
  calculateScore() {}
  updateTemperature() {}
  saveUser() {}
  loadRanking() {}
  renderMenu() {}
  playSound() {}
}
```

This class handles authentication, game rules, scoring, temperature, storage, ranking, UI, and audio — it has far too many reasons to change.

### God Class Warning Signs

- The class name is overly generic: `Manager`, `Controller`, `System`, `Helper`, `Util`.
- Unrelated features are lumped together in one class.
- The class directly creates or references most other objects.
- Fields keep growing and many methods only use a subset of them.
- Small feature changes repeatedly require editing the same large file.
- Testing requires setting up or mocking many dependencies.
- The class owns the entire game state and allows it to be mutated from anywhere.
- A single function handles login, menu, play, and result states through long conditional chains.

### Resolution Criteria

Split by responsibility and reason for change.

```text
Authentication         → AuthService
User persistence       → UserRepository
Game session           → GameSession
Task spawning          → JobSpawner
Task waiting queue     → WaitingJobQueue
Task assignment        → JobScheduler
Temperature rules      → TemperatureSystem
Incident triggering    → IncidentDirector
Score calculation      → ScoreCalculator
Ranking retrieval      → RankingService
Shop rules             → ShopService
Settings persistence   → SettingsRepository
Display                → Each screen or View
Sound playback         → AudioService
```

However, splitting classes is not the goal in itself. Split only when there are independent responsibilities, distinct reasons for change, or clear test boundaries.

## 3. Recommended Structure

Maintain the following boundaries even before choosing a specific framework or engine.

```text
Presentation
  Screens, input, animations, sound
        ↓
Application
  Login flow, game start, result saving, shop purchases
        ↓
Domain
  Tasks, processing slots, scoring, temperature, game-end rules
        ↓
Infrastructure
  Database, localStorage, networking, encryption
```

Dependency direction flows from outer implementations toward inner rules. `Domain` must not know about screen, database, or network implementations.

### Layer Responsibilities

#### Domain

- 5-minute time limit
- 20-task waiting-queue game over
- Task state transitions
- Task-assignment eligibility
- Overheat and cooling calculations
- Scoring rule calculations
- Game rules for surges and incidents
- Next task arrival time and generation interval calculations

#### Application

- Login request handling
- New account creation flow
- Game session creation and termination
- Result save requests
- TOP 10 ranking retrieval
- Item purchase and equip flow

#### Infrastructure

- Password hashing
- User data persistence
- Ranking data retrieval
- Settings and purchase info persistence
- Server API or localStorage implementation

#### Presentation

- Login, menu, game, and result screens
- Button and drag input handling
- Task cards and warning displays
- Animations, sound effects, and screen shake

## 4. State Management

- Do not use mutable global variables.
- Game state is owned by a single session object, but do not pile all rules into that object.
- State changes happen only through meaningful methods.
- Do not allow other objects to directly mutate the internals of an array or object.
- Inject testable sources for time, randomness, and storage as dependencies.

```ts
// Avoid
gameState.waitingJobs.push(job);
gameState.score += 100;

// Prefer
waitingJobs.enqueue(job);
scoreBoard.recordJobCompleted(job);
```

It is fine for one object to **own** state, but it must not also be responsible for all computations and external functions related to that state.

## 5. Function Guidelines

- A function does one thing.
- Function names start with a verb and reveal intent.
- Aim for 0–3 parameters. Group related parameters into a meaningful object.
- Do not use a boolean parameter to alter a function's behavior. Split into separate functions.
- When conditionals nest deeply, simplify with early returns or smaller functions.
- Separate commands and queries where possible. Functions that change state should not also return unexpected query results.
- Do not mix different levels of abstraction within a single function.

```ts
// Avoid
startGame(true, false, 300, 20);

// Prefer
startGame({
  durationSeconds: 300,
  waitingJobLimit: 20,
  soundEnabled: true,
  screenShakeEnabled: false,
});
```

### Function Size Warning Thresholds

- If a function exceeds ~20–30 lines, check whether it has more than one responsibility.
- If conditional nesting exceeds 3 levels, simplify the flow.
- If a long comment is needed for explanation, improve the name and structure first.

## 6. Class & Module Guidelines

- A class name represents one clear concept.
- Expose only as many public methods as needed.
- Keep related data and behavior together to maximize cohesion.
- Prefer composition over inheritance.
- Isolate pure computation into stateless functions or small services.
- One file contains one primary class or one primary concept.
- Do not directly reference internal implementations from another layer.

### Class Size Warning Thresholds

- If public methods exceed ~7–10, review responsibilities.
- If a file exceeds ~300 lines, consider splitting.
- If a constructor has 5+ dependencies, check whether the role is too broad.
- If explaining the class name naturally requires repeated use of "and", consider splitting.

Do not create meaningless wrapper classes just to reduce size. If thresholds are exceeded but responsibility is singular and cohesion is high, document the reason in code review.

## 7. Naming Guidelines

- Use understandable names over abbreviations.
- Use the same word for the same concept throughout the project.
- Put domain meaning into names rather than implementation details.
- Include units in names for values that have units.
- Write booleans so they read like questions.

```ts
// Avoid
let t = 300;
let list: Job[] = [];
let flag = false;

// Prefer
let remainingSeconds = 300;
let waitingJobs: Job[] = [];
let isOverheated = false;
```

Use consistent terminology across the entire project:

```text
User                User
Task                Job
Waiting Task        WaitingJob
Processing Slot     WorkerSlot
Game Session        GameSession
Remaining Time      RemainingTime
Importance          Importance
CPU Temperature     CpuTemperature
High Score          HighScore
```

## 8. Error Handling

- Do not unconditionally hide failures with `null`, `false`, or empty arrays.
- Distinguish between user-resolvable errors and system errors.
- Do not expose internal error messages or storage information to the user.
- If an error is caught, either recover from it, enrich and rethrow it, or log it.
- Do not log the same error redundantly across multiple layers.

Expected results can be expressed as explicit result types:

```ts
type LoginResult =
  | { status: "loggedIn"; user: User }
  | { status: "newAccountRequired"; userId: string }
  | { status: "invalidPassword" };
```

## 9. Security & Account Data

- Do not store or log raw passwords.
- Use a proven password hashing algorithm and library.
- Do not expose unnecessary account information in login error messages.
- Validate score and purchase requests on the server.
- Do not blindly trust high scores submitted by the client.
- Keep database access code only in the repository layer.
- Do not commit secret keys or connection strings to the repository.

## 10. Testing Guidelines

Core game rules must be testable quickly without running the UI.

### Required Unit Tests

- The game continues when waiting tasks equal 20.
- Game over triggers immediately when waiting tasks reach 21.
- Tasks being processed are not included in the waiting-task count.
- The game completes normally after surviving 5 minutes.
- Score is calculated correctly when a task completes.
- High score is updated only when the new score is strictly higher.
- Equal high scores rank the player who achieved it first.
- Temperature limits and cooling effects apply correctly.
- An incorrect password does not log in to an existing account.
- A non-existent username is only created after confirmation.
- A new account is not created without valid CAPTCHA verification.
- Existing account logins do not require new-account CAPTCHA.
- Key settings reject duplicate assignment of the same key to two actions.
- When the next-task timer reaches 0, exactly one task is created and the next arrival time is set.
- The next-task timer and task creation do not advance while paused.
- When a surge begins, the timer reflects the updated generation interval.
- After game over, the timer does not generate additional tasks.
- A waiting task whose bonus timer reaches 0 is removed exactly once and incurs a penalty.
- Game time does not advance while the play-exit confirmation dialog is open.
- Cumulative coins do not decrease on purchase; they increase only through game rewards.
- Difficulty multipliers change correctly at level boundaries.
- Purchased CPU, Process, and Thread effects are reflected in game calculations.

### Test Writing Style

- Test names should reveal the condition, action, and expected result.
- Clearly maintain Arrange, Act, Assert structure.
- Control time and randomness with fake implementations.
- Next-task arrival calculation and screen display use the same game-time source.
- Each test describes one failure cause for one rule.
- Verify externally observable behavior rather than internal implementation details.

## 11. Comments & Documentation

Do not repeat in comments what good names and small functions already explain.

When a comment is appropriate:

- The reason behind an unusual game rule
- Security constraints that must never be violated
- Known limitations of an external API or engine
- The reason performance optimization was needed and its measured result
- The removal condition and related ticket number for a temporary workaround

Do not leave a bare `TODO` — include the reason and completion condition.

```ts
// TODO(CPU-42): Remove temporary local validation once the server score-validation API is available.
```

## 12. Code Review Checklist

Every change must satisfy the following items.

### Responsibility & Structure

- [ ] The responsibility of each new class and function can be described in one sentence.
- [ ] Different reasons for change are not mixed in one class.
- [ ] UI, game rules, and storage code are separated.
- [ ] A catch-all Manager or Helper is not absorbing new responsibilities.
- [ ] No global state or hidden state mutations were added.
- [ ] Dependency direction follows Presentation → Application → Domain.

### Readability

- [ ] Names clearly express intent and units.
- [ ] Functions perform only one task.
- [ ] Nesting and conditionals are at an understandable level.
- [ ] Magic numbers are expressed as named constants or configuration values.
- [ ] Deduplication has not introduced an abstraction that is harder to understand.

### Stability

- [ ] Errors are not silently ignored.
- [ ] Tests verify the core rule.
- [ ] All existing tests pass.
- [ ] Passwords, secret keys, and personal information are not logged.
- [ ] Client-submitted data is not blindly trusted.

## 13. Definition of Done

A feature is considered complete when all of the following conditions are met:

- Requirements and screen flow work correctly.
- Core success and failure paths are tested.
- No God Object or God Class warning signs are present.
- Lint, type check, and automated tests all pass.
- New configuration values and game rules are not scattered as magic numbers.
- Errors and empty states are displayed to users with plain-language messages.
- Changed structure or important decisions are reflected in documentation.

## 14. Prohibitions Summary

- Do not implement all features in a single `GameManager`.
- Do not call the database directly from screen code.
- Do not compute game rules inside storage code.
- Do not create globally mutable game state accessible from anywhere.
- Do not store passwords as plain text.
- Do not hard-code current time or random numbers directly inside logic that should be testable.
- Do not collect unrelated functions in meaningless `Utils`, `Common`, or `Helper` files.
- Do not justify long functions or massive conditionals with comments alone.
- Do not do large-scale rewrites of working code without a reason.
- Do not split classes into excessively small pieces just to meet numeric thresholds.
