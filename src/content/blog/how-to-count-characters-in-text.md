---
title: "How to Count Characters in a Text (and Why Emoji Confuse Counters)"
seoTitle: "How to Count Characters in a Text, With Emoji and Bytes"
description: "Count characters with and without spaces, and see why one emoji can count as 1, 2, 5 or 8 depending on how it is measured. Real numbers from real examples."
primaryKeyword: "count characters in a text"
excerpt: "One family emoji is 1 character to a person, 5 to a code point counter, 8 to JavaScript and 18 bytes to UTF-8. Here is how counting really works."
publishedDate: 2026-12-15
image: "/images/blog/count-characters-in-text.svg"
imageAlt: "Four horizontal bars of different lengths comparing how one family emoji is measured: 1 as seen, 5 code points, 8 in JavaScript and 18 bytes in UTF-8"
ogImage: "/images/og/count-characters-in-text.png"
related:
  - how-to-count-capital-and-small-letters
  - how-to-find-differences-between-two-texts
---

Counting characters sounds like the easiest job a computer can do. For plain English text, it is. The trouble starts when a text contains an emoji, an accented letter or a flag, because then "how many characters" has several different answers, and they are all correct for their own definition.

If you only want a number, open the [Counter Checker](/counter-checker), paste your text, and read the cards. The rest of this page explains why that number is not always the same one another tool will give you.

## Counting characters step by step

1. Open the [Counter Checker](/counter-checker).
2. Paste or type your text.
3. Read the cards. You get characters, characters without spaces, letters, words and lines.

Everything updates while you type. Characters counts everything you can see and every space. Characters without spaces leaves out all whitespace, and that includes tabs and line breaks, not only the space bar.

For plain text this is all you need. `Hello World` is 11 characters, 10 without spaces.

## One emoji, four different answers

Here is where it gets interesting. We took a few small strings and measured them four ways: what a person would count, the number of Unicode code points, the length JavaScript reports, and the size in bytes when stored as UTF-8.

| Text | As you see it | Code points | JavaScript `.length` | UTF-8 bytes |
|---|---|---|---|---|
| Hello World | 11 | 11 | 11 | 11 |
| héllo (one precomposed é) | 5 | 5 | 5 | 6 |
| 👍 | 1 | 1 | 2 | 4 |
| 🇵🇰 (a flag) | 1 | 2 | 4 | 8 |
| é written as e plus a combining accent | 1 | 2 | 2 | 3 |
| 👨‍👩‍👧 (a family) | 1 | 5 | 8 | 18 |

The family emoji is the clearest case. It looks like one symbol. Underneath it is three separate people emoji glued together by invisible joiner characters, which is why it is five code points, eight units in JavaScript and eighteen bytes.

The Counter Checker counts what a person sees, so it gives you the numbers in the "as you see it" column. That matches how you would count by eye, and it is usually the number you care about when you are filling in a form or writing a caption.

## Why counters disagree with each other

Different systems measure different things.

- A **person** counts the symbols they can see.
- A **code point** counter counts each Unicode value, so a flag is two because it is built from two regional letters.
- **JavaScript's `.length`** counts 16-bit units. Anything outside the basic range, including most emoji, takes two units.
- A **byte** count is how much storage the text uses, and it depends on the encoding.

When a website says "maximum 100 characters", the number it checks might be any of these, depending on how it was built. This is why some forms reject text a person would swear is short enough, especially when it is full of emoji or accents. If a limit really matters to you, test the exact text in the exact box rather than trusting any counter, ours included.

The tool needs a modern browser feature to group characters the way a person sees them. In the rare case a browser does not have it, the counter falls back to counting code points, and an emoji with joiners will then show a larger number.

## The small stuff that changes the count

- **Line breaks.** A Windows line break is two characters under the hood, but the tool counts it as one, so text copied from a Windows file does not come out larger than text typed in the browser.
- **Trailing new line.** A new line at the very end of a text does not add a line to the line count. `a`, a line break, `b`, a line break gives 2 lines, not 3.
- **Words.** A word is anything between spaces, so `don't stop-me now` counts as 3 words. Hyphens and apostrophes do not split a word.
- **Tabs.** A tab is one character, not four. The count does not care how wide your editor draws it.

## Counting one specific character

Sometimes you do not need the total, you need how often a certain thing appears: how many times the number 7 shows up in a list, or how many times a word is repeated. The Counter Checker has a box for that. Type a number, a letter or a word, and it tells you how many times it appears in the text. Tick **Match case** when capitals matter, so `Cat` and `cat` are counted separately.

## When it is worth counting characters

- A bio, caption or profile field with a hard limit.
- A search or meta description you are trimming to fit.
- A text message you want to keep short.
- Checking that a pasted block did not lose or gain anything along the way.
- Homework that asks for a character count.

## Frequently Asked Questions

### What is the difference between characters and characters without spaces?

The first counts everything, including spaces. The second removes all whitespace first, which includes tabs and line breaks as well as spaces. Use the second when a rule says "excluding spaces", and compare the two numbers if you are unsure which one applies.

### Why does one emoji sometimes count as more than one character?

Because tools count different things. A person sees one symbol, but a program may count its code points, its UTF-16 units or its bytes. A family emoji is one symbol, five code points and eighteen bytes. Our counter reports one, the way you would count it by eye.

### Does a space count as a character?

Yes. Every space, tab and line break is a character in the first count. They are left out only in the version without spaces, so a sentence of 20 letters and 3 gaps shows 23 characters and 20 without spaces.

### Is the text I paste stored or sent somewhere?

No. The counting happens in your browser, and what you paste stays on your device. The tool does not need an account, and the text is not sent to a server.

### Why does another tool give me a different number?

It is almost certainly measuring something else, such as bytes or code points, or it counts line breaks differently. Check how it defines a character. If the two tools agree on plain text but disagree on emoji or accents, that is the reason.

Want the numbers for your own text? Paste it into the [Counter Checker](/counter-checker) and compare the cards.
