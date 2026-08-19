import mongoose from "mongoose";

const { Schema } = mongoose;

const tareaSchema = new Schema(
  {
    clientId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
  },
  { _id: false },
);

const proyectoSchema = new Schema(
  {
    usuarioId: { type: Schema.Types.ObjectId, ref: "Usuario", required: true, index: true },
    clientId: { type: String, required: true, trim: true },
    name: { type: String, required: true, trim: true, maxlength: 120 },
    tasks: { type: [tareaSchema], default: [] },
    clientCreatedAt: { type: Date, default: null },
  },
  { collection: "proyectos", timestamps: true },
);

// Un mismo usuario no puede sincronizar dos veces el mismo proyecto local.
proyectoSchema.index({ usuarioId: 1, clientId: 1 }, { unique: true });

export const Proyecto = mongoose.models.Proyecto || mongoose.model("Proyecto", proyectoSchema);

