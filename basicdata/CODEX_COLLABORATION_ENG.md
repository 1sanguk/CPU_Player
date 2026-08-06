# CPU Player — Codex Collaboration

The idea, game rules, screen design, progression structure, and overall architecture of CPU Player were handled directly by the developer. Codex was used as a development partner to translate the developer's design into actual code, diagnose errors, and verify tests and deployment.

## How We Collaborated

1. The developer conceived the core idea — playing as a CPU assigning incoming tasks — and designed the entire game structure.
2. The developer defined the rules: 5-minute survival, 20-task waiting-queue limit, bonus time, temperature, incidents, and progression.
3. The developer played each build personally and identified what felt awkward or unfun, then directed the revision.
4. Codex implemented each design in small domain and screen units, conforming to the existing code structure.
5. After each change, tests, code checks, TypeScript builds, and GitHub Pages builds were iteratively verified.

## Areas Where Codex Was Used

- React & TypeScript implementation of the developer-designed game structure
- Task spawning, processing slots, temperature, incident, and stage-rule implementation
- Implementation and testing of the 1–50 user-level balance defined by the developer
- Supabase account, profile, ranking, and save-data integration
- Keyboard controls, Korean key-layout support, and key-rebinding feature
- Responsive waiting-task UI and mobile screen improvements
- CPU, Process, Thread, Skill, and Avatar shop implementation
- 150 auto-unlocking achievements and new-achievement notifications
- Context-aware BGM, sound effects, and skill-use visual effects
- GitHub Pages deployment configuration and production environment error diagnosis
- Game key art generation and README composition

## Major Problems Solved Together

- Fixed a blank screen when opening the HTML file directly by building a single-file preview.
- Detected invalid Supabase environment variables crashing the entire app and added a safe fallback to local-storage mode.
- Fixed a rule where tasks were deleted when bonus time expired; separated display from task lifecycle.
- Resolved waiting tasks becoming invisible on small screens by switching to a 2-row horizontal-scroll layout.
- Fixed task card reordering by locking cards to arrival order.
- Wired up CAPTCHA and the initial account-creation flow for the public deployment environment.
- Implemented a procedural audio system that changes music speed and tension based on game state.

## Parts Designed and Decided Directly by the Developer

- The game's theme and core gameplay loop
- The entire game structure and screen flow
- 5-minute survival and 20-task waiting-queue limit
- Using plain Korean instead of difficult technical jargon
- The rule that tasks remain even after bonus time expires
- Target arrival speed and processing time at level 50
- Shop prices, growth direction, and content priorities
- Per-screen usability feedback and final design choices
- Introduction of guest mode and a 2-minute review demo mode
- 30-second phase intervals and BGM stage timing in the demo
- Reproduction testing and fixing of a bug where leftover task timers from the previous phase caused speed inconsistencies at phase boundaries
- Fixing a focus issue where background menu items received Enter key input while the first help dialog was open

Codex did not design the game. It served as a development partner for quickly turning the developer's designs and product decisions into code and validating them through repeated iteration.
