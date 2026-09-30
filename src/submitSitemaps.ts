import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { google } from "googleapis";
import { getAuthenticatedClient } from "./googleAuth.js";

interface SitemapConfig {
  siteUrl: string;
  sitemapUrl: string;
}

// Enviar los 19 sitemaps seguidos agota la cuota de la API de Search Console
// con facilidad. Una pausa corta entre envíos evita el 429.
const PAUSA_ENTRE_ENVIOS_MS = 1_000;

function dormir(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// "./config/sitemaps.json" se resolvia contra el directorio de trabajo, asi que
// el modulo fallaba si se ejecutaba desde otro sitio. Ahora la ruta se deriva
// de la ubicacion del propio archivo.
const RUTA_CONFIG = fileURLToPath(
  new URL("../config/sitemaps.json", import.meta.url)
);

function esUrlValida(valor: string): boolean {
  try {
    const url = new URL(valor);
    return url.protocol === "https:" || url.protocol === "http:";
  } catch {
    return false;
  }
}

// La config es un archivo escrito a mano: sin esto, una entrada con el nombre
// de la propiedad mal escrito se enviaba tal cual a Google y el job fallaba
// con un error de API en lugar de senalar el problema real.
function validarConfig(
  datos: unknown,
  ruta: string
): SitemapConfig[] {
  if (!Array.isArray(datos)) {
    throw new Error(
      `${ruta} debe contener un arreglo de sitemaps (se recibio ${typeof datos}).`
    );
  }

  if (datos.length === 0) {
    throw new Error(`${ruta} no contiene ningun sitemap.`);
  }

  const vistos = new Set<string>();

  return datos.map((entrada: unknown, indice: number) => {
    const posicion = indice + 1;

    if (typeof entrada !== "object" || entrada === null) {
      throw new Error(
        `${ruta}: la entrada ${posicion} no es un objeto.`
      );
    }

    const { siteUrl, sitemapUrl } = entrada as Record<string, unknown>;

    if (typeof siteUrl !== "string" || siteUrl.trim() === "") {
      throw new Error(
        `${ruta}: la entrada ${posicion} no tiene "siteUrl".`
      );
    }

    if (typeof sitemapUrl !== "string" || sitemapUrl.trim() === "") {
      throw new Error(
        `${ruta}: la entrada ${posicion} no tiene "sitemapUrl".`
      );
    }

    if (!/^sc-domain:\S+$/.test(siteUrl) && !esUrlValida(siteUrl)) {
      throw new Error(
        `${ruta}: "siteUrl" de la entrada ${posicion} no es una propiedad ` +
          `de Search Console valida: ${siteUrl}`
      );
    }

    if (!esUrlValida(sitemapUrl)) {
      throw new Error(
        `${ruta}: "sitemapUrl" de la entrada ${posicion} no es una URL ` +
          `http(s) valida: ${sitemapUrl}`
      );
    }

    const clave = `${siteUrl}|${sitemapUrl}`;

    if (vistos.has(clave)) {
      throw new Error(
        `${ruta}: la entrada ${posicion} esta duplicada ` +
          `(${sitemapUrl}).`
      );
    }

    vistos.add(clave);

    return { siteUrl, sitemapUrl };
  });
}

export async function submitSitemaps() {
  const brutas = JSON.parse(
    await readFile(RUTA_CONFIG, "utf8")
  ) as unknown;

  const sitemaps = validarConfig(brutas, RUTA_CONFIG);

  const auth = await getAuthenticatedClient();

  const searchconsole = google.searchconsole({
    version: "v1",
    auth,
  });

  console.log("\n=================================");
  console.log(`ENVIANDO ${sitemaps.length} SITEMAPS`);
  console.log("=================================\n");

  let success = 0;
  let errors = 0;

  for (const [indice, sitemap] of sitemaps.entries()) {
    try {
      console.log(`Enviando: ${sitemap.sitemapUrl}`);

      await searchconsole.sitemaps.submit({
        siteUrl: sitemap.siteUrl,
        feedpath: sitemap.sitemapUrl,
      });

      console.log("OK Enviado correctamente\n");

      success++;
    } catch (error: unknown) {
      // Antes era "catch (error: any)", que anulaba por completo el chequeo de
      // tipos justo en el punto donde se|reporta el fallo de la API.
      const mensaje =
        error instanceof Error ? error.message : String(error);

      const detalle = (
        error as {
          response?: { data?: { error?: { message?: string } } };
        }
      ).response?.data?.error?.message;

      console.error(`ERROR enviando ${sitemap.sitemapUrl}`);
      console.error(detalle ?? mensaje);
      console.log("");

      errors++;
    }

    if (indice < sitemaps.length - 1) {
      await dormir(PAUSA_ENTRE_ENVIOS_MS);
    }
  }

  console.log("=================================");
  console.log("RESUMEN");
  console.log("=================================");
  console.log(`Enviados: ${success}`);
  console.log(`Errores: ${errors}`);
  console.log("=================================\n");

  if (errors > 0) {
    throw new Error(`${errors} sitemap(s) no pudieron enviarse`);
  }
}