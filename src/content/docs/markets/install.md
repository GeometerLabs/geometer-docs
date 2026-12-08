---
title: "Install Geometer Markets"
description: "Install Geometer Markets with one command on macOS or Linux, or from the release files (standalone archive or Python wheel), check the download, and start a workspace."
---

Geometer Markets is one program (`geometer-markets`) that holds the Order Guard, the framework, the opt-in modules and the local Guard Console. There is nothing else to install. You can get it as a standalone archive or as a Python wheel that carries the same program.

Release 0.1.0 is the first production release. Every download comes from the [release page](https://github.com/GeometerLabs/geometer/releases/tag/markets-v0.1.0). The macOS programs are not signed yet, so macOS may ask you to allow one once. See [The first run](#first-run).

## Install in one command {#one-line}

```bash
curl -fsSL https://markets.geometer.dev/install.sh | sh
```

The installer picks the right file for your computer, downloads it and `SHA256SUMS` from the release page, and checks the file before it installs anything. If the check fails it stops and installs nothing. It puts `geometer-markets` and `geometer-markets-verify` in `$HOME/.local/bin` (set `GEOMETER_BIN_DIR` to use another folder) and tells you how to add that folder to your `PATH` if it is not there yet.

Check that it worked. It prints `0.1.0`:

```bash
geometer-markets --version
```

## Download by hand {#manual}

Open the [release page](https://github.com/GeometerLabs/geometer/releases/tag/markets-v0.1.0) and download the archive for your computer, and `SHA256SUMS` from the same page.

**Standalone archives in release 0.1.0**

| Your computer | File |
| --- | --- |
| Mac with Apple silicon | `geometer-markets-0.1.0-macos-arm64.tar.gz` |
| Mac with an Intel chip | `geometer-markets-0.1.0-macos-x86_64.tar.gz` |
| Linux, x86_64 | `geometer-markets-0.1.0-linux-x86_64.tar.gz` |
| Linux, arm64 | `geometer-markets-0.1.0-linux-aarch64.tar.gz` |
| Windows, x86_64 | `geometer-markets-0.1.0-windows-x86_64.zip` (see [Install on Windows](#windows)) |

Each archive holds one folder with `geometer-markets`, `geometer-markets-verify`, the terms text and a short `README.txt`.

### Check the download {#check}

Put the file and `SHA256SUMS` in one folder. It must say `OK` for your file. Anything else means the file is damaged: delete it and download it again.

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
tar -xzf geometer-markets-0.1.0-macos-arm64.tar.gz
mkdir -p ~/.local/bin
cp geometer-markets-0.1.0-macos-arm64/{geometer-markets,geometer-markets-verify} ~/.local/bin/
geometer-markets --version
```

Use the folder name that matches the file you downloaded.

## Install the Python wheel {#wheel}

If you write bots in Python, install the wheel for your computer. It puts the `geometer-markets` command on your `PATH` and adds the Python SDK (`geometer_markets.strategy`, `geometer_markets.guard`, `geometer_markets.backtest`), which uses only the Python standard library (Python 3.11 or newer). The wheels are release files, not packages on a public index. Run the one line for your computer.

Mac with Apple silicon:

```bash
pip install https://github.com/GeometerLabs/geometer/releases/download/markets-v0.1.0/geometer_markets-0.1.0-py3-none-macosx_11_0_arm64.whl
```

Mac with an Intel chip:

```bash
pip install https://github.com/GeometerLabs/geometer/releases/download/markets-v0.1.0/geometer_markets-0.1.0-py3-none-macosx_10_15_x86_64.whl
```

Linux, x86_64:

```bash
pip install https://github.com/GeometerLabs/geometer/releases/download/markets-v0.1.0/geometer_markets-0.1.0-py3-none-linux_x86_64.whl
```

Linux, arm64:

```bash
pip install https://github.com/GeometerLabs/geometer/releases/download/markets-v0.1.0/geometer_markets-0.1.0-py3-none-linux_aarch64.whl
```

Windows, x86_64:

```powershell
pip install https://github.com/GeometerLabs/geometer/releases/download/markets-v0.1.0/geometer_markets-0.1.0-py3-none-win_amd64.whl
```

To check a wheel first, download it with `SHA256SUMS` into one folder, run the check above, then `pip install ./<wheel file>`.

## Install on Windows {#windows}

There is no installer program on Windows. You download a `.zip`, check it, unpack it and add its folder to your `PATH`. Open PowerShell and run:

```powershell
cd $HOME\Downloads
Invoke-WebRequest https://github.com/GeometerLabs/geometer/releases/download/markets-v0.1.0/geometer-markets-0.1.0-windows-x86_64.zip -OutFile geometer-markets-0.1.0-windows-x86_64.zip
Invoke-WebRequest https://github.com/GeometerLabs/geometer/releases/download/markets-v0.1.0/SHA256SUMS -OutFile SHA256SUMS
Get-FileHash .\geometer-markets-0.1.0-windows-x86_64.zip -Algorithm SHA256
Select-String geometer-markets-0.1.0-windows-x86_64.zip SHA256SUMS
```

The long number from `Get-FileHash` must be the same as the number on the line `Select-String` prints (letter case does not matter). If it differs, delete the file and download it again. Then unpack it and put the folder on your user `PATH`:

```powershell
Expand-Archive .\geometer-markets-0.1.0-windows-x86_64.zip -DestinationPath $HOME\geometer
$dir = "$HOME\geometer\geometer-markets-0.1.0-windows-x86_64"
[Environment]::SetEnvironmentVariable("Path", [Environment]::GetEnvironmentVariable("Path","User") + ";$dir", "User")
```

Open a new PowerShell window and check it. It prints `0.1.0`:

```powershell
geometer-markets.exe --version
```

The folder holds `geometer-markets.exe` and `geometer-markets-verify.exe`. To update, download the newer `.zip` and unpack it over the old folder. To remove it, delete the folder and take it out of your user `PATH` in Settings, System, About, Advanced system settings, Environment Variables. If you use WSL (Windows Subsystem for Linux), you can instead run the Linux one-line installer above inside WSL.

## The first run {#first-run}

macOS may block a program it has not seen signed, with a message that the developer cannot be verified. This is expected, because the macOS programs are unsigned for now. Remove the block with one command:

```bash
xattr -d com.apple.quarantine ~/.local/bin/geometer-markets
```

or open System Settings, go to Privacy and Security, and choose Open Anyway next to the message. The one-line installer usually avoids this. Linux needs nothing. Then start the guided setup with `geometer-markets start`, described in the [Quickstart](/markets/quickstart/).

## Free core and monthly plans {#licence}

The core is free: the strategy framework, backtest, paper mode, the Order Guard on paper, signed records and offline verify. The paid modules and live trading need a monthly plan. The free and paid parts are listed on the [Markets overview](/markets/). Run `geometer-markets licence renew` to refresh a plan you already have.

## Update {#update}

Run the one-line installer again, or download the newer archive or wheel, check it, and install it over the old one. For a wheel, add `--upgrade` to `pip install`. Run `geometer-markets --version` to see which one you have. Your workspace stays as it is.

## Remove {#remove}

```bash
rm ~/.local/bin/geometer-markets ~/.local/bin/geometer-markets-verify
pip uninstall geometer-markets   # only if you used the wheel
```

Your workspace folder is separate. Delete it too if you no longer need its records.

## Note on JavaScript and `@geometer/markets` on npm {#javascript}

Geometer Markets runs as a program with a Python SDK, not as a Node.js package. If your bot is written in TypeScript or Node.js, run `geometer-markets guard` locally and send standard JSON HTTP requests to `http://127.0.0.1:7878/v1/` (or `/kite/` for Kite Connect shapes) using built-in `fetch`.

## Requirements

| Need | Details |
| --- | --- |
| Operating system | macOS (Apple silicon or Intel), Linux (x86_64 or arm64) or Windows (x86_64). |
| Python (optional) | Python 3.11 or newer if installing the offline wheel (the wheel from the release page). |
| Google Cloud CLI (optional) | `gcloud` installed and signed in to your own Google Cloud project only if you use `geometer-markets address create --gcp`. |
| Broker API app (live only) | Your own broker developer app credentials; not needed for `backtest` or `paper` modes. |

## Initialize your first workspace (`geometer-markets init`)

Run the setup wizard in a new folder:

```bash
mkdir my-trading-box && cd my-trading-box
geometer-markets init
```

The wizard asks four plain questions:

1. **Broker:** choose `paper` to start locally with no broker account, or pick your broker (`zerodha`, `upstox`, `composite`, `xts`, `noren`, `fyers`, or `groww`).
2. **Limits:** review and confirm the starting `limits.json` values. The wizard displays fixed, generic starting numbers clearly marked as uncustomized defaults and requires your explicit confirmation or edits before writing the file — it never computes limits from your personal capital.
3. **Where it runs:** `local` (this machine) or `server` (a cloud VM).
4. **Starter language:** `python` or `go`.

When `init` finishes, it writes a complete paper workspace:

| File / Directory | Purpose |
| --- | --- |
| `config.json` | Loopback Order Guard configuration (`127.0.0.1:7878`, paper mode by default). |
| `limits.json` | Validated fail-flat risk limits you confirmed. |
| `state.db` | Local SQLite state holding hashed local keys, placement claims, and address history. |
| `vault.enc` | AES-256-GCM encrypted vault (`0600`) storing your newly generated Ed25519 record-signing key (on desktop, keys can use your OS keychain). |
| `records/<account>/paper/` | Initialized hash chain containing the opening `limits_change` entry and first signed checkpoint. |
| `bot.py` (or `bot.go`) | A white-box starter example targeting `NSE:NIFTYBEES`. |

The wizard prints two important values to your terminal:

- Your **scoped paper key** (`gm_paper_<key_id>_<secret>`), printed **once** and stored only as a SHA-256 hash. Save it in your environment or secrets manager.
- Your **full 64-hex Ed25519 public key** (`signer_pub_key`), which you can pin later when verifying records offline.

## Next step

- Follow the [Quickstart](/markets/quickstart/) to run your first deterministic backtest, paper bot, and offline record check in under 10 minutes.
- Run `geometer-markets modules` or read [Opt-in modules and Guard Console](/markets/modules/) to preview `gauntlet`, `monitor`, `scenarios`, and `tca` with `--demo`, open the local Guard Console (`http://127.0.0.1:7879/admin`), or refresh a paid lease with `geometer-markets licence renew`.
