# Enviar-SiteMaps

> Herramienta automatizada para la sumisión de sitemaps a Google Search Console mediante una cuenta de servicio de Google.

[![GitHub issues](https://img.shields.io/github/issues/saul-greyna/Enviar-SiteMaps?style=flat-square)](https://github.com/saul-greyna/Enviar-SiteMaps/issues)
[![GitHub stars](https://img.shields.io/github/stars/saul-greyna/Enviar-SiteMaps?style=flat-square)](https://github.com/saul-greyna/Enviar-SiteMaps/stargazers)
[![GitHub license](https://img.shields.io/github/license/saul-greyna/Enviar-SiteMaps?style=flat-square)](https://github.com/saul-greyna/Enviar-SiteMaps/blob/main/LICENSE)

---

## Tabla de contenidos

- [Acerca del proyecto](#acerca-del-proyecto)
- [Características](#características)
- [Tecnologías](#tecnologías)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Requisitos previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Uso](#uso)
- [GitHub Actions](#github-actions)
- [Contribución](#contribución)
- [Licencia](#licencia)

---

## Acerca del proyecto

**Enviar-SiteMaps** es un script de Node.js que automatiza el envío de sitemaps XML a Google Search Console para múltiples dominios. Utiliza una cuenta de servicio de Google (Service Account) para autenticarse y enviar los sitemaps configurados en un archivo JSON.

### Dominios configurados

| Dominio | Sitemaps |
|---------|----------|
| `desitec.com.mx` | 7 sitemaps |
| `sistemacontraincendio.com` | 6 sitemaps |
| `equiposdeseguridadmexico.com` | 6 sitemaps |

---

## Características

- Autenticación mediante cuenta de servicio de Google (Service Account)
- Envío masivo de sitemaps para múltiples dominios
- Configuración centralizada en `config/sitemaps.json`
- Formato `sc-domain:` para propiedades de dominio completo en GSC
- Resumen de resultados (éxito/errores) en consola
- Ejecución automatizada via GitHub Actions (cada viernes)

---

## Tecnologías

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| Node.js | ≥ 20 | Runtime |
| TypeScript | ^7.0.2 | Tipado estático |
| tsx | ^4.23.0 | Ejecución directa de TypeScript |
| googleapis | ^173.0.0 | Cliente de APIs de Google |
| google-auth-library | ^10.9.0 | Autenticación con Google |

---

## Estructura del proyecto

```
Enviar-SiteMaps/
├── .github/
│   └── workflows/
│       └── sitemap.yml          # GitHub Actions (cada viernes 13:30 UTC-6)
├── config/
│   └── sitemaps.json            # Lista de sitemaps a enviar
├── src/
│   ├── index.ts                 # Punto de entrada
│   ├── googleAuth.ts            # Autenticación con Service Account
│   └── submitSitemaps.ts        # Lógica de envío de sitemaps
├── package.json
├── tsconfig.json
└── README.md
```

---

## Requisitos previos

- Node.js ≥ 20
- npm
- Una cuenta de servicio de Google con acceso a la API de Search Console
- Archivo de credenciales de la cuenta de servicio (JSON)

---

## Instalación

```bash
# Clonar el repositorio
git clone https://github.com/saul-greyna/Enviar-SiteMaps.git
cd Enviar-SiteMaps

# Instalar dependencias respetando el lockfile
npm ci
```

---

## Configuración

### 1. Credenciales de Google

Necesitas un archivo de credenciales de cuenta de servicio de Google. Puedes crearlo desde la [Consola de Google Cloud](https://console.cloud.google.com/):

1. Crear un proyecto en Google Cloud Console
2. Habilitar la API de Search Console
3. Crear una cuenta de servicio (Service Account)
4. Generar una clave JSON
5. Compartir la propiedad de Search Console con el email de la cuenta de servicio

### 2. Variable de entorno

Exporta las credenciales como variable de entorno:

```bash
export GOOGLE_SERVICE_ACCOUNT_JSON='{"type":"service_account","project_id":"...","private_key":"...","client_email":"..."}'
```

### 3. Configurar sitemaps

Edita `config/sitemaps.json` con tus dominios y sitemaps:

```json
[
  {
    "siteUrl": "sc-domain:tudominio.com",
    "sitemapUrl": "https://tudominio.com/sitemap.xml"
  }
]
```

---

## Uso

```bash
# Verificar los tipos (lo que hace CI antes de enviar)
npm run typecheck

# Ejecutar el envío de sitemaps
npm start
```

### Salida esperada

```
=================================
ENVIANDO 19 SITEMAPS
=================================

Enviando: https://www.desitec.com.mx/sitemap_index.xml
OK Enviado correctamente

Enviando: https://www.desitec.com.mx/post-sitemap.xml
OK Enviado correctamente

=================================
RESUMEN
=================================
Enviados: 19
Errores: 0
=================================
```

Si algún envío falla, el proceso termina con código de salida 1 para que el
workflow de GitHub Actions lo marque como fallido.

### Validación de `config/sitemaps.json`

El archivo se valida antes de contactar a Google. Se rechaza, con un mensaje
que señala la entrada exacta, si el contenido no es un arreglo, si está vacío,
si a alguna entrada le falta `siteUrl` o `sitemapUrl`, si algún valor no es una
URL http(s) o una propiedad de Search Console válida, o si hay entradas
duplicadas.

---

## GitHub Actions

El proyecto incluye un workflow de GitHub Actions (`.github/workflows/sitemap.yml`) que ejecuta automáticamente el envío de sitemaps:

| Evento | Horario |
|--------|---------|
| **Cron programado** | Cada viernes a las 13:30 hora de México (UTC-6) |
| **Manual** | Via `workflow_dispatch` desde GitHub |

### Secretos de GitHub

Configura los siguientes secretos en tu repositorio:

| Secreto | Descripción |
|---------|-------------|
| `GOOGLE_SERVICE_ACCOUNT_JSON` | Contenido JSON de las credenciales de la cuenta de servicio |

---

## Contribución

Las contribuciones son bienvenidas. Para cambios grandes, por favor abre un issue primero para discutir lo que te gustaría cambiar.

1. Haz fork del repositorio
2. Crea una rama para tu feature (`git checkout -b feature/nueva-funcionalidad`)
3. Haz commit de tus cambios (`git commit -m 'Agregar nueva funcionalidad'`)
4. Push a la rama (`git push origin feature/nueva-funcionalidad`)
5. Abre un Pull Request

---

## Licencia

Distribuido bajo la licencia MIT. Consulta `LICENSE` para más información.

---

**Desarrollado por [Saul Greyna](https://github.com/saul-greyna)**
