# The desktop

The (free) **Desktop** edition has an environment designed so that anyone
who has used a Mac feels at home: a **menu bar at the top**, a **dock at the bottom**
and window buttons **on the left**.
Underneath it is XFCE, a light desktop that runs well on machines several
years old.

![Desktop layout](img/escritorio.svg)

## The menu bar

| Area | What is there |
|---|---|
| left | the **HomeTempleOS** menu (all applications, settings, shut down) and the name of the active window |
| right | network, sound, battery and notification icons; date and time; session menu (lock, suspend, restart, shut down, log out) |

Each edition's own apps are grouped in the
**HomeTempleOS** submenu of the main menu.

## The dock

The dock appears at the bottom and hides when a window covers it; move the mouse
to the bottom edge to show it.

| Icon | Opens |
|---|---|
| Files | the file explorer (Thunar) |
| Browser | Firefox |
| Terminal | the terminal |
| Main app | the one you chose in the welcome screen (HandBrake, OBS, Tracker Studio, iPhone/iPad, virt-manager…) |
| Wiki | this wiki, offline |
| Settings | the settings manager |
| open windows | to the right of the separator, one per program |

To add a program to the dock: right-click the dock → *Panel →
Add New Items → Launcher*. To remove one: right-click its
icon → *Remove*.

## Windows

- The three buttons at the top-left corner **close**, **minimise** and
  **maximise**, as on macOS.
- Double-click the title bar: maximise or restore.
- Drag a window against the screen edge to make it fill half.

## Useful keyboard shortcuts

| Shortcut | Action |
|---|---|
| `Alt` + `F2` | run a program by name |
| `Ctrl` + `Alt` + `T` | open the terminal |
| `Alt` + `Tab` | switch windows |
| `Ctrl` + `Alt` + `L` | lock the screen |
| `Print Screen` | screenshot |

They can be changed in *Settings → Keyboard → Application Shortcuts*.

## Appearance

The theme is **WhiteSur** with icons in HomeTempleOS green and the **Inter**
typeface. It is changed in *Settings → Appearance* (theme and icons) and *Settings →
Window Manager* (borders). The wallpaper, with right-click on the desktop →
*Desktop Settings*.

![Desktop wallpaper](img/fondo-de-escritorio.jpg)

## Installing more programs

- **Install extra apps (Flathub)**, in the HomeTempleOS menu: installs in one go
  the recommended programs that Debian doesn't include.
- Any Debian program: terminal, `sudo apt install <program>`.

## The welcome screen: what do you use this machine for?

The first time you log in on an installed system, a list appears with
the possible uses (digitising discs, capturing video, music, videos and websites,
phones, virtual machines, old software). Tick yours and HomeTempleOS:

- puts in the dock the main app for the first use you choose;
- offers to install the extra programs for those uses (from Flathub).

All the tools stay in the menu, whatever you choose. You can repeat it
whenever you like: *HomeTempleOS → Welcome* menu.

## Try before you install

If you boot from the USB stick, a welcome window appears with two options:
**Keep trying** or **Install HomeTempleOS**. The *Install HomeTempleOS* icon
stays on the desktop for when you decide. See [Installation](Instalacion.md).
