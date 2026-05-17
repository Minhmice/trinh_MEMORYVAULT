# Graph Report - .  (2026-05-17)

## Corpus Check
- 80 files · ~28,395 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 213 nodes · 353 edges · 14 communities detected
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## God Nodes (most connected - your core abstractions)
1. `requireAdmin()` - 5 edges
2. `getClientKey()` - 4 edges
3. `resolveSuccessThanksName()` - 3 edges
4. `getJwtSecret()` - 3 edges
5. `buildMemoryMarkdown()` - 3 edges
6. `fetchSubmittedMemoriesWithMedia()` - 3 edges
7. `listMemories()` - 3 edges
8. `slugify()` - 3 edges
9. `getDisplayName()` - 3 edges
10. `memoryFolderName()` - 3 edges

## Surprising Connections (you probably didn't know these)
- None detected - all connections are within the same source files.

## Communities

### Community 0 - "Community 0"
Cohesion: 0.08
Nodes (3): formatSuccessHeadline(), resolveSuccessThanksName(), sanitizeNicknameForDisplay()

### Community 1 - "Community 1"
Cohesion: 0.09
Nodes (9): buildMemoryMarkdown(), formatDateVi(), yamlEscape(), getDisplayName(), memoryFolderName(), memoryMdFilename(), slugify(), buildMemoriesZip() (+1 more)

### Community 2 - "Community 2"
Cohesion: 0.11
Nodes (2): extensionFromMedia(), mediaArchiveName()

### Community 3 - "Community 3"
Cohesion: 0.12
Nodes (2): isVaultTheme(), readStoredVaultTheme()

### Community 4 - "Community 4"
Cohesion: 0.17
Nodes (9): adminLogin(), ensureDraftMemory(), fetchAdminStats(), fetchMemories(), fetchMemoriesFeed(), fetchMemoryDetail(), getClientIp(), loadDraftForMemory() (+1 more)

### Community 5 - "Community 5"
Cohesion: 0.16
Nodes (0): 

### Community 6 - "Community 6"
Cohesion: 0.24
Nodes (3): prefersReducedMotion(), scrollDesktopToStep(), scrollMobileToPanel()

### Community 7 - "Community 7"
Cohesion: 0.24
Nodes (7): checkLoginRateLimit(), clearLoginAttempts(), getClientKey(), getJwtSecret(), recordLoginFailure(), signAdminToken(), verifyAdminToken()

### Community 8 - "Community 8"
Cohesion: 0.33
Nodes (6): fetchSubmittedMemoriesWithMedia(), filterMemories(), getAdminStats(), listMemories(), readyMedia(), toListItem()

### Community 9 - "Community 9"
Cohesion: 0.25
Nodes (0): 

### Community 10 - "Community 10"
Cohesion: 0.4
Nodes (2): readNicknameParam(), SuccessPage()

### Community 11 - "Community 11"
Cohesion: 0.4
Nodes (2): formatLatest(), MemoryStats()

### Community 12 - "Community 12"
Cohesion: 0.67
Nodes (2): supabaseEnvHostname(), supabaseRemotePatterns()

### Community 13 - "Community 13"
Cohesion: 1.0
Nodes (0): 

## Knowledge Gaps
- **Thin community `Community 13`** (1 nodes): `next-env.d.ts`
  Too small to be a meaningful cluster - may be noise or needs more connections extracted.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.08 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.09 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.11 - nodes in this community are weakly interconnected._
- **Should `Community 3` be split into smaller, more focused modules?**
  _Cohesion score 0.12 - nodes in this community are weakly interconnected._