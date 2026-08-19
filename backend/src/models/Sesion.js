import mongoose from "mongoose";

const { Schema } = mongoose;

const sesionSchema = new Schema(
  {
    usuarioId: { type: Schema.Types.ObjectId, ref: "Usuario", required: true, index: true },
    clientId: { type: String, required: true, trim: true },
    mode: { type: String, enum: ["focus"], default: "focus" },
    projectId: { type: String, default: "" },
    taskId: { type: String, default: "" },
    project: { type: String, required: true, trim: true, maxlength: 120 },
    task: { type: String, default: "", trim: true, maxlength: 120 },
    startedAt: { type: Date, required: true },
    endedAt: { type: Date, required: true },
    durationSeconds: { type: Number, required: true, min: 1 },
    notes: { type: String, default: "", maxlength: 2000 },
    createdManually: { type: Boolean, default: false },
  },
  { collection: "sesiones", timestamps: true },
);

sesionSchema.index({ usuarioId: 1, clientId: 1 }, { unique: true });
sesionSchema.index({ usuarioId: 1, startedAt: -1 });

export const Sesion = mongoose.models.Sesion || mongoose.model("Sesion", sesionSchema);

