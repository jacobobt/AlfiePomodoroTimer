import mongoose from "mongoose";

const { Schema } = mongoose;

const usuarioSchema = new Schema(
  {
    nombre: {
      type: String,
      required: [true, "El nombre es obligatorio."],
      trim: true,
      minlength: [2, "El nombre debe tener al menos 2 caracteres."],
      maxlength: [80, "El nombre no puede superar los 80 caracteres."],
    },
    email: {
      type: String,
      required: [true, "El email es obligatorio."],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [120, "El email no puede superar los 120 caracteres."],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "El email no tiene un formato válido."],
    },
    passwordHash: {
      type: String,
      required: true,
      // Evita devolver el hash por accidente en consultas normales.
      select: false,
    },
    settings: {
      // Debe coincidir con SETTINGS_LIMITS.focus del frontend.
      focus: { type: Number, min: 1, max: 420, default: 25 },
      shortBreak: { type: Number, min: 1, max: 60, default: 5 },
      longBreak: { type: Number, min: 1, max: 90, default: 15 },
      soundEnabled: { type: Boolean, default: true },
      soundVolume: { type: Number, min: 0, max: 100, default: 60 },
    },
  },
  {
    collection: "usuarios",
    timestamps: true,
  },
);

export const Usuario = mongoose.models.Usuario || mongoose.model("Usuario", usuarioSchema);
