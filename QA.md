# Submission QA

Verified December 1, 2026:

- [x] Clean cached install: `npm ci --offline --ignore-scripts`.
- [x] `npm start` launches both servers using the configured root environment.
- [x] All 43 automated tests pass.
- [x] Type checking, lint, and production build pass.
- [x] Live frontend proxy and genres endpoint respond successfully.
- [x] Current-year results match the selected year.
- [x] All six sort modes return results with the requested genre and year.
- [x] Rating queries return films with at least 100 votes.
- [x] Invalid genre, sorting, and unsupported parameters return HTTP 400.

Two small descending-rating inversions were observed in TMDB’s returned data during live verification. The app preserves upstream ordering.

Still to verify in a real browser:

- [ ] At 375px, 768px, and 1440px, confirm two/three/five grid columns, readable controls, and no horizontal overflow.
- [x] User-provided screenshots show loaded posters; desktop, mobile, filtering, hover, and details screenshots are included in the README.
- [ ] Combine filters, reset them, refresh, and use Back/Forward; verify controls and results agree.
- [ ] Open a movie using the keyboard. Verify Tab containment, Escape, outside-click dismissal, and restored card focus.
- [ ] Throttle the network and rapidly change filters; the last selection should win.
- [ ] Go offline, change to an uncached filter, reconnect, and retry.
- [ ] Check empty results and broken-image fallbacks.
- [ ] Inspect browser requests and bundled code to confirm no TMDB credential is exposed.
- [ ] Test a fresh online install on another machine.
- [ ] Upload the final commits to GitHub when ready.

Browser automation could not initialize because the tool returned a missing `sandboxPolicy` error. User-provided screenshots were visually reviewed and added to the README; they do not verify keyboard interactions or error recovery. The previous GitHub push was declined; this QA pass does not publish the repository.

The original screen recording (approximately 157 MB) remains local and is excluded from Git. The README links to the recording on Google Drive. Reviewer access to that link has not been verified.
