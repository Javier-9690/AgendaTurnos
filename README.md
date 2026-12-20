# AgendaTurnos

Portal estático de atención ambulatoria para consultar horarios simulados de medicina general, pediatría, cardiología y dermatología. El formulario permite elegir un día, una especialidad y una hora. El envío está desactivado y la aplicación no recoge datos personales.

Nginx sirve los archivos del directorio `src/` dentro de un contenedor. La única consulta automática del portal al cargar la portada es la comprobación de `verificacion.html`, además de los recursos de la página. No hay consultas periódicas en segundo plano, API ni base de datos.

## Preparar el proyecto en Windows

Se necesitan Git, Docker Desktop con contenedores Linux y Docker Compose, un navegador y un editor como Visual Studio Code. Para GitHub Actions se necesita una cuenta de GitHub. La primera descarga de la imagen de Nginx requiere Internet.

Abre la carpeta que contiene `Dockerfile` y `compose.yaml` en el Explorador de archivos. Escribe `cmd` en la barra de direcciones y pulsa Enter. Con Docker Desktop iniciado, ejecuta los comandos de uno en uno.

```bat
git --version
docker version
docker compose version
docker compose config --quiet && echo Compose valido
docker compose config --services
```

El comando `docker version` debe mostrar el cliente y el servidor. El último comando debe mostrar `web`. Si aparece un error de conexión al motor, inicia Docker Desktop y espera a que termine de arrancar. Si Compose no encuentra la configuración, comprueba con `dir` que estés en la raíz del proyecto.

## Estructura

| Archivo o carpeta | Función |
| --- | --- |
| `src/index.html` | Portada, especialidades, horarios simulados y formulario de ejemplo. |
| `src/styles.css` y `src/agenda.js` | Presentación, selección de horarios y consulta del estado al cargar la portada. |
| `src/verificacion.html` | Página de control con el texto `AgendaTurnos OK`. |
| `Dockerfile` | Construye la imagen de Nginx con los cuatro archivos públicos. |
| `compose.yaml` | Define el servicio `web`, el contenedor `agendaturnos-web` y el puerto local 8080. |
| `.github/workflows/ci-cd.yml` | Define los eventos, los tres jobs, las dependencias y la limpieza. |
| `pruebas/comprobar.sh` | Compara la respuesta HTTP con el archivo esperado del commit en los runners de Linux. |
| `evidencias/` | Organiza capturas locales para el portafolio. |
| `.gitignore`, `.dockerignore` y `.gitattributes` | Excluyen archivos privados, limitan el contexto de construcción y normalizan los finales de línea. |

## Flujo de integración y despliegue

GitHub Actions valida los cambios enviados a cualquier rama y las solicitudes de incorporación de cambios (pull requests). El servicio se despliega de forma temporal en el equipo que ejecuta el job de GitHub Actions. El puerto 8080 de ese equipo es independiente del puerto 8080 del PC.

| Job | Pasos y controles | Cuándo se detiene el avance |
| --- | --- | --- |
| `build` | Descarga el código, valida Compose y los archivos obligatorios, construye la imagen, ejecuta `nginx -t` y la guarda como artefacto de la ejecución. | Falta un archivo, la configuración es inválida o falla la creación o entrega de la imagen. |
| `test` | Después de `build`, carga la imagen, levanta un contenedor de prueba y comprueba la portada, el CSS, el JavaScript y la página de verificación. | Una ruta no responde con HTTP 200, el archivo recibido difiere del commit o falta contenido obligatorio. |
| `deploy` | Después de `test`, solo en un push a `main`, carga la misma imagen, inicia Compose y verifica el estado de `web`, la página de control y la portada. | Si es un PR o un push a otra rama se omite. Si falla el inicio o la comprobación, el job falla. |

El nombre del artefacto es `imagen-agendaturnos`. La etiqueta de la imagen es el SHA de la revisión evaluada. La transferencia del archivo `portal.tar` entre los jobs evita reconstruir una imagen diferente durante el despliegue. La imagen se conserva como artefacto por tres días. Si se necesita después, se puede repetir el flujo completo.

### Comportamiento esperado con pruebas correctas

| Evento | build | test | deploy |
| --- | --- | --- | --- |
| Pull request | Se ejecuta | Se ejecuta | Se omite |
| Push a una rama de trabajo | Se ejecuta | Se ejecuta | Se omite |
| Push a `main`, incluida una fusión | Se ejecuta | Se ejecuta | Se ejecuta en el entorno temporal |

Un cambio en una rama con un PR abierto puede generar un evento de cada tipo. Para identificar la validación del PR, revisa que el evento de la ejecución sea `pull_request`. Las dependencias `needs` controlan el orden de los jobs dentro del workflow. El bloqueo de fusiones en GitHub depende por separado de las reglas del repositorio.

Si falla una prueba, el flujo intenta mostrar los logs antes de retirar el contenedor. Los pasos con `if: always()` intentan limpiar el entorno tanto en caso de éxito como de error.

## Ejecutar la versión local

En la carpeta del proyecto, construye la imagen y luego inicia el servicio. La primera construcción descarga Nginx. Los comandos de esta sección funcionan en CMD.

```bat
docker compose build
docker compose up -d
docker compose ps
```

Con el contenedor activo, abre [la portada](http://localhost:8080/) y [la página de verificación](http://localhost:8080/verificacion.html). Elige un horario y comprueba que cambien los campos de la solicitud. El botón de envío debe permanecer deshabilitado. Abrir el HTML directamente desde el disco no comprueba Nginx.

```bat
curl.exe -i http://localhost:8080/verificacion.html
curl.exe -fsS http://localhost:8080/verificacion.html | findstr /C:"AgendaTurnos OK"
```

La verificación requiere una respuesta HTTP 200 y el texto `AgendaTurnos OK`. Un código 200 por sí solo no demuestra que se haya servido la versión correcta. En Actions, `pruebas/comprobar.sh` usa `curl`, `cmp` y `grep` para comprobarlo. No hace falta instalar Bash en el PC ni ejecutar el archivo YAML en CMD.

Si el puerto 8080 está ocupado, identifica primero el servicio con `docker ps` o `netstat -ano | findstr :8080`. Conserva el puerto indicado para la evaluación. Después de modificar el contenido, reconstruye la imagen y vuelve a crear el servicio.

```bat
docker compose up -d --build
```

## Revisar y detener el servicio

```bat
docker logs --timestamps --tail 50 agendaturnos-web
docker stats --no-stream agendaturnos-web
docker compose down
```

Ejecuta el último comando solo al terminar las observaciones. La limpieza del workflow afecta únicamente a su entorno temporal.

## Privacidad y evidencias

No se necesitan claves, tokens ni archivos de configuración privada. El workflow solicita permiso de lectura del contenido. La imagen solo copia los archivos públicos. Antes de publicar, revisa los cambios preparados con `git diff --cached --name-only` y verifica la identidad pública de Git. Mantén las capturas con información personal y el informe fuera del repositorio público. Usa datos de ejemplo.
