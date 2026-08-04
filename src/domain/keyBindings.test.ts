import { describe, expect, it } from "vitest";
import { displayKey, findAction, normalizeKey, normalizeKeyboardInput } from "./keyBindings";
import { defaultKeyBindings } from "../infrastructure/playerDefaults";
import { createJob } from "./jobFactory";

describe("키 설정", () => {
  it("기본 Q 키는 처리 칸 1 동작을 찾는다", () => {
    expect(findAction(defaultKeyBindings, "Q")).toBe("worker1");
  });

  it("Space 입력을 공백 키 값으로 통일한다", () => {
    expect(normalizeKey("Space")).toBe(" ");
    expect(displayKey(" ")).toBe("SPACE");
  });

  it("한글 입력 상태에서도 물리적인 Q 위치를 인식한다", () => {
    const input = { key: "ㅂ", code: "KeyQ", shiftKey: false };
    expect(normalizeKeyboardInput(input)).toBe("q");
    expect(findAction(defaultKeyBindings, input)).toBe("worker1");
  });

  it("한글 입력 상태에서도 Shift와 물리적인 Slash 위치를 인식한다", () => {
    expect(normalizeKeyboardInput({ key: "?", code: "Slash", shiftKey: true })).toBe("?");
  });

  it("새 작업은 이전 작업보다 큰 도착 순서를 갖는다", () => {
    const first = createJob(0, () => 0);
    const second = createJob(0, () => 0);
    expect(second.arrivalOrder).toBeGreaterThan(first.arrivalOrder);
  });
});
