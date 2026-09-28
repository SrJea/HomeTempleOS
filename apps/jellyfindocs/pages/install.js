document.getElementById("content-install").innerHTML = `
<h1 class="page-title">Instalación</h1>
<p>Jellyfin puede instalarse directamente en el sistema operativo o como contenedor Docker. Docker es el método recomendado por su facilidad de actualización y aislamiento del sistema. Una vez instalado, accede a <code>http://localhost:8096</code> para el <a data-page="setup-wizard">asistente de configuración inicial</a>.</p>

<h2>Docker Compose</h2>
<p>Crea un archivo <code>docker-compose.yml</code>:</p>
<pre><span class="val">services</span>:
  <span class="val">jellyfin</span>:
    <span class="kw">image</span>: jellyfin/jellyfin:latest
    <span class="kw">container_name</span>: jellyfin
    <span class="kw">restart</span>: unless-stopped
    <span class="kw">ports</span>:
      - <span class="str">8096:8096</span>
    <span class="kw">volumes</span>:
      - <span class="str">./config:/config</span>
      - <span class="str">./cache:/cache</span>
      - <span class="str">/mnt/media:/media:ro</span>
    <span class="kw">environment</span>:
      - <span class="str">JELLYFIN_PublishedServerUrl=http://192.168.1.X:8096</span></pre>
<pre>docker compose up -d</pre>

<h2>Linux nativo — Ubuntu / Debian</h2>
<div class="steps">
<div class="step"><div class="step-body"><b>Importar clave GPG</b><pre style="margin-top:5px">curl -fsSL https://repo.jellyfin.org/ubuntu/jellyfin_team.gpg.key \\
  | sudo gpg --dearmor -o /etc/apt/trusted.gpg.d/jellyfin.gpg</pre></div></div>
<div class="step"><div class="step-body"><b>Instalar</b><pre style="margin-top:5px">sudo apt update && sudo apt install jellyfin -y</pre></div></div>
<div class="step"><div class="step-body"><b>Habilitar el servicio</b><pre style="margin-top:5px">sudo systemctl enable --now jellyfin</pre></div></div>
</div>

<h2>Windows</h2>
<p>Descarga el instalador <code>.exe</code> desde <a href="https://jellyfin.org/downloads" target="_blank">jellyfin.org/downloads</a>. El instalador configura Jellyfin como servicio de Windows y lo inicia automáticamente con el sistema.</p>
<div class="notice warn"><b>Nota:</b> En Windows, la aceleración NVIDIA funciona sin configuración adicional. Para Intel QSV se recomienda Docker con WSL2.</div>

<h2>macOS</h2>
<div class="steps">
<div class="step"><div class="step-body"><b>Instalar con Homebrew</b><pre style="margin-top:5px">brew install jellyfin</pre></div></div>
<div class="step"><div class="step-body"><b>Iniciar como servicio</b><pre style="margin-top:5px">brew services start jellyfin</pre></div></div>
<div class="step"><div class="step-body"><b>Alternativa — Docker Desktop</b> Instala Docker Desktop para Mac y usa el mismo <code>docker-compose.yml</code> sin cambios.</div></div>
</div>
<div class="notice warn"><b>Limitación:</b> La aceleración hardware en macOS tiene soporte limitado. Apple Silicon (M1/M2/M3) puede usar VideoToolbox para H.264/H.265, pero para un servidor dedicado Linux sigue siendo la opción más completa.</div>
<p>El cliente de escritorio para macOS es <b>Jellyfin Media Player</b>, disponible en jellyfin.org/downloads. Véase también: <a data-page="clients">Todos los clientes</a>.</p>

<div class="page-nav"><span><a data-page="intro">← Introducción</a></span><span><a data-page="setup-wizard">Asistente de configuración →</a></span></div>
<div class="page-categories">Categorías: <a data-page="intro">Introducción</a> | <a data-page="setup-wizard">Asistente</a></div>
`;
