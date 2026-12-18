# Basilea Impressions: test log

Tester: ______   Date: ______   Version/commit: ______

## Acceptance scenarios (from the delivery guide)
| # | Scenario | Result | Notes |
|---|----------|--------|-------|
| 1 | Valid inquiry appears in dashboard and visitor sees confirmation | | |
| 2 | Invalid form shows errors and creates no record | | |
| 3 | Quotation request is findable and its status can be updated | | |
| 4 | Anonymous visitor cannot reach dashboard pages or data | | |
| 5 | Admin uploads an image, adds details, previews and publishes it | | |
| 6 | Unsupported or oversized file is rejected safely | | |
| 7 | Admin edits and unpublishes a project; public site updates | | |
| 8 | Keyboard users can use menu, forms, and viewers without being trapped | | |
| 9 | Works on mobile, no sideways scrolling | | |
| 10 | Backup restored in a test environment (done in deployment step) | | |

## Lighthouse (mobile)
| Page | Performance | Accessibility | Best practices | SEO |
|------|-------------|---------------|----------------|-----|
| /en | | | | |
| /en/projects | | | | |
| project page | | | | |
| /en/showcase | | | | |
| /en/contact | | | | |
| /am | | | | |

## Security tests A to I
| Test | Expected | Actual | Pass |
|------|----------|--------|------|
| A | private tables return [] | | |
| B | direct insert refused | | |
| C | anonymous upload refused | | |
| D | /admin redirects to login | | |
| E | no secrets in the build or git | | |
| F | hostile text shown as text | | |
| G | spam traps and double-submit | | |
| H | back button after sign-out | | |
| I | upload type/size, draft 404, headers | | |

## Defects
| ID | Steps to reproduce | Expected | Actual | Severity | Status |
|----|--------------------|----------|--------|----------|--------|