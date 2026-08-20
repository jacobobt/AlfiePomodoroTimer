import { requireUser } from "../auth/auth.js";
import { Proyecto } from "../models/Proyecto.js";
import { Sesion } from "../models/Sesion.js";
import { Usuario } from "../models/Usuario.js";

function projectForClient(project) {
  return {
    id: project.clientId,
    name: project.name,
    tasks: project.tasks.map((task) => ({ id: task.clientId, name: task.name })),
    createdAt: (project.clientCreatedAt || project.createdAt).toISOString(),
  };
}

function sessionForClient(session) {
  return {
    id: session.clientId,
    mode: session.mode,
    projectId: session.projectId,
    taskId: session.taskId,
    project: session.project,
    task: session.task,
    startedAt: session.startedAt.toISOString(),
    endedAt: session.endedAt.toISOString(),
    durationSeconds: session.durationSeconds,
    notes: session.notes,
    createdManually: session.createdManually,
  };
}

export const studyResolvers = {
  Query: {
    misDatos: async (parent, args, context) => {
      const usuario = requireUser(context.usuario);
      const [projects, sessions] = await Promise.all([
        Proyecto.find({ usuarioId: usuario._id }).sort({ createdAt: 1 }).lean(),
        Sesion.find({ usuarioId: usuario._id }).sort({ startedAt: 1 }).lean(),
      ]);

      return {
        settings: {
          focus: usuario.settings?.focus || 25,
          shortBreak: usuario.settings?.shortBreak || 5,
          longBreak: usuario.settings?.longBreak || 15,
          soundEnabled: usuario.settings?.soundEnabled !== false,
          soundVolume: usuario.settings?.soundVolume ?? 60,
        },
        projects: projects.map(projectForClient),
        sessions: sessions.map(sessionForClient),
      };
    },
  },
  Mutation: {
    sincronizarDatos: async (parent, { datos }, context) => {
      const usuario = requireUser(context.usuario);
      const projectIds = datos.projects.map((project) => String(project.id));
      const sessionIds = datos.sessions.map((session) => String(session.id));
      const normalizedSettings = {
        focus: datos.settings.focus,
        shortBreak: datos.settings.shortBreak,
        longBreak: datos.settings.longBreak,
        // Durante el despliegue, una pestaña antigua puede no enviar todavía
        // estos campos. Conservamos entonces el valor que ya tenía el usuario.
        soundEnabled: datos.settings.soundEnabled ?? usuario.settings?.soundEnabled ?? true,
        soundVolume: datos.settings.soundVolume ?? usuario.settings?.soundVolume ?? 60,
      };

      const projectOperations = datos.projects.map((project) => ({
        replaceOne: {
          filter: { usuarioId: usuario._id, clientId: String(project.id) },
          replacement: {
            usuarioId: usuario._id,
            clientId: String(project.id),
            name: project.name,
            tasks: project.tasks.map((task) => ({
              clientId: String(task.id),
              name: task.name,
            })),
            clientCreatedAt: project.createdAt || null,
          },
          upsert: true,
        },
      }));

      const sessionOperations = datos.sessions.map((session) => ({
        replaceOne: {
          filter: { usuarioId: usuario._id, clientId: String(session.id) },
          replacement: {
            usuarioId: usuario._id,
            clientId: String(session.id),
            mode: session.mode || "focus",
            projectId: session.projectId || "",
            taskId: session.taskId || "",
            project: session.project,
            task: session.task || "",
            startedAt: session.startedAt,
            endedAt: session.endedAt,
            durationSeconds: session.durationSeconds,
            notes: session.notes || "",
            createdManually: Boolean(session.createdManually),
          },
          upsert: true,
        },
      }));

      if (projectOperations.length) await Proyecto.bulkWrite(projectOperations);
      if (sessionOperations.length) await Sesion.bulkWrite(sessionOperations);

      await Promise.all([
        Proyecto.deleteMany({
          usuarioId: usuario._id,
          ...(projectIds.length ? { clientId: { $nin: projectIds } } : {}),
        }),
        Sesion.deleteMany({
          usuarioId: usuario._id,
          ...(sessionIds.length ? { clientId: { $nin: sessionIds } } : {}),
        }),
        Usuario.updateOne({ _id: usuario._id }, { $set: { settings: normalizedSettings } }, { runValidators: true }),
      ]);

      return {
        projectCount: projectIds.length,
        sessionCount: sessionIds.length,
        syncedAt: new Date().toISOString(),
      };
    },
  },
};
