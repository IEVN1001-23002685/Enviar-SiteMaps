import { google } from "googleapis";

const SCOPES = [
  "https://www.googleapis.com/auth/webmasters",
];

interface ServiceAccountCredentials {
  type: string;
  project_id?: string;
  private_key_id?: string;
  private_key: string;
  client_email: string;
  client_id?: string;
  token_uri?: string;
}

function getServiceAccountCredentials(): ServiceAccountCredentials {
  const rawCredentials =
    process.env.GOOGLE_SERVICE_ACCOUNT_JSON;

  if (!rawCredentials) {
    throw new Error(
      "No se encontró la variable GOOGLE_SERVICE_ACCOUNT_JSON."
    );
  }

  let credentials: ServiceAccountCredentials;

  try {
    credentials = JSON.parse(
      rawCredentials
    ) as ServiceAccountCredentials;
  } catch {
    throw new Error(
      "GOOGLE_SERVICE_ACCOUNT_JSON no contiene un JSON válido."
    );
  }

  if (
    credentials.type !== "service_account" ||
    !credentials.client_email ||
    !credentials.private_key
  ) {
    throw new Error(
      "Las credenciales no corresponden a una cuenta de servicio válida."
    );
  }

  credentials.private_key =
    credentials.private_key.replace(/\\n/g, "\n");

  return credentials;
}

// El tipo de retorno se anota con InstanceType<typeof google.auth.GoogleAuth> y
// no con GoogleAuth<AuthClient> de google-auth-library: el proyecto tiene dos
// copias de esa libreria (la directa 10.9.0 y la anidada 10.5.0 que usa
// googleapis), y anotar con la directa hacia un tipo no portable (TS2883).
export async function getAuthenticatedClient(): Promise<
  InstanceType<typeof google.auth.GoogleAuth>
> {
  const credentials = getServiceAccountCredentials();

  const auth = new google.auth.GoogleAuth({
    credentials,
    scopes: SCOPES,
  });

  return auth;
}