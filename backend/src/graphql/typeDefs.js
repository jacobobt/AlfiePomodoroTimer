export const typeDefs = `#graphql
  type ServerStatus {
    service: String!
    status: String!
    database: String!
  }

  type Usuario {
    id: ID!
    nombre: String!
    email: String!
  }

  type AuthPayload {
    token: String!
    usuario: Usuario!
  }

  input RegistrarUsuarioInput {
    nombre: String!
    email: String!
    password: String!
  }

  type Settings {
    focus: Int!
    shortBreak: Int!
    longBreak: Int!
    soundEnabled: Boolean!
    soundVolume: Int!
  }

  input SettingsInput {
    focus: Int!
    shortBreak: Int!
    longBreak: Int!
    soundEnabled: Boolean
    soundVolume: Int
  }

  type Tarea {
    id: ID!
    name: String!
  }

  input TareaInput {
    id: ID!
    name: String!
  }

  type Proyecto {
    id: ID!
    name: String!
    tasks: [Tarea!]!
    createdAt: String!
  }

  input ProyectoInput {
    id: ID!
    name: String!
    tasks: [TareaInput!]!
    createdAt: String
  }

  type Sesion {
    id: ID!
    mode: String!
    projectId: ID
    taskId: ID
    project: String!
    task: String!
    startedAt: String!
    endedAt: String!
    durationSeconds: Int!
    notes: String!
    createdManually: Boolean!
  }

  input SesionInput {
    id: ID!
    mode: String
    projectId: ID
    taskId: ID
    project: String!
    task: String
    startedAt: String!
    endedAt: String!
    durationSeconds: Int!
    notes: String
    createdManually: Boolean
  }

  type DatosEstudio {
    settings: Settings!
    projects: [Proyecto!]!
    sessions: [Sesion!]!
  }

  input DatosEstudioInput {
    settings: SettingsInput!
    projects: [ProyectoInput!]!
    sessions: [SesionInput!]!
  }

  type ResultadoSincronizacion {
    projectCount: Int!
    sessionCount: Int!
    syncedAt: String!
  }

  type Query {
    status: ServerStatus!
    miUsuario: Usuario
    misDatos: DatosEstudio!
  }

  type Mutation {
    registrarUsuario(datos: RegistrarUsuarioInput!): AuthPayload!
    iniciarSesion(email: String!, password: String!): AuthPayload!
    sincronizarDatos(datos: DatosEstudioInput!): ResultadoSincronizacion!
  }
`;
