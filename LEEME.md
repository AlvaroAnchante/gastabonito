# GastaBonito para iPhone

App web instalable. Tus datos se guardan solo en el teléfono y funciona sin internet.

## 1. Publicarla en GitHub Pages (gratis, una sola vez)

1. En github.com crea un repositorio **público** llamado `gastabonito`.
2. Descomprime este zip. En el repositorio pulsa **Add file → Upload files** y arrastra **el contenido** de la carpeta (`index.html` debe quedar en la raíz).
3. Pulsa **Commit changes**.
4. Ve a **Settings → Pages**. En *Branch* elige `main` y `/ (root)`, y pulsa **Save**.
5. Tras uno o dos minutos la app estará en `https://alvaroanchante.github.io/gastabonito/`

El código es público, pero no contiene ningún dato tuyo: tus movimientos nunca salen del teléfono.
No subas a ese repositorio tus copias de seguridad ni tus Excel.

## 2. Instalarla en el iPhone

1. Abre esa dirección en **Safari**.
2. Toca **Compartir → Añadir a pantalla de inicio**.
3. Abre GastaBonito desde su icono y empieza ahí. Lo que guardes en Safari no pasa a la app instalada.

## 3. Traer tus datos

1. En GastaBonito dentro de Claude: **menú → Copia de seguridad → Guardar una copia**.
2. En la app del iPhone: **menú → Copia de seguridad → Restaurar una copia** y elige ese archivo.

Si borras la app del iPhone se borran sus datos. Guarda una copia de vez en cuando.

## 4. Activar «Sincronizar» con Gmail (opcional)

Todo lo demás funciona sin este paso. Google exige que cada app tenga su propio permiso:

1. Entra en https://console.cloud.google.com con la cuenta de Gmail que recibe los avisos y crea un proyecto.
2. En **APIs y servicios → Biblioteca**, busca **Gmail API** y pulsa **Habilitar**.
3. Configura la **pantalla de consentimiento**: tipo *Externo*, en modo *Prueba*, y añade tu correo como **usuario de prueba**.
4. En **Credenciales → Crear credenciales → ID de cliente de OAuth**, elige **Aplicación web**.
5. En *Orígenes autorizados de JavaScript* pon `https://alvaroanchante.github.io`
6. En *URI de redireccionamiento autorizados* pon `https://alvaroanchante.github.io/gastabonito/` (con la barra final).
7. Copia el **ID de cliente** (termina en `.apps.googleusercontent.com`), pégalo entre las comillas de `config.js` y vuelve a subir ese archivo.

Google avisará de que la app «no está verificada»: es normal, porque es tuya y está en modo prueba.
La app solo pide leer el correo, busca únicamente los avisos de BCP, Yape y Scotiabank, y pide permiso otra vez cuando pasa una hora.

## Widget para iPhone

El widget guarda lo que anotas en el propio widget. Para pasarlo a la app: toca **Pasar** en el widget, luego **Copiar**, abre GastaBonito desde tu pantalla de inicio y elige **Pegar del widget** en el menú. Los movimientos viajan en la parte del enlace que va después de `#`, que el navegador no envía al servidor.
