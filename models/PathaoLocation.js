// models/PathaoLocation.js
import mongoose from "mongoose";

const CitySchema = new mongoose.Schema({
  city_id: { type: Number, required: true, unique: true },
  city_name: { type: String, required: true },
});

const ZoneSchema = new mongoose.Schema({
  zone_id: { type: Number, required: true, unique: true },
  zone_name: { type: String, required: true },
  city_id: { type: Number, required: true, index: true },
});

const AreaSchema = new mongoose.Schema({
  area_id: { type: Number, required: true, unique: true },
  area_name: { type: String, required: true },
  zone_id: { type: Number, required: true, index: true },
});

export const PathaoCity = mongoose.models.PathaoCity || mongoose.model("PathaoCity", CitySchema);
export const PathaoZone = mongoose.models.PathaoZone || mongoose.model("PathaoZone", ZoneSchema);
export const PathaoArea = mongoose.models.PathaoArea || mongoose.model("PathaoArea", AreaSchema);