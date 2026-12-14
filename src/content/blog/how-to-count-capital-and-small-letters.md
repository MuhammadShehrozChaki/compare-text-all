---
title: "How to Count Capital and Small Letters in Any Text"
seoTitle: "How to Count Capital and Small Letters in Any Text"
description: "Count capital and small letters in any text online, and see why accented letters, German ß and Turkish İ do not behave like plain A to Z."
primaryKeyword: "count capital and small letters"
excerpt: "Counting capitals sounds like a one-minute job until your text has an accent, an ß or an Urdu word in it. Here is what actually gets counted."
publishedDate: 2026-12-15
image: "/images/blog/count-capital-and-small-letters.svg"
imageAlt: "The words Hello World drawn as letter tiles, with the two capital letters in purple and the eight small letters in pale grey, next to the totals 2 and 8"
ogImage: "/images/og/count-capital-and-small-letters.png"
related:
  - how-to-compare-python-code-online
  - how-to-find-differences-between-two-texts
---

Counting capital and small letters looks like a one-minute job. You look at the text, you count the tall ones, you are done. It stays that simple for a sentence like "Hello, World!" and gets more interesting the moment real text shows up.

If you just need the numbers, paste your text into the [Alphabet Checker](/alphabet-checker) and read the cards. If you want to know what is being counted and why the totals sometimes surprise people, keep reading.

## The fast way

1. Open the [Alphabet Checker](/alphabet-checker).
2. Type or paste your text into the box.
3. Read the line at the top. It tells you whether the text is all capitals, all small letters or a mix.
4. Read the cards for capital letters, small letters, total letters, digits, spaces and symbols.

The numbers update as you type, so you can edit the text and watch them change.

For `Hello, World! 123` the cards show 2 capital letters, 8 small letters, 10 letters in total, 3 digits, 2 spaces and 2 symbols (the comma and the exclamation mark). That adds up to 17 characters, and everything in the text is accounted for.

## Where it stops being simple

Try this line instead: `Ünïcode ÇA va? Straße İstanbul ΑΒΓ αβγ`.

It is a mix of accents, a German ß, a Turkish dotted İ and some Greek, and it is the kind of text a name list or a translation project ends up with. The tool counts 8 capital letters and 23 small ones. Those 8 capitals are Ü, Ç, A, S, İ, Α, Β and Γ, so Greek capitals count as capitals just like English ones.

The reason is that the count follows the Unicode category of each character, not a fixed A to Z range. Any letter that has a capital form is counted as a capital, whatever the language. If you only wanted the ones from the English alphabet, you would get a smaller number, and the per-letter breakdown the tool keeps for A to Z only sees two of those eight (the A and the S).

## Letters that have no capital at all

Urdu, Arabic, Hindi, Chinese and many other scripts do not have a capital and small form. They are still letters, so they count toward the total, but they land in neither the capital nor the small column.

We tried `السلام علیکم Hello`. The result was 16 letters in total, 1 capital (the H) and 4 small. The other 11 letters are the Arabic-script ones. So if the capital and small cards don't add up to the total, look for letters in a script that has no case. It isn't an error.

## Why uppercasing text is not a clean swap

When you convert a text to capitals, you can end up with more characters than you started with. In JavaScript `"straße".toUpperCase()` returns `STRASSE`: one letter became two, because ß has no single-letter capital in standard German spelling.

Turkish adds its own twist. In English, the capital of `i` is `I`. In Turkish the capital of the dotted `i` is `İ`, and the lowercase of the dotless `I` is `ı`. We ran `"istanbul".toLocaleUpperCase("tr")` and got `İSTANBUL`, which is not what the default conversion gives you.

None of this is exotic. It is why a "convert to uppercase and compare" check can go wrong on names from outside English, and why counting capitals after a conversion can give you a different number than counting them before.

## When counting capitals is actually useful

- **Checking a rule.** A form that says "at least one capital letter" is a few seconds with a counter if you want to be sure your sample meets it.
- **Fixing ALL CAPS.** If a document came back shouting, the first line tells you whether it is all capitals or only partly.
- **Spotting stray capitals.** A headline that should be in sentence case might have a few capitals left in the middle. The count gives you a quick sanity check.
- **Homework and editing.** Some exercises really do ask how many capital letters a paragraph has, and counting by eye is where mistakes happen.

## What gets counted as a space

One small thing worth knowing: the spaces card counts all whitespace, not only the gap between words. Line breaks and tabs are in there too. We pasted the letter `a`, a line break, the letter `b` and a second line break, and the spaces card showed 2 even though there is not a single space bar press in the text.

## Frequently Asked Questions

### Does the tool count accented capital letters?

Yes. Letters such as É, Ñ and Ü count as capitals, as do capitals from other alphabets such as Greek or Cyrillic. The tool looks at whether a letter is a capital in Unicode, not only whether it falls between A and Z.

### Why don't capital plus small letters equal total letters?

Some scripts, such as Urdu, Arabic, Hindi and Chinese, have no capital or small forms. Those letters add to the total but not to either case count. A text that mixes English and Urdu will show a total larger than the two case counts together.

### Are digits and symbols counted as letters?

No. Digits, spaces and symbols have their own cards. Only characters that are letters go into the letter total, so a text with a lot of numbers can have a small letter count even when it is long.

### Does it matter if the text is typed or pasted?

No. The numbers are the same either way, and they update as you edit. Pasting is usually faster for long documents, and the counting happens in your browser, so the text isn't sent anywhere.

### What is the difference between capital letters and uppercase?

They mean the same thing. "Capital letters" is the everyday phrase and "uppercase" is the technical one. "Small letters" and "lowercase" are the same pair.

Want to try it on your own text? Paste it into the [Alphabet Checker](/alphabet-checker) and see what it finds.
