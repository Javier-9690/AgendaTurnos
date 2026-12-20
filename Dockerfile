# Nginx sirve únicamente los archivos públicos de AgendaTurnos.
FROM nginx:1.30-alpine
COPY src/index.html src/styles.css src/agenda.js src/verificacion.html /usr/share/nginx/html/
EXPOSE 80
