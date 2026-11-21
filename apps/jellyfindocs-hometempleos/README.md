# HomeTempleOS adaptation of the Jellyfin guide

`hometempleos.js` adapts [SrJea/jellyfindocs](https://github.com/SrJea/jellyfindocs)
(vendored untouched in `../jellyfindocs`) to hometempleos. At image build time
`scripts/build-core.sh` copies it to `/opt/hometempleos/jellyfindocs/hometempleos/` and adds
its `<script>` after the guide's pages. It:

- adds a **Jellyfin en HomeTempleOS** page (first in the sidebar, the landing page):
  setup steps, this server's apps with their real links, paths, updating;
- adds **«En este servidor»** notices to install, setup wizard, media folders,
  scrapers, transcoding, Live TV, users, plugins, clients, sources, music and
  troubleshooting, using the guide's own `.notice` styles;
- on a server (`:8731/jellyfin-docs/`) reads `/api/public` (edition, IP, ports,
  enabled apps, data folder) and swaps the guide's example address
  (`192.168.1.X`, `localhost:8096`) for the real one when Jellyfin runs there;
- on the desktop copy (`file://`) it keeps `<ip-del-servidor>` placeholders.

Updating the guide = replacing `../jellyfindocs`; this file keeps working as long
as the pages keep their `content-<page>` ids.
