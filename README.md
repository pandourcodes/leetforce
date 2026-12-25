# CodeAmazing

A free profile tracker with two screens, Overview and Compare. It needs no account, AI model or API credentials.

## Start locally

On Windows with Node 24 and npm 11, run these commands from D:\CodeAmazing. Use npm.cmd ci first only on a fresh checkout.

```powershell
npm.cmd run dev
```

Open [CodeAmazing](http://localhost:5173/). The local Node middleware is required for live profiles. Keep it bound to localhost.

## Overview

Enter a handle or profile URL. Codeforces uses the [public API](https://codeforces.com/apiHelp/methods) for submission history, ratings and contest standings. Large histories load in pages of 500. The open single profile checks recent submissions every minute until paused. Reopen a profile to reload contest information.

LeetCode uses the independent [Alfa LeetCode API](https://github.com/alfaarghya/alfa-leetcode-api). Only the username and requested public data category or calendar year are sent. No cookies or passwords are used. Public totals include difficulty, languages, topics, contests, badges, recent submissions and available calendar activity. Coverage depends on profile visibility and provider availability. Submission counts include retries.

## Compare

Select the platform and enter two handles. Public results require no uploads. For exact LeetCode problem overlap and first solves, add each person's history at the end of the page. Only use data they choose to share.

## Optional LeetCode history

Download the CSV below the public results. It contains recent attempts when available. Add missing rows using [LeetCode Practice History](https://leetcode.com/progress/) while signed in. Use separate numeric year, month, day, hour, minute and second columns in local time. Use Accepted or AC for successful submissions. Include failed attempts to calculate accuracy. Save as UTF-8 CSV. Earlier six-column CSV files are also supported.

CodeAmazing stats JSON and earlier backup JSON are also supported. Imports retain submission metadata locally and never upload files. A profile name identifies a local history and does not prove ownership. Replacing previous imports requires confirmation. Use the same browser profile and local address to reopen them. Older browser entries remain in their original database.

The optional Chrome extension in apps/extension can record LeetCode result URLs with your permission. It cannot verify ownership or verdicts. Saved result links open on LeetCode.

## Checks

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run e2e -- --workers=2
```

Playwright uses installed Edge and port 5198. Browser tests simulate remote responses.

