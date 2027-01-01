# Nido and a server, for the future mobile version

[Version française](serveur.md)

**Today, Nido does not connect to any server.** Everything is in a `nido.db` file on your PC.
Installing a server is therefore not enough: sync will also have to be added to the Windows app and the
mobile app. This guide says what is ready, what you can install, and what is still to be written.

Nido is a desktop app: you do not "put" the app on the server. The server only keeps a copy of the data,
which the PC and the phone each keep up to date.

## What is already ready

Each table has three columns designed for this: `id` (unique), `updated_at` (modification date)
and `deleted_at` (soft delete: nothing is erased, so a deletion can travel too).

Tables to sync: `task`, `water`, `mood`, `project`, `time_session`, `setting`, `appointment`,
`shower`, `reminder`, `garden_credit`, `garden_item`, `feeling`.

**`journal_entry` stays on your PC.** The private journal is not sent anywhere, even encrypted.

## 1. Prepare the machine

Any small machine that stays on: an old PC, a Raspberry Pi, a rented server.
At home it is free (apart from electricity).

To reach it from your phone without opening it to the whole internet, install a private network such as
[Tailscale](https://tailscale.com) (free for personal use, needs an account) or
[WireGuard](https://www.wireguard.com) (no account, a bit more technical) on both the machine and the phone.
**Do not open a port on your router**: this data is private.

## 2. Install the server

The simplest in my view: [PocketBase](https://pocketbase.io), a single free and open-source program
with a SQLite database, accounts and an API.

1. Download the version for your system from their page and unzip it into a `nido-server` folder.
2. Start it:

```bash
./pocketbase serve --http=0.0.0.0:8090
```

3. Open the `/_/` address shown in the terminal and create your admin account.
4. Create one collection per table above, with the same fields, plus an "owner" field.
   Restrict each collection to its owner in the access rules.
5. Back up the `pb_data` folder regularly.

## 3. What is still to be written in the apps

1. A "Sync" screen in Settings: server address, sign-in, off by default.
2. **Send** the rows whose `updated_at` is newer than the last sync.
3. **Receive** the server's rows the same way.
4. On conflict, the row with the newest `updated_at` wins.
5. Two points to handle with care:
   - `setting` mixes per-device settings (widget positions) with shared ones;
   - `garden_item` accepts only one copy of each object per scene: if both devices buy the same one
     offline, keep the first.
6. Allow the server address in the app's security settings (`connect-src` in `src-tauri/tauri.conf.json`).

## Meanwhile

To move your data from one computer to another: Settings, "Export my data", then "Import a file".
Avoid opening the same `nido.db` from two devices through a shared folder: the database can get damaged.
