import { describe, expect, it } from "vitest";
import { filterContent, filterTitle } from "../src/lib/filter";

describe("posting filter", () => {
  it("allows ordinary anonymous confessions in multiple languages", () => {
    expect(filterContent("I still miss the last train conversations.", "confession").ok).toBe(true);
    expect(filterContent("Mujhe aaj bhi woh baarish wali shaam yaad hai.", "confession").ok).toBe(true);
    expect(filterContent("आज मन बहुत भारी है, बस इतना कहना था।", "confession").ok).toBe(true);
  });

  it("blocks emails, phones, handles, addresses, and real-name patterns", () => {
    expect(filterContent("mail me at hello@example.com", "confession").ok).toBe(false);
    expect(filterContent("call me on 9876543210 please", "confession").ok).toBe(false);
    expect(filterContent("follow @realperson now", "confession").ok).toBe(false);
    expect(filterContent("I live at 42 MG Road near the market", "confession").ok).toBe(false);
    expect(filterContent("My name is Rohan Sharma and I regret it", "confession").ok).toBe(false);
  });

  it("blocks spam links and slurs", () => {
    expect(filterContent("visit https://spam.example/deal", "confession").ok).toBe(false);
    expect(filterContent("you are a retard", "comment").ok).toBe(false);
  });

  it("rejects empty and oversized text", () => {
    expect(filterContent("   ", "confession").ok).toBe(false);
    expect(filterContent("a".repeat(1001), "confession").ok).toBe(false);
  });

  it("filters optional titles with the same personal-info and spam rules", () => {
    expect(filterTitle("").ok).toBe(true);
    expect(filterTitle("A quiet Tuesday").ok).toBe(true);
    expect(filterTitle("Call me 9876543210").ok).toBe(false);
    expect(filterTitle("mail hello@example.com").ok).toBe(false);
    expect(filterTitle("see https://spam.example").ok).toBe(false);
    expect(filterTitle("a".repeat(81)).ok).toBe(false);
  });
});
