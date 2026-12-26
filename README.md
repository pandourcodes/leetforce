# LeetForce

A free profile tracker with two screens, Overview and Compare. It needs no account, AI model or API credentials.

## Start locally

On Windows with Node 24 and npm 11, run these commands from the repository root. Use npm.cmd ci first only on a fresh checkout.

```powershell
npm.cmd run dev
```

Open [LeetForce](http://localhost:5173/). The local Node middleware is required for live profiles. Keep it bound to localhost.

## Overview

Enter a handle or profile URL. Codeforces uses the [public API](https://codeforces.com/apiHelp/methods) for submission history, ratings and contest standings. Large histories load in pages of 500. The open single profile checks recent submissions every minute until paused. Reopen a profile to reload contest information.

LeetCode uses the independent [Alfa LeetCode API](https://github.com/alfaarghya/alfa-leetcode-api). Only the username and requested public data category or calendar year are sent. No cookies or passwords are used. Public totals include difficulty, languages, topics, contests, badges, recent submissions and available calendar activity. Coverage depends on profile visibility and provider availability. Submission counts include retries.

## Compare

Select the platform and enter two handles. Codeforces includes first-solve records and shared problems. LeetCode shows available public statistics and recent accepted problems, with each problem listed once. Its calendar counts all submissions including retries.

The optional Chrome extension in apps/extension can record LeetCode result URLs with your permission. It cannot verify ownership or verdicts. Saved result links open on LeetCode.

## Checks

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run e2e -- --workers=2
```

Playwright uses installed Edge and port 5198. Browser tests simulate remote responses.

