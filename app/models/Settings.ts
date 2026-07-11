import mongoose from "mongoose";

const SettingsSchema = new mongoose.Schema({
  memory: {
    type: String,
    default: '',
  },
  updatedAt: {
    type: Date,
    default: Date.now,
  },
});

SettingsSchema.pre("save", function () {
  this.updatedAt = new Date();
});

const Settings = mongoose.models.Settings || mongoose.model("Settings", SettingsSchema);

export default Settings;
