# Khep

A project by [Ahsan Mahbub](https://github.com/ahsanmahbub).

[Open Khep](https://ahsanmahbub.github.io/khep/)

Khep is a rider ledger for Bangladesh. Plan a route, record actual fares and expenses, and compare the earnings after fuel per working hour on repeated routes across Uber, Pathao and direct rides.

Select **Demo data → My ledger** to start. Entries stay on this device. Use **Ride history → Back up or restore ledger** before moving phones or clearing app data.

## Web
Serve `dist/` with a static host. For local testing run `python -m http.server 8000 --directory dist`. Run `node --test tests/*.test.cjs` from the repository root. GitHub Pages uses the **Deploy Khep web** workflow. If Pages has never been enabled, select **Settings → Pages → Source → GitHub Actions**, then run the workflow manually.

## Android
Run **Build Khep Android** from Actions for a debug APK. To build a release AAB, configure repository secrets KHEP_KEY_BASE64 (base64 of your private upload keystore), KHEP_KEY_ALIAS, KHEP_STORE_PASSWORD and KHEP_KEY_PASSWORD. Enable the signed option when starting the workflow. Keep your key and passwords private. Check the permanent application ID and increasing versionCode before uploading. Test on real devices and complete your Play Console listing before release.
