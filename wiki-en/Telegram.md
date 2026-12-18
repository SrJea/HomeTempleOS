# Telegram bot

Control the server from your phone. It works inside the setup page: there is
nothing else to install.

## Setting up

1. In Telegram talk to [@BotFather](https://t.me/BotFather), send `/newbot` and
   copy the token it gives you.
2. On the setup page, **Connect → Telegram bot**, paste the token
   and press *Save token*.
3. Send your bot the command shown on the card: `/vincular 123456`.
   Only linked chats can use the bot; the code changes after it is used.
4. Press *Auto-connect* so Sonarr/Radarr/Lidarr also notify through the bot.

## Commands

The bot's commands are in Spanish.

| Command | What it does |
|---|---|
| `/estado` | RAM, disk and how many apps are running |
| `/apps` | switched-on apps and their state |
| `/reiniciar <app>` | restarts that app |
| `/desplegar <media\|nas>` | applies the stack's configuration and tells you when done |
| `/buscar <title>` | searches Jellyseerr; a button requests the film or show |

It also notifies you when a deployment or an auto-connect finishes, and (through
Sonarr/Radarr/Lidarr) about downloads, imports and health errors.

*Send test*, *Unlink chats* and *Remove bot* are on the same card.
