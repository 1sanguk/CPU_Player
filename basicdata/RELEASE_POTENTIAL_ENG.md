# CPU Player — Release Potential

CPU Player is currently a browser game running on GitHub Pages, structured so that content and storage can be expanded independently.

## Current Release Foundation

- React web build with no installation required
- Responsive UI supporting desktop and small screens
- Supabase-based accounts, profiles, rankings, and progression data
- Local experience storage mode as a fallback for server failures or missing configuration
- Guest mode that starts without an account or CAPTCHA and retains progression for the duration of the browser session
- 2-minute demo mode suitable for reviews and presentations that does not pollute progression records
- Automated deployment via GitHub Actions and GitHub Pages

## Extensible Architecture

- `PlayerGateway`: Decouples local, guest, and Supabase storage from game rules.
- Task catalog: New task types and rewards can be added in a data-driven way.
- Stage design: Task speed and incidents per level bracket can be adjusted independently.
- Shop catalog: CPUs, Processes, Threads, Skills, and Avatars can be added.
- Achievement catalog: New achievements can be extended using shared stat metrics and target values.
- Audio engine: Accepts game state as input and varies atmosphere without separate audio files.

## Accessibility for Review & Demo Flow

- Reviewers can access immediately as a guest from the login screen without an account or CAPTCHA.
- Guest progress persists for the duration of the browser session, allowing authentic experience of progression and the shop.
- The 2-minute demo compresses task arrival intervals: `4.5 s → 3 s → 2 s → 1 s`.
- The arrival timer resets immediately on phase change, guaranteeing the same demo flow regardless of level or active events.
- All skills are temporarily unlocked in the demo, but purchases, scores, coins, levels, and achievements are not affected.
- The game result screen analyzes queue management, peak temperature, and bonus-task completion rate to guide play improvement.

## Hive Expansion Scenarios

In a Hive environment, separating the static client from online play data enables the following features:

1. Daily and weekly challenges and per-season task rule updates
2. Global queue events where all players collectively process tasks together
3. Cooperative CPU mode where friends divide roles
4. Personalized difficulty adjustment using level, equipment, and task success rate
5. Real-time task, skill, and balance tuning via an admin dashboard
6. Drop-off point analysis and difficulty improvements through play-record analytics

## Stability & Operations Plan

- Core game rules execute in the browser so server latency does not interrupt gameplay.
- The storage layer is separated so save failures do not block game progress.
- Tests verify pause behavior, task ordering, level progression, and the achievement catalog.
- Environment variables and secret keys are excluded from the repository and injected at deploy time.
- Formal mode and demo mode (no records saved) are separated to prevent ranking contamination.

The next step for CPU Player is not simply adding more content, but evolving it into a sustainable web game that leverages play data to run seasons and cooperative events.
