---
title: "How to Compare Two Text Files Online (Free and Without Installing Software)"
seoTitle: "How to Compare Two Text Files Online (Free, No Software)"
description: "Compare two text files online for free. Paste both versions and see added, removed and changed text at once, with no software to install and nothing uploaded."
primaryKeyword: "compare two text files online"
excerpt: "A revised contract, a client's edit, an old and a new draft. Here is how to compare two text files in your browser and what to trust in the result."
publishedDate: 2026-12-09
updatedDate: 2026-12-15
image: "/images/blog/two-versions-one-clause.svg"
imageAlt: "Two paper sheets labelled version 1 and version 2, where the number 30 on the first is struck through in red and the number 45 on the second is highlighted in green"
ogImage: "/images/og/two-versions-one-clause.png"
related:
  - how-to-find-differences-between-two-texts
  - how-to-compare-python-code-online
---

Somebody sends you a "revised" version of a document and says only a few things changed. You have the old one open in another window. Reading both from top to bottom is slow, and the worst part is that you can read the same sentence twice and still not see that a number is different.

That is the job a text comparison tool does well. It reads both versions for you and shows only what is not the same.

## Compare two files in four steps

1. Open the [GoTextDiff text compare tool](/).
2. Paste the old version into the left box (Original) and the new one into the right box (Changed).
3. Press **Compare**.
4. Read the result. Red marks what was removed or replaced, green marks what was added.

No account is needed and nothing is installed. The comparison runs inside your browser, so the text you paste is not uploaded to our server.

If your files are `.txt`, open each in Notepad (or any editor), select all, copy, and paste. For a Word or PDF file, copy the text out of it first. The tool compares text only, so it will not see fonts, colours, images or page layout.

## A real example: the contract that changed one number

Here is a short payment clause, in two versions.

**Version 1**

```
Payment is due within 30 days of the invoice date.
A late fee of 2% applies after that.
The contract runs for 12 months.
Either party may cancel with written notice.
```

**Version 2**

```
Payment is due within 45 days of the invoice date.
A late fee of 2% applies after that.
The contract runs for 12 months.
Either party may cancel with 30 days written notice.
```

We pasted both into the tool. It reported 2 changed lines and 2 unchanged ones, with 1 word removed and 3 added.

The two changes it found:

- In the first line, **30** became **45**. The payment window is now fifteen days longer.
- In the last line, **30 days** was added to the cancellation notice. That sentence used to have no time limit at all.

Now try to find those by reading. The first one hides in the middle of a familiar sentence. The second is an addition, and added words are the ones eyes skip, because nothing is missing from the page to tip you off.

<figure>
  <img src="/images/blog/contract-diff-result.svg" alt="Side-by-side result: the number 30 changes to 45 in the first line, the words 30 days are added in the last line, two lines are unchanged" width="1200" height="440" loading="lazy" decoding="async" />
  <figcaption>The result, shortened to the lines that matter.</figcaption>
</figure>

That is the whole value of a comparison: not that it is clever, but that it does not get tired and does not skim.

## Line, word or character: which one to pick

There is a **Compare by** menu with three choices.

- **Word** is the default and the best starting point. Changed words are highlighted inside the line, so for the contract above you see the 30 and the 45, not only that "something on this line is different".
- **Character** goes down to single letters. Use it for spelling fixes, a changed digit in a code or an ID, or a missing comma.
- **Line only** marks whole lines and skips the highlighting inside them. It is the calmest view for long documents where you only want to know which paragraphs were touched.

If a result looks noisy, switch to **Line only** first to see the overall picture, then go back to Word for the lines that matter.

## Options that change what counts as a difference

Three checkboxes sit under the boxes. They decide what the tool treats as "the same".

- **Ignore whitespace** skips differences in spaces and tabs. Good for text that was re-wrapped or re-indented.
- **Ignore capitalization** treats `Hello` and `hello` as equal.
- **Ignore blank lines** skips empty lines that were added or removed.

Use them on purpose and know what they hide. If you are checking a legal text, a price list or a piece of code, leave them off. A difference you told the tool to ignore will not show up, even when it matters.

## What a comparison cannot tell you

It says **what** is different, not **whether the difference is a problem**. A tool cannot know that moving the cancellation period from "none" to "30 days" is a big deal to you.

It also does not understand moved text. If you move a paragraph from the top of a file to the bottom, the tool shows it as one paragraph removed and the same paragraph added. In a test with three short lines, moving one line gave exactly that: 1 line removed, 1 added, 2 unchanged. When you see a matching red and green pair, check whether it is just a move.

And it is only as good as what you paste. If you copy the wrong version into one of the boxes, you will get a perfectly accurate comparison of the wrong thing. Take five seconds to check the file names before you paste.

## When people use it

- Comparing a client's edited document with the original you sent.
- Checking a contract, quote or terms-of-service page after "minor updates".
- Seeing what an editor changed in your article.
- Spotting what changed on a web page you copied before and after.
- Comparing two versions of a config file or script (for code there is a [dedicated mode](/code-compare)).

## Frequently Asked Questions

### Can I compare two text files online for free?

Yes. GoTextDiff is free and needs no account. Paste the original and the changed text, press Compare, and the added and removed parts are highlighted.

### Do I need to install anything?

No. It works in your browser, so nothing is downloaded or installed. It runs on Windows, macOS, Linux and phones. You only need a recent browser and the two pieces of text you want to compare.

### Is my text uploaded to a server?

No. The comparison runs in your browser, and the text you paste is not sent to our server. That makes it reasonable for private notes and drafts, though you should still follow any rules your employer has about where documents may be pasted.

### Can I compare Word documents or PDFs?

Not directly. The tool compares plain text. Copy the text out of the Word or PDF file and paste it in. You will see changes in the words, but not in formatting, images or page layout.

### Why does my result show a removed line and an added line instead of a change?

Because the two lines are too different, or the text was moved. When a line is mostly rewritten, or a paragraph changes position, the tool shows the old one as removed and the new one as added. Read both before you decide.

Ready to check your own files? Open the [text compare tool](/), paste both versions, and start with the default settings.
