# Evidencias del portafolio

Estas carpetas sirven para ordenar el material de trabajo en el PC. Git conserva la estructura y deja fuera las capturas y los registros locales. El informe se mantiene por separado del código público.

| Carpeta | Material que corresponde guardar |
| --- | --- |
| `pipeline/` | Diseño del YAML en el editor, resúmenes de Actions y detalle de los pasos. Distinguir el evento pull_request del push a main. |
| `despliegue/` | Arranque y estado de Compose, portada y respuesta de la ruta de verificación con su dirección visible. |
| `logs/` | Solicitudes y códigos de respuesta con su hora, incluida la prueba de una ruta inexistente. |
| `metricas/` | Mediciones comparables del contenedor con la hora y la condición en que se tomó cada muestra. |

Conserva los archivos originales en privado. Inserta cada captura legible en el informe, junto con su explicación y el contexto de la prueba. Oculta datos personales, correos y credenciales. Si algo falla, conserva también el mensaje de error y documenta la causa comprobada, el cambio y la nueva ejecución. Distingue siempre los resultados esperados de los observados.
