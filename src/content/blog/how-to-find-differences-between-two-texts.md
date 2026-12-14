---
title: "How to Find Differences Between Two Texts Online"
seoTitle: "How to Find Differences Between Two Texts Online"
description: "Find differences between two texts online, including the ones you cannot see: lookalike letters, hidden spaces and curly quotes. Tested examples and what each setting hides."
primaryKeyword: "find differences between two texts"
excerpt: "Some differences are easy to spot. Others are a Cyrillic letter that looks like an a, or a space that is not a space. Here is how to catch both."
publishedDate: 2026-12-09
updatedDate: 2026-12-15
image: "/images/blog/lookalike-characters.svg"
imageAlt: "The word paypal written twice, where the second a is a Cyrillic letter that looks identical and is circled in red with the label different character"
ogImage: "/images/og/lookalike-characters.png"
related:
  - how-to-compare-two-text-files-online
  - how-to-count-characters-in-text
---

Spot-the-difference puzzles work because our eyes are good at the big picture and bad at the details. Text is the same. Two versions of a paragraph can feel identical, and a single changed character can sit in the middle of them without a sign.

This page is about both kinds of difference: the ones you could find with patience, and the ones you could not find at all by looking.

## The straightforward way

1. Open the [TextDiff text compare tool](/).
2. Paste the first text into **Original Text** and the second into **Changed Text**.
3. Press **Compare**.
4. Red is only in the original, green is only in the changed text. Everything else is the same.

Nothing is uploaded. The check happens in your browser.

For ordinary edits, such as a sentence added or a number changed, that is the end of it. We covered how it works on a longer document, with a real contract clause, in the guide to [comparing two text files](/blog/how-to-compare-two-text-files-online).

## When you can see no difference but the tool does

Here is the more interesting case. You compare two texts that look the same, and some of it lights up. The cause is usually a character that looks like another one. We tested the common ones.

| What differs | What it looks like | Default result | Hidden by |
|---|---|---|---|
| Straight vs curly apostrophe | It's / It’s | Flagged | Nothing |
| Cyrillic `а` instead of Latin `a` | paypal / pаypal | Flagged | Nothing |
| Zero-width space inside a word | invoice, with an invisible character in the middle | Flagged | Nothing |
| Letter O instead of zero | 4O7 / 407 | Flagged | Nothing |
| Two spaces instead of one | a gap slightly wider than usual | Flagged | Ignore whitespace |
| Non-breaking space instead of a normal space | two words that look evenly spaced | Flagged | Ignore whitespace |
| Capital vs small letter | Hello / hello | Flagged | Ignore capitalization |

In all seven cases the tool flagged the difference when no option was turned on. That is the main point: a comparison works on the real characters, not on how they look.

Look at the Cyrillic row. The Latin `a` and the Cyrillic `а` are different characters that most fonts draw the same way. To your eye, `paypal` and `pаypal` are the same word. To the tool they are not, and it marks it. This is also how fake website addresses and lookalike usernames work, which is a reason to check a suspicious link by comparing it with the real one instead of squinting at it.

The zero-width space is even harder to believe. It takes up no room at all. We put one inside the word "invoice" and the tool reported the word as changed. Because it also splits the word, the count showed one word removed and two added, which is a clue that something strange has happened to a word that looks whole.

<figure>
  <img src="/images/blog/hidden-differences.svg" alt="Four cards showing a curly apostrophe, a Cyrillic a, a double space and a capital letter. All are flagged by default. Two can be hidden by an option and two cannot." width="1200" height="520" loading="lazy" decoding="async" />
  <figcaption>Every one of these is flagged by default. Only some can be switched off.</figcaption>
</figure>

## The three options, and what each one can hide

The table's last column is the part to keep in mind.

- **Ignore whitespace** removes the double space and non-breaking space differences. It is useful when text was re-wrapped by an email or a chat app. It is risky when the spacing is the thing you want to check.
- **Ignore capitalization** treats `Hello` and `hello` as equal. Fine for prose, wrong for passwords, file names or code, where case is part of the meaning.
- **Ignore blank lines** skips added or removed empty lines.

The safe habit is to run the first comparison with everything off. If the result is a sea of red because of spacing, turn on the relevant option, and then read the result knowing what you have chosen not to see.

## Why you sometimes see "removed" and "added" instead of "changed"

When a paragraph is moved, the tool cannot tell that it has moved. We tried a three-line text where one line moved from second place to last. The result was 1 line removed and 1 line added, with 2 lines unchanged.

So when you find a red block and a matching green block somewhere else, compare their text before you conclude that something was rewritten. It may only have changed places.

## Picking line, word or character comparison

The **Compare by** menu changes how much detail you see.

- **Word** works for most writing. It highlights the changed words inside a line.
- **Character** highlights single letters. Use it when the words look the same, as in the lookalike examples above, or when you are checking an ID, a number or a spelling.
- **Line only** marks whole lines without detail. Use it on long text to see which paragraphs changed first.

## Frequently Asked Questions

### How do I find the difference between two texts?

Paste one text into Original Text and the other into Changed Text, then press Compare. Red marks what is only in the first, and green marks what is only in the second. Use the Character setting when the words look the same.

### Why does the tool show a difference when both texts look identical?

Usually because of a character you cannot see or tell apart: a curly apostrophe, a lookalike letter from another alphabet, a double space, a non-breaking space or a zero-width character. Switch to character-level comparison to see exactly where it sits.

### Can it find differences in capital letters?

Yes. By default, `Hello` and `hello` are different. Tick Ignore capitalization if you want them treated as the same. Leave it off for passwords, file names and code, where capital letters matter.

### Does it show text that was only moved?

It shows moved text as a removed line in one place and an added line in the other. It does not label it as a move. If you see two matching blocks of red and green, read them to confirm whether it is only a change of position.

### Can I find differences between two texts without sending them to a server?

Yes. TextDiff runs in your browser, so what you paste is not uploaded. That keeps private drafts and notes on your own device. Follow your employer's rules if the text belongs to your work.

Got two texts that look the same? Paste them into the [compare tool](/) and let it check the characters for you.
