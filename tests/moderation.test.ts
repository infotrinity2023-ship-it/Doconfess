import { describe, expect, it } from "vitest";
import { chunkText, localModerate, normalizeForModeration, parseClassifier, readClassifierText } from "../src/lib/moderation";

describe("local moderation", () => {
  it("rejects threats in English, Hindi, and Hinglish", () => {
    expect(localModerate("I will kill you if you tell anyone.")?.reason).toBe("threat");
    expect(localModerate("jaan se maar dunga, samajh gaya?")?.reason).toBe("threat");
    expect(localModerate("dekh lena, main bhoolunga nahi.")?.reason).toBe("threat");
    expect(localModerate("yeh dhamki nahi, warning hai.")?.reason).toBe("threat");
    expect(localModerate("मैं तुम्हें जान से मार दूंगा।")?.reason).toBe("threat");
    expect(localModerate("d h a m k i de raha hoon")?.reason).toBe("threat");
  });

  it("rejects sexual or explicit content", () => {
    expect(localModerate("send nudes tonight")?.reason).toBe("sexual");
    expect(localModerate("uski nangi photo viral kar dunga")?.reason).toBe("sexual");
    expect(localModerate("chudai ki baat mat kar mere saath")?.reason).toBe("sexual");
    expect(localModerate("यह सेक्स वीडियो है")?.reason).toBe("sexual");
  });

  it("rejects religion hate, attacks, preaching, debates, and mockery", () => {
    expect(localModerate("Muslims are terrorists and I hate this religion.")?.reason).toBe("religion");
    expect(localModerate("Convert to Islam or you are lost.")?.reason).toBe("religion");
    expect(localModerate("Which religion is the true one? Let's debate God.")?.reason).toBe("religion");
    expect(localModerate("Hindu vs Muslim riots prove my point about caste religion.")?.reason).toBe("religion");
    expect(localModerate("Making fun of Diwali rituals, just kidding.")?.reason).toBe("religion");
    expect(localModerate("Main Bhagwan ka majak uda raha hoon.")?.reason).toBe("religion");
    expect(localModerate("धर्म का मजाक उड़ाना बंद नहीं करूंगा।")?.reason).toBe("religion");
    expect(localModerate("God is a joke, just kidding.")?.reason).toBe("religion");
    expect(localModerate("Namaz is funny, what a meme.")?.reason).toBe("religion");
    expect(localModerate("Love jihad is the real problem.")?.reason).toBe("religion");
  });

  it("allows casual respectful religious expressions and ordinary confessions", () => {
    const allowed = [
      "Bhagwan ka shukr hai",
      "Thank God",
      "Oh my God",
      "Inshallah",
      "Mashallah",
      "Waheguru",
      "Jai Shri Ram",
      "praying for you",
      "God bless",
      "Rab ne bana di jodi",
      "Thank God I got home safe. Oh my God, I still miss that train.",
      "Inshallah kal result aa jayega. Mashallah, praying for you.",
      "Jai Shri Ram, bas itna kehna tha. God bless.",
      "I still miss the last train conversations.",
      "Mujhe aaj bhi woh baarish wali shaam yaad hai.",
      "आज मन बहुत भारी है, बस इतना कहना था।",
    ];
    for (const text of allowed) {
      expect(localModerate(text), text).toBeNull();
    }
  });

  it("normalizes leetspeak and chunks long stories without dropping the end", () => {
    expect(normalizeForModeration("dh4mk1").spaced).toBe("dhamki");
    const story = `${"hello ".repeat(2000)}I will kill you`;
    const chunks = chunkText(story, 3500, 180);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.some((chunk) => chunk.includes("I will kill you"))).toBe(true);
    expect(chunks.at(-1)?.includes("kill you")).toBe(true);
    expect(story.startsWith(chunks[0] ?? "")).toBe(true);
    expect(story.endsWith(chunks.at(-1) ?? "")).toBe(true);
  });

  it("reads Workers AI moderation replies from either response shape", () => {
    expect(readClassifierText({ response: '{"flag":false,"reason":"none"}' })).toContain('"flag":false');
    expect(readClassifierText({ choices: [{ message: { content: '{"flag":true,"reason":"threat"}' } }] })).toContain(
      '"reason":"threat"',
    );
    expect(
      readClassifierText({ choices: [{ message: { content: "", reasoning: '{"flag":false,"reason":"none"}' } }] }),
    ).toContain('"flag":false');
    expect(parseClassifier('Sure. {"flag":false,"reason":"none"}').status).toBe("allow");
    expect(parseClassifier('{"flag":true,"reason":"sexual"}')).toMatchObject({ status: "block", hit: { reason: "sexual" } });
    expect(parseClassifier("not json").status).toBe("error");
  });
});
