# Bot de Telegram

Controla el servidor desde el móvil. Funciona dentro de la página de
configuración: no hay que instalar nada más.

## Configurar

1. En Telegram habla con [@BotFather](https://t.me/BotFather), envía `/newbot` y
   copia el token que te da.
2. En la página de configuración, **Conectar → Bot de Telegram**, pega el token
   y pulsa *Guardar token*.
3. Escríbele a tu bot el comando que aparece en la tarjeta: `/vincular 123456`.
   Solo los chats vinculados pueden usar el bot; el código cambia tras usarse.
4. Pulsa *Auto-conectar* para que Sonarr/Radarr/Lidarr también avisen por el bot.

## Comandos

| Comando | Qué hace |
|---|---|
| `/estado` | RAM, disco y cuántas apps están en marcha |
| `/apps` | apps activadas y su estado |
| `/reiniciar <app>` | reinicia esa app |
| `/desplegar <media\|nas>` | aplica la configuración de la pila y avisa al terminar |
| `/buscar <título>` | busca en Jellyseerr; un botón pide la película o serie |

Además te avisa cuando termina un despliegue o un auto-conectar, y (vía
Sonarr/Radarr/Lidarr) de descargas, importaciones y errores de salud.

*Enviar prueba*, *Desvincular chats* y *Quitar bot* están en la misma tarjeta.
