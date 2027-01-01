---
title: "Install Geometer Commerce"
description: "One command on macOS or Linux, or a download. Check it, update it or remove it."
---

:::caution[You cannot download Commerce now]
We withdrew version 0.1.0 on 2 January 2027. If you have it, do not use it with a real store. The commands on this page download version 0.1.0, so they do not work now. To hear about the next version, write to hello@geometer.dev.
:::

Geometer Commerce is a download that runs on your own machine. There is no account to make and nothing to build. This page takes you from nothing to a running `geometer-commerce` command. It works on macOS (Apple silicon and Intel), Linux (x86_64 and arm64) and Windows (x86_64).

Release 0.1.0 is the first production release. The macOS programs are not signed yet, so macOS may ask you to allow one once. See [The first run](#first-run).

## Install in one command {#one-line}

```bash
curl -fsSL https://commerce.geometer.dev/install.sh | sh
```

The installer picks the right file for your computer, downloads it and `SHA256SUMS` from the [release page](https://github.com/GeometerLabs/geometer/releases/tag/commerce-v0.1.0), and checks the file before it installs anything. If the check fails it stops and installs nothing. It puts the programs in `$HOME/.local/bin` (set `GEOMETER_BIN_DIR` to use another folder) and tells you how to add that folder to your `PATH` if it is not there yet.

What it installs in that folder is `geometer-commerce`, the main program, `commerce-verify`, which checks signed dispute packs without the network, and `commerce-lint`, which checks a policy file before you use it.

Check that it worked. It prints `0.1.0`:

```bash
geometer-commerce --version
```

## Download by hand {#manual}

Use this when you want to see each step. Open the [release page](https://github.com/GeometerLabs/geometer/releases/tag/commerce-v0.1.0) and download the archive for your computer, and `SHA256SUMS` from the same page.

**Files in release 0.1.0**

| Your computer | File |
| --- | --- |
| Mac with Apple silicon | `geometer-commerce-0.1.0-macos-arm64.tar.gz` |
| Mac with an Intel chip | `geometer-commerce-0.1.0-macos-x86_64.tar.gz` |
| Linux, x86_64 | `geometer-commerce-0.1.0-linux-x86_64.tar.gz` |
| Linux, arm64 | `geometer-commerce-0.1.0-linux-aarch64.tar.gz` |
| Windows, x86_64 | `geometer-commerce-0.1.0-windows-x86_64.zip` (see [Install on Windows](#windows)) |

Each archive holds one folder with the programs, the terms text and a short `README.txt`. The release page also lists `commerce-verify-0.1.0.wasm`, the same checker as a file you can run in a browser or another host. It is optional.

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
tar -xzf geometer-commerce-0.1.0-macos-arm64.tar.gz
mkdir -p ~/.local/bin
cp geometer-commerce-0.1.0-macos-arm64/{geometer-commerce,commerce-verify,commerce-lint} ~/.local/bin/
```

Use the folder name that matches the file you downloaded. Make sure `~/.local/bin` is on your `PATH`.

## Install on Windows {#windows}

There is no installer program on Windows. You download a `.zip`, check it, unpack it and add its folder to your `PATH`. Open PowerShell and run:

```powershell
cd $HOME\Downloads
Invoke-WebRequest https://github.com/GeometerLabs/geometer/releases/download/commerce-v0.1.0/geometer-commerce-0.1.0-windows-x86_64.zip -OutFile geometer-commerce-0.1.0-windows-x86_64.zip
Invoke-WebRequest https://github.com/GeometerLabs/geometer/releases/download/commerce-v0.1.0/SHA256SUMS -OutFile SHA256SUMS
Get-FileHash .\geometer-commerce-0.1.0-windows-x86_64.zip -Algorithm SHA256
Select-String geometer-commerce-0.1.0-windows-x86_64.zip SHA256SUMS
```

The long number from `Get-FileHash` must be the same as the number on the line `Select-String` prints (letter case does not matter). If it differs, delete the file and download it again. Then unpack it and put the folder on your user `PATH`:

```powershell
Expand-Archive .\geometer-commerce-0.1.0-windows-x86_64.zip -DestinationPath $HOME\geometer
$dir = "$HOME\geometer\geometer-commerce-0.1.0-windows-x86_64"
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path","User") + ";$dir", "User")
```

Open a new PowerShell window and check it. It prints `0.1.0`:

```powershell
geometer-commerce.exe --version
```

The folder holds `geometer-commerce.exe`, `commerce-verify.exe` and `commerce-lint.exe`. To update, download the newer `.zip` and unpack it over the old folder. To remove it, delete the folder and take it out of your user `PATH` in Settings, System, About, Advanced system settings, Environment Variables. If you use WSL (Windows Subsystem for Linux), you can instead run the Linux one-line installer above inside WSL.

## The first run {#first-run}

macOS may block a program it has not seen signed, with a message that the developer cannot be verified. This is expected, because the macOS programs are unsigned for now. Either remove the block with one command:

```bash
xattr -d com.apple.quarantine ~/.local/bin/geometer-commerce
```

or open System Settings, go to Privacy and Security, and choose Open Anyway next to the message. You only need to do this once for each file you download by hand. The one-line installer usually avoids it. Linux needs nothing.

Now start it:

```bash
geometer-commerce start
```

This sets up a workspace and opens the Setup Wizard in your browser. Carry on with the [Quickstart](/commerce/quickstart/).

## Free trial and licence {#licence}

Without a licence you can try everything with one store in test mode. That includes the page in your browser, AI assistants, the 15 tests, and the signed records and their check. Test mode means the sample products, or test keys of Stripe or Razorpay.

Real sales need a licence file from Geometer. That means live payment keys, a live store, more than one store, or a server that answers on a public address. Write to hello@geometer.dev and say what you want to run. We send you the file, and this command installs it:

```bash
geometer-commerce licence install ./commerce-licence.gl1
```

`geometer-commerce licence status` shows what you have. You keep the same program, and your workspace stays as it is.

## Update {#update}

Run the one-line installer again. It installs the newest release over the old one and keeps your workspace. Doing it by hand, download the new archive, check it, and copy the programs over the old ones. Run `geometer-commerce --version` to see which one you have.

## Remove {#remove}

Delete the programs:

```bash
rm ~/.local/bin/geometer-commerce ~/.local/bin/commerce-verify ~/.local/bin/commerce-lint
```

Your workspace is a separate folder that you chose or that was created beside where you ran `start`. Delete it too if you no longer need its records.
