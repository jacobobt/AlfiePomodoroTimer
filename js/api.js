const TOKEN_STORAGE_KEY = "alfie-auth-token";
const USER_STORAGE_KEY = "alfie-auth-user";
const LOCAL_HOSTS = ["localhost", "127.0.0.1"];
const CONFIGURED_GRAPHQL_URL = document.querySelector('meta[name="alfie-api-url"]')?.content.trim();
const IS_LOCAL = LOCAL_HOSTS.includes(window.location.hostname);

// En local usamos el servidor del ordenador. GitHub Pages utilizara la URL de la etiqueta meta.
const GRAPHQL_URL = IS_LOCAL ? "http://localhost:4000/graphql" : CONFIGURED_GRAPHQL_URL;

async function graphqlRequest(query, variables = {}, token = null) {
  if (!GRAPHQL_URL) {
    throw new Error("La URL del backend de Alfie todavía no está configurada.");
  }

  let response;

  try {
    response = await fetch(GRAPHQL_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ query, variables }),
    });
  } catch {
    throw new Error("No se pudo conectar con el backend de Alfie.");
  }

  const result = await response.json().catch(() => null);

  if (!response.ok || result?.errors?.length) {
    throw new Error(result?.errors?.[0]?.message || "El backend devolvió un error.");
  }

  return result.data;
}

export async function registerUser(nombre, email, password) {
  const query = `
    mutation RegistrarUsuario($datos: RegistrarUsuarioInput!) {
      registrarUsuario(datos: $datos) {
        token
        usuario { id nombre email }
      }
    }
  `;
  const data = await graphqlRequest(query, { datos: { nombre, email, password } });
  return data.registrarUsuario;
}

export async function loginUser(email, password) {
  const query = `
    mutation IniciarSesion($email: String!, $password: String!) {
      iniciarSesion(email: $email, password: $password) {
        token
        usuario { id nombre email }
      }
    }
  `;
  const data = await graphqlRequest(query, { email, password });
  return data.iniciarSesion;
}

export async function getCurrentUser(token) {
  const data = await graphqlRequest(
    "query MiUsuario { miUsuario { id nombre email } }",
    {},
    token,
  );
  return data.miUsuario;
}

export async function uploadStudyData(token, studyData) {
  const query = `
    mutation SincronizarDatos($datos: DatosEstudioInput!) {
      sincronizarDatos(datos: $datos) {
        projectCount
        sessionCount
        syncedAt
      }
    }
  `;
  // El sonido es una preferencia del dispositivo. Enviamos a MongoDB solo
  // los ajustes compartidos para mantener compatibilidad con el backend anterior.
  const cloudData = {
    ...studyData,
    settings: {
      focus: studyData.settings.focus,
      shortBreak: studyData.settings.shortBreak,
      longBreak: studyData.settings.longBreak,
    },
  };
  const data = await graphqlRequest(query, { datos: cloudData }, token);
  return data.sincronizarDatos;
}

export async function downloadStudyData(token) {
  const query = `
    query MisDatos {
      misDatos {
        settings { focus shortBreak longBreak }
        projects {
          id name createdAt
          tasks { id name }
        }
        sessions {
          id mode projectId taskId project task startedAt endedAt
          durationSeconds notes createdManually
        }
      }
    }
  `;
  const data = await graphqlRequest(query, {}, token);
  return data.misDatos;
}

export function saveSession(token, usuario) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
  localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(usuario));
}

export function loadSavedSession() {
  const token = localStorage.getItem(TOKEN_STORAGE_KEY);
  const savedUser = localStorage.getItem(USER_STORAGE_KEY);

  if (!token || !savedUser) return null;

  try {
    return { token, usuario: JSON.parse(savedUser) };
  } catch {
    clearSession();
    return null;
  }
}

export function clearSession() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
  localStorage.removeItem(USER_STORAGE_KEY);
}
