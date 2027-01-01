---
title: "Install Geometer Memory"
description: "One command on macOS or Linux, or a download. Check it, update it or remove it."
---

Geometer Memory is a download that runs on your own machine. There is no account to make and nothing to build. This page takes you from nothing to a running `geometer-memory` command. It works on macOS (Apple silicon and Intel) and Linux (x86_64 and arm64). On Windows, use WSL (Windows Subsystem for Linux) and follow the Linux steps inside it. There is no native Windows file in 0.1.0.

Release 0.1.0 is the first production release. The macOS programs are not signed yet, so macOS may ask you to allow one once. See [The first run](#first-run).

## Install in one command {#one-line}

```bash
curl -fsSL https://memory.geometer.dev/install.sh | sh
```

The installer picks the right file for your computer, downloads it and `SHA256SUMS` from the [release page](https://github.com/GeometerLabs/geometer/releases/tag/memory-v0.1.0), and checks the file before it installs anything. If the check fails it stops and installs nothing. It puts the programs in `$HOME/.local/bin` (set `GEOMETER_BIN_DIR` to use another folder) and tells you how to add that folder to your `PATH` if it is not there yet.

What it installs in that folder is `geometer-memory`, the main program, and `memory-verify`, the small free program that checks signed records (called receipts) without the network.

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

## For your own program {#sdk}

Your program talks to `geometer-memory` over plain HTTP, so it needs no library. See the examples in TypeScript and Python in the [Quickstart](/memory/quickstart/#4-query-from-typescript-geometermemory).

[GeometerDB](/memory/geometerdb/), the open-source database under Memory, has libraries of its own. Use them when you want to put a check in front of one function of your program:

```bash
npm install @geometer/memory    # Node.js and TypeScript
pip install geometerdb          # Python
```

## Free trial and licence {#licence}

Without a licence, Geometer Memory is a free trial on one computer with one workspace. The trial includes the browser page, questions, deletion, signed records and AI assistants on the same computer.

You need a licence file from Geometer for these things:

- access from other computers, also for AI assistants
- your company sign-in
- more than one workspace

To ask for a licence, write to hello@geometer.dev. We send you the file with the command that installs it. You keep the same program and your workspace:

```bash
geometer-memory licence install ./memory-licence.json
geometer-memory licence status
```

## Update {#update}

Run the one-line installer again. It installs the newest release over the old one and keeps your workspace. Doing it by hand, download the new archive, check it, and copy the programs over the old ones. Run `geometer-memory --version` to see which one you have.

## Remove {#remove}

Delete the programs:

```bash
rm ~/.local/bin/geometer-memory ~/.local/bin/memory-verify
```

Your workspace is a separate folder that you chose or that was created beside where you ran `start`. Delete it too if you no longer need its records.
