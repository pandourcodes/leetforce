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

Use the CSV template provided below the public results. Replace its example with one row per attempt from [your submissions](https://leetcode.com/submissions/). Dates use local time. Use the verdict Accepted or AC for successful submissions. Separate tags with a vertical bar. Include unsuccessful attempts for meaningful accuracy. Keep the header.

```csv
title,date,verdict,language,difficulty,tags
Two Sum,2025-01-04 13:30,Accepted,Python,Easy,Array|Hash Table
```

CodeAmazing stats JSON and earlier backup JSON are also supported. Imports retain submission metadata locally and never upload files. A profile name identifies a local history and does not prove ownership. Replacing previous imports requires confirmation. Use the same browser profile and local address to reopen them. Older browser entries remain in their original database.

The optional Chrome extension in apps/extension can record LeetCode result URLs with your permission. It cannot verify ownership or verdicts. Confirm the date and result when logging an entry.

## Checks

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run e2e -- --workers=2
```

Playwright uses installed Edge and port 5198. Browser tests simulate remote responses.

