import type { KeyAction, KeyBindings } from "./types";

export const jobActions: KeyAction[] = ["job1", "job2", "job3", "job4", "job5", "job6", "job7", "job8", "job9"];
export const workerActions: KeyAction[] = ["worker1", "worker2", "worker3", "worker4"];

export const keyActionLabels: Record<KeyAction, string> = {
  job1: "작업 1", job2: "작업 2", job3: "작업 3", job4: "작업 4", job5: "작업 5",
  job6: "작업 6", job7: "작업 7", job8: "작업 8", job9: "작업 9",
  worker1: "처리 칸 1", worker2: "처리 칸 2", worker3: "처리 칸 3", worker4: "처리 칸 4",
  cooling: "냉각 모드", pause: "일시정지", mute: "소리 끄기", help: "키 도움말", dock: "하단 바 열기/닫기",
};

export const normalizeKey = (key: string): string => key === "Space" || key === "Spacebar" ? " " : key.toLowerCase();
export const normalizeKeyboardInput = ({ key, code, shiftKey = false }: Pick<KeyboardEvent, "key" | "code" | "shiftKey">): string => {
  if (code === "Space") return " ";
  if (code.startsWith("Key")) return code.slice(3).toLowerCase();
  if (code.startsWith("Digit")) return code.slice(5);
  if (code.startsWith("Numpad") && /^Numpad\d$/.test(code)) return code.slice(6);
  const punctuation: Record<string, [string, string]> = {
    Slash: ["/", "?"], Semicolon: [";", ":"], Quote: ["'", "\""], Comma: [",", "<"], Period: [".", ">"],
    BracketLeft: ["[", "{"], BracketRight: ["]", "}"], Backslash: ["\\", "|"], Minus: ["-", "_"], Equal: ["=", "+"], Backquote: ["`", "~"],
  };
  const pair = punctuation[code];
  return pair ? pair[shiftKey ? 1 : 0] : normalizeKey(key);
};
export const displayKey = (key: string): string => key === " " ? "SPACE" : key.toUpperCase();
export const findAction = (bindings: KeyBindings, input: string | Pick<KeyboardEvent, "key" | "code" | "shiftKey">): KeyAction | undefined => {
  const normalized = typeof input === "string" ? normalizeKey(input) : normalizeKeyboardInput(input);
  return (Object.keys(bindings) as KeyAction[]).find((action) => bindings[action] === normalized);
};
