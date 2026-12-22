# What each replay should show

Written from the code of each change, before any replay ran. "Tree" means the accessibility tree the preview compares.

| Replay | What the code does | States that should change |
| --- | --- | --- |
| r01 | hides the topic button in the reply composer | `reply` |
| r02 | adds topic rows to the search suggestions, and trending topics | `search-typed`, only if the mock backend answers the new topic search; else none |
| r03 | makes a post's topic a link, and adds a "More in this topic" card to a thread | `home`, `thread`, `profile` |
| r04 | shows a post's topic in feeds and in a thread | `home`, `thread`, `profile` |
| r05 | adds a topic button to the composer | `compose`, `reply` |
| r06 | removes a 90 ms fade-in from the sign-in screen, for password AutoFill | none: a settled screen looks the same |
| r07 | puts the suggested-follows cards in a gallery | whichever state shows suggestions; none if the mock backend has none |
| r08 | reads cached post and profile state another way | none: a refactor |
| r09 | fixes how the view count and "Edited" wrap on a thread's post | none: the seeded posts have neither |
| r10 | stops an empty string being drawn as a text node on the sign-in screens | none |
| control1, control2 | nothing: base against itself | none |
