// Sample inputs for the "Load Sample Text" button.

export const TEXT_SAMPLE = {
  original: `Compare Text is a simple online tool for finding differences between two pieces of text.
The quick brown fox jumps over the lazy dog.
Paste your original version on the left side.

This paragraph exists only in the original version.
Thank you for visiting.`,
  modified: `Compare Text is a simple free tool for finding differences between two versions of text.
The quick brown fox leaps over the lazy dog.
Paste your original version on the left side.

Paste the updated version on the right side, then click Compare.
Thank you for visiting!`,
};

export const CODE_SAMPLES = {
  javascript: {
    original: `function greet(name) {
  console.log("Hello, " + name);
  return true;
}

const users = ["Ana", "Ben"];
users.forEach(greet);`,
    modified: `function greet(name, punctuation = "!") {
  console.log(\`Hello, \${name}\${punctuation}\`);
  return true;
}

const users = ["Ana", "Ben", "Chloe"];
users.forEach((user) => greet(user));`,
  },
  typescript: {
    original: `interface User {
  id: number;
  name: string;
}

function getName(user: User): string {
  return user.name;
}`,
    modified: `interface User {
  id: number;
  name: string;
  email?: string;
}

function getName(user: User): string {
  return user.name.trim();
}`,
  },
  html: {
    original: `<nav class="menu">
  <a href="/">Home</a>
  <a href="/blog">Blog</a>
</nav>
<h1>Welcome</h1>`,
    modified: `<nav class="menu" aria-label="Main">
  <a href="/">Home</a>
  <a href="/blog">Blog</a>
  <a href="/about">About</a>
</nav>
<h1>Welcome back</h1>`,
  },
  css: {
    original: `.button {
  color: #ffffff;
  background: #4f46e5;
  padding: 8px 12px;
}`,
    modified: `.button {
  color: #ffffff;
  background: #4338ca;
  padding: 10px 16px;
  border-radius: 8px;
}`,
  },
  json: {
    original: `{"name":"compare-text","version":"1.0.0","private":true,"scripts":{"build":"astro build"}}`,
    modified: `{
  "name": "compare-text",
  "version": "1.1.0",
  "private": true,
  "scripts": {
    "build": "astro build",
    "test": "node --test"
  }
}`,
  },
  python: {
    original: `def total(prices):
    result = 0
    for price in prices:
        result += price
    return result`,
    modified: `def total(prices, tax=0.0):
    result = sum(prices)
    return round(result * (1 + tax), 2)`,
  },
  php: {
    original: `<?php
function greet($name) {
    echo "Hello, " . $name;
}
greet("Ana");`,
    modified: `<?php
function greet(string $name): void {
    echo "Hello, " . htmlspecialchars($name) . "!";
}
greet("Ana");`,
  },
  sql: {
    original: `SELECT id, name, email
FROM users
WHERE active = 1
ORDER BY name;`,
    modified: `SELECT id, name, email, created_at
FROM users
WHERE active = 1 AND deleted_at IS NULL
ORDER BY created_at DESC;`,
  },
  plain: {
    original: `first line
second line
third line`,
    modified: `first line
second line changed
third line
fourth line`,
  },
};

export const LANGUAGES = [
  ['javascript', 'JavaScript'],
  ['typescript', 'TypeScript'],
  ['html', 'HTML'],
  ['css', 'CSS'],
  ['json', 'JSON'],
  ['python', 'Python'],
  ['php', 'PHP'],
  ['sql', 'SQL'],
  ['plain', 'Other / plain text'],
];
