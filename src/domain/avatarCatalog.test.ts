import { describe, expect, it } from "vitest";
import { avatars, getAvatar } from "./avatarCatalog";

describe("아바타 카탈로그", () => {
  it("서로 다른 아바타 120개를 제공한다", () => {
    expect(avatars).toHaveLength(120);
    expect(new Set(avatars.map((avatar) => avatar.id)).size).toBe(120);
  });

  it("첫 아바타는 기본 제공하고 이후 아바타는 코인 가격을 가진다", () => {
    expect(avatars[0].price).toBe(0);
    expect(avatars.every((avatar, index) => index === 0 || avatar.price > 0)).toBe(true);
  });

  it("없는 아바타는 기본 아바타로 표시한다", () => {
    expect(getAvatar("missing").id).toBe("avatar-001");
  });
});
