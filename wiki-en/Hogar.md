# Home: cloud, automation and local AI

The **Home** stack is on every server and comes switched off. Switch it on from
the [assistant](Asistente.md) or from *Apps → Home* on the
[setup page](Servidor-configuracion.md).

| App | Address | What for | Recommended memory |
|---|---|---|---|
| Nextcloud | `http://<ip>:8090` | your cloud: files, calendar, contacts, photos | 4 GB |
| Home Assistant | `http://<ip>:8123` | home automation without depending on the cloud | 2 GB |
| Local AI | `http://<ip>:3000` | private AI chat (Ollama + Open WebUI) | 16 GB |

## Nextcloud: your cloud

Nextcloud is an alternative to Google Drive, iCloud or Dropbox that lives on your
server. It includes a database (MariaDB) and a cache (Valkey), already connected.

### The first time

1. Open `http://<ip>:8090`.
2. Choose an **administrator user** and a password. The database is already
   filled in: don't change anything else.
3. Press *Install*. It takes a couple of minutes.

### On the phone and the computer

| Device | App | What it does |
|---|---|---|
| Android / iPhone | Nextcloud (official stores) | see files and upload photos automatically |
| Windows / macOS / Linux | Nextcloud Desktop | syncs a folder on the computer |
| Calendar and contacts | DAVx5 (Android) or iOS's CalDAV/CardDAV account | syncs with your server |

In all of them, the server's address is `http://<ip>:8090`.

> **Example:** create a *Family* folder in Nextcloud, share it with the
> users in your home and switch on automatic camera upload on the phone.
> The photos stay on your server and not in someone else's cloud.

Nextcloud's data is stored in `/DATA/AppData/nextcloud`.

> **Note:** if you log in with a name other than the IP (for example your own
> domain), Nextcloud rejects it as an "untrusted domain". Add it in
> `config/config.php` (`trusted_domains`) or write to us.

## Home Assistant: home automation

Home Assistant controls lights, plugs, thermostats, blinds, sensors and
cameras from almost any brand, and lets you automate them without relying on
outside servers.

### The first time

1. Open `http://<ip>:8123` and create your account.
2. Enter your home's location (for sunrise, the weather…).
3. Home Assistant **discovers by itself** many devices on your network (Chromecast,
   Philips Hue, TVs, printers…). Accept the ones you want.

### Examples of automations

| When… | Then… |
|---|---|
| the sun sets | turn on the living-room light at 40 % |
| nobody is home (phones away) | turn off all the smart plugs |
| the washing machine's sensor stops drawing power | notify you on your phone |
| it is 7:30 on a working day | raise the blinds and turn on the coffee machine |

They are created in *Settings → Automations and scenes → Create automation*, with
a visual editor. The **Home Assistant** app (Android and iOS) notifies you and lets you
control the house from your phone.

> **Technical note:** Home Assistant uses the server's own network to find
> devices, so it always listens on port **8123** (it cannot be
> changed from the page). For Zigbee or Z-Wave you need a USB adapter;
> plug it into the server and add it in *Settings → Devices*.

Configuration in `/DATA/AppData/homeassistant`.

## Local AI {#ia-local}

An artificial intelligence chat that runs **inside your server**: what you
type doesn't leave home. **Ollama** runs the models and **Open WebUI** is the
chat page, similar to those of commercial services.

### The first time

1. Open `http://<ip>:3000` and create the administrator account (the first one to
   sign up becomes one).
2. Download a model: user icon → *Settings → Models* (or
   *Admin panel → Settings → Models*) and type its name. The full list
   is at [ollama.com/library](https://ollama.com/library).
3. Choose the model at the top left and start typing.

### Which model to choose

| Server memory | Approximate model size | Examples |
|---|---|---|
| 8 GB | models of 1 to 3 billion parameters | `llama3.2:3b`, `qwen2.5:3b` |
| 16 GB | up to about 8 billion | `llama3.1:8b`, `mistral:7b` |
| 32 GB or more | 14 billion or more | `qwen2.5:14b` |

It runs on the processor alone; it is slower than a cloud service, but
private and with no quotas. Models are stored in `/DATA/AppData/ollama`.

> **Ways to use it:** summarise a long document, proofread a text, translate,
> explain a program's error or help you write a Home Assistant
> automation.

## Switching an app off or removing it

Switch its toggle off and press *Save and deploy*. The app stops, but its
data is kept in `/DATA/AppData/<app>` in case you switch it on again.
