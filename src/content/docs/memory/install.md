---
title: "Install Geometer Memory"
description: "Install Geometer Memory 0.1.0 with one command on macOS or Linux, or download it by hand, check it against SHA256SUMS, and update or remove it."
---

Geometer Memory is a download that runs on your own machine. There is no account to make and nothing to build. This page takes you from nothing to a running `geometer-memory` command. It works on macOS (Apple silicon and Intel) and Linux (x86_64 and arm64). On Windows, use WSL (Windows Subsystem for Linux) and follow the Linux steps inside it. There is no native Windows file in 0.1.0.

Release 0.1.0 is the first production release. The macOS programs are not signed yet, so macOS may ask you to allow one once. See [The first run](#first-run).

## Install in one command {#one-line}

```bash
curl -fsSL https://memory.geometer.dev/install.sh | sh
```

The installer picks the right file for your computer, downloads it and `SHA256SUMS` from the [release page](https://github.com/GeometerLabs/geometer/releases/tag/memory-v0.1.0), and checks the file before it installs anything. If the check fails it stops and installs nothing. It puts the programs in `$HOME/.local/bin` (set `GEOMETER_BIN_DIR` to use another folder) and tells you how to add that folder to your `PATH` if it is not there yet.

What it installs in that folder is `geometer-memory`, the main program, and `memory-verify`, the small free program that checks signed receipts without the network.

Check that it worked. It prints `0.1.0`:

```bash
geometer-memory --version
```

## Download by hand {#manual}

Use this when you want to see each step. Open the [release page](https://github.com/GeometerLabs/geometer/releases/tag/memory-v0.1.0) and download the archive for your computer, and `SHA256SUMS` from the same page.

**Files in release 0.1.0**

| Your computer | File |
| --- | --- |
| Mac with Apple silicon | `geometer-memory-0.1.0-macos-arm64.tar.gz` |
| Mac with an Intel chip | `geometer-memory-0.1.0-macos-x86_64.tar.gz` |
| Linux, x86_64 | `geometer-memory-0.1.0-linux-x86_64.tar.gz` |
| Linux, arm64 | `geometer-memory-0.1.0-linux-aarch64.tar.gz` |

Each archive holds one folder with the programs, the terms text and a short `README.txt`.

### Check the download {#check}

Run the check in the folder that holds both files. It must say `OK` for your file. Any other answer means the file is damaged or was changed: delete it and download it again.

On macOS:

```bash
shasum -a 256 -c SHA256SUMS --ignore-missing
```

On Linux:

```bash
sha256sum -c SHA256SUMS --ignore-missing
```

### Unpack and put it on your PATH {#unpack}

For example the Apple silicon file:

```bash
tar -xzf geometer-memory-0.1.0-macos-arm64.tar.gz
mkdir -p ~/.local/bin
cp geometer-memory-0.1.0-macos-arm64/{geometer-memory,memory-verify} ~/.local/bin/
```

Use the folder name that matches the file you downloaded. Make sure `~/.local/bin` is on your `PATH`.

## The first run {#first-run}

macOS may block a program it has not seen signed, with a message that the developer cannot be verified. This is expected, because the macOS programs are unsigned for now. Either remove the block with one command:

```bash
xattr -d com.apple.quarantine ~/.local/bin/geometer-memory
```

or open System Settings, go to Privacy and Security, and choose Open Anyway next to the message. You only need to do this once for each file you download by hand. The one-line installer usually avoids it. Linux needs nothing.

Now start it:

```bash
geometer-memory start
```

This sets up a workspace and opens the private workspace in your browser. Carry on with the [Quickstart](/memory/quickstart/).

## TypeScript / Node.js SDK (`@geometer/memory` `0.2.0`) {#sdk}

For application integration in Node.js 18+ or TypeScript, install the scoped Apache-2.0 SDK **`@geometer/memory`** (which replaces the legacy unscoped `geometerdb` `0.1.x` npm package while keeping all exports and the `geometerdb` CLI shim backwards-compatible):

```bash
npm install @geometer/memory
```

See [GeometerDB & SDK usage](/memory/geometerdb/) for migration notes and code examples.

## Free trial and licence {#licence}

Geometer Memory runs as a free local trial without a licence, on one machine with one workspace. Server mode, many tenants, cloud connectors, signed proof and MCP need a licence file from Geometer. To ask for one, write to hello@geometer.dev. We send your licence file with the install command for it. Nothing else changes: you keep the same program, and the steps on this page stay the same.

## Update {#update}

Run the one-line installer again. It installs the newest release over the old one and keeps your workspace. Doing it by hand, download the new archive, check it, and copy the programs over the old ones. Run `geometer-memory --version` to see which one you have.

## Remove {#remove}

Delete the programs:

```bash
rm ~/.local/bin/geometer-memory ~/.local/bin/memory-verify
```

Your workspace is a separate folder that you chose or that was created beside where you ran `start`. Delete it too if you no longer need its records.
