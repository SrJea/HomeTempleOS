document.getElementById("content-users").innerHTML = `
<h1 class="page-title">Usuarios y permisos</h1>
<p>Jellyfin permite crear múltiples cuentas con distintos niveles de acceso. No se necesitan cuentas externas; todo se gestiona localmente en el servidor.</p>

<h2>Crear un usuario</h2>
<div class="steps">
<div class="step"><div class="step-body">Ir a <b>Administrador → Usuarios → Nueva cuenta</b></div></div>
<div class="step"><div class="step-body">Definir nombre de usuario y contraseña</div></div>
<div class="step"><div class="step-body">Asignar las bibliotecas accesibles y configurar el control parental si es necesario</div></div>
</div>

<h2>Tipos de cuenta</h2>
<table class="wikitable">
<thead><tr><th>Tipo</th><th>Acceso</th></tr></thead>
<tbody>
<tr><td><b>Administrador</b></td><td>Control total — servidor, bibliotecas, usuarios, configuración</td></tr>
<tr><td><b>Estándar</b></td><td>Reproducción y gestión del propio perfil. Sin acceso al panel de administración</td></tr>
<tr><td><b>Solo reproducción</b></td><td>Reproducción únicamente. No puede modificar metadatos ni crear listas</td></tr>
<tr><td><b>Sin acceso externo</b></td><td>Solo puede conectarse desde la red local</td></tr>
</tbody></table>

<div class="page-nav"><span><a data-page="transcode">← Transcodificación</a></span><span><a data-page="plugins">Plugins →</a></span></div>
<div class="page-categories">Categorías: <a data-page="plugins">Plugins</a> | <a data-page="clients">Clientes</a></div>
`;
