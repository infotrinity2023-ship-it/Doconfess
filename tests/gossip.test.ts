import { describe, expect, it } from "vitest";
import { gossipIdentityIssue } from "../src/lib/gossip-safety";
import { isMidnightHour } from "../src/lib/post-types";

describe("gossip identity safety", () => {
  it("blocks real names, handles, phones, emails, addresses, and orgs paired with a person", () => {
    expect(gossipIdentityIssue("Rohan Sharma ne office mein scene kiya.")).toMatch(/asli naam/i);
    expect(gossipIdentityIssue("My colleague Priya took the credit.")).toMatch(/asli naam/i);
    expect(gossipIdentityIssue("My boss at Infosys blamed me in standup.")).toMatch(/asli naam/i);
    expect(gossipIdentityIssue("A senior from IIT Delhi spread the rumour.")).toMatch(/asli naam/i);
    expect(gossipIdentityIssue("Ping @officegossip about this.")).toMatch(/asli naam/i);
    expect(gossipIdentityIssue("Call me on 9876543210 about the drama.")).toMatch(/asli naam/i);
    expect(gossipIdentityIssue("Mail me at tea@example.com later.")).toMatch(/asli naam/i);
    expect(gossipIdentityIssue("They live at flat no 12 near the office.")).toMatch(/asli naam/i);
  });

  it("allows relationship roles and anonymous gossip", () => {
    expect(gossipIdentityIssue("Meri colleague ne boss ko blame kiya.")).toBeNull();
    expect(gossipIdentityIssue("Saas, chachi, aur bhabhi ki gossip thi, koi naam nahi.")).toBeNull();
    expect(gossipIdentityIssue("My ex and my best friend both stayed quiet.")).toBeNull();
    expect(gossipIdentityIssue("Thank God the meeting ended early.")).toBeNull();
    expect(gossipIdentityIssue("Office canteen gossip was loud today.")).toBeNull();
  });
});

describe("midnight highlight window", () => {
  it("is on from 10 PM until 4 AM local time", () => {
    expect(isMidnightHour(new Date("2026-12-29T22:00:00"))).toBe(true);
    expect(isMidnightHour(new Date("2026-12-29T03:59:00"))).toBe(true);
    expect(isMidnightHour(new Date("2026-12-29T04:00:00"))).toBe(false);
    expect(isMidnightHour(new Date("2026-12-29T13:00:00"))).toBe(false);
  });
});
