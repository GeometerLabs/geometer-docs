---
title: "Install Geometer Trust"
description: "Install the Geometer Trust package from its release file, set up a project with trust-init, check the download, and update or remove it."
---

Geometer Trust is a JavaScript package for your web app. For now it is a file on the GitHub release page, not a package on the npm registry. You install it from that file's address, and the rest works like any npm package.

Release 0.1.0 is the first production release. The release page is [trust-v0.1.0](https://github.com/GeometerLabs/geometer/releases/tag/trust-v0.1.0).

## Install {#install}

You need Node.js 20 or newer. The package works on macOS, Linux and Windows. In your project folder, run:

```bash
npm install https://github.com/GeometerLabs/geometer/releases/download/trust-v0.1.0/geometer-trust-0.1.0.tgz
```

The file installs under the package name `@geometer/trust`. So the examples in these docs work as written: keep `import ... from "@geometer/trust/vault"` exactly as it appears. You never type the long address in your code.

For the AI parts you also need the `openai` package: `npm install openai`.

## Set up your project {#init}

`trust-init` is the guided setup. It writes the access rules, server routes and starter files for your framework. Run it with the same file address:

```bash
npx --package https://github.com/GeometerLabs/geometer/releases/download/trust-v0.1.0/geometer-trust-0.1.0.tgz trust-init --mode vault
```

Use `--mode sealed-ai` or `--mode masked-ai` for the other two modes. After the package is installed in your project, `npx trust-init` also works, because npm finds the command inside your project.

## Check the download {#check}

The release page is [trust-v0.1.0](https://github.com/GeometerLabs/geometer/releases/tag/trust-v0.1.0). It lists `SHA256SUMS` with the checksum of every file. To check the package by hand, download `geometer-trust-0.1.0.tgz` and `SHA256SUMS` into one folder, then run the line for your system. It must say `OK`.

On macOS:

```bash
shasum -a 256 -c SHA256SUMS --ignore-missing
```

On Linux:

```bash
sha256sum -c SHA256SUMS --ignore-missing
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

Run the install command again with the address of the newer release. npm replaces the old version. For `trust-verify`, run its one-line installer again.

## Remove {#remove}

```bash
npm uninstall @geometer/trust
rm ~/.local/bin/trust-verify   # only if you installed the verifier
```

Then carry on with the [Quickstart](/trust/quickstart/).
