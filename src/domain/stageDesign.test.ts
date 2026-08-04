import { describe, expect, it } from "vitest";
import { getStageDesign } from "./stageDesign";

describe("스테이지 디자인", () => {
  it("레벨 구간에 따라 장애 종류가 늘어난다", () => {
    expect(getStageDesign(1).events).toHaveLength(0);
    expect(getStageDesign(25).events).toContain("coreFailure");
    expect(getStageDesign(50).events).toContain("hiddenInfo");
  });

  it("5레벨 단위에는 특별 스테이지가 적용된다", () => {
    expect(getStageDesign(5).specialName).toBe("집중 처리 시험");
    expect(getStageDesign(10).specialName).toBe("CPU 한계 시험");
    expect(getStageDesign(11).specialName).toBeNull();
  });

});
