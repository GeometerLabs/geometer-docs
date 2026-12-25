---
title: "Install Geometer Trust"
description: "Install the Geometer Trust package from npm, set up a project with trust-init, and update or remove it."
---

Geometer Trust is a JavaScript package for your web app. You install it from npm, like any other package.

## Install {#install}

You need Node.js 22.18 or newer. The package works on macOS, Linux and Windows. In your project folder, run:

```bash
npm install @geometer/trust
```

For the AI parts you also need the `openai` package: `npm install openai`.

## Set up your project {#init}

`trust-init` is the guided setup. It writes the access rules, server routes and starter files for your framework.

```bash
npx --package @geometer/trust trust-init --mode vault
```

Use `--mode sealed-ai` or `--mode masked-ai` for the other two modes. Keep the part `--package @geometer/trust`. It tells npx which package the command comes from.

## Install from a release file {#check}

If your company does not use the npm registry, take version 0.1.0 from the release page, [trust-v0.1.0](https://github.com/GeometerLabs/geometer/releases/tag/trust-v0.1.0). Download `geometer-trust-0.1.0.tgz` and `SHA256SUMS` into one folder. `SHA256SUMS` holds the checksum of every file. Run the line for your system. It must say `OK`.

On macOS:

```bash
shasum -a 256 -c SHA256SUMS --ignore-missing
```

On Linux:

```bash
sha256sum -c SHA256SUMS --ignore-missing
```

Then run `npm install` with the path of the file:

```bash
npm install ./geometer-trust-0.1.0.tgz
```

## The command-line verifier {#verify}

`trust-verify` is the small free program that checks a Trust proof without the network. Install it in one command on macOS or Linux:

```bash
curl -fsSL https://trust.geometer.dev/install.sh | sh
```

The installer picks the file for your computer, checks it against `SHA256SUMS`, and puts `trust-verify` in `$HOME/.local/bin` (set `GEOMETER_BIN_DIR` to use another folder). Check it. It prints `0.1.0`:

```bash
trust-verify --version
```

`trust-verify` has no native Windows file in 0.1.0. On Windows, use WSL and the same line inside it.

To do it by hand, download `trust-verify-0.1.0-<platform>.tar.gz` from the release page, where `<platform>` is `macos-arm64`, `macos-x86_64`, `linux-x86_64` or `linux-aarch64`. Check it against `SHA256SUMS` as above, then:

```bash
tar -xzf trust-verify-0.1.0-macos-arm64.tar.gz
mkdir -p ~/.local/bin
cp trust-verify-0.1.0-macos-arm64/trust-verify ~/.local/bin/
```

The macOS programs are not signed yet. If macOS blocks the first run, run `xattr -d com.apple.quarantine ~/.local/bin/trust-verify`, or open System Settings, go to Privacy and Security, and choose Open Anyway.

## Update {#update}

Run `npm install @geometer/trust@latest`. npm replaces the old version. For `trust-verify`, run its one-line installer again.

## Remove {#remove}

```bash
npm uninstall @geometer/trust
rm ~/.local/bin/trust-verify   # only if you installed the verifier
```

Then carry on with the [Quickstart](/trust/quickstart/).
