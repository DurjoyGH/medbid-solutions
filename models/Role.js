// models/Role.js
import mongoose from 'mongoose';

const RoleSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    description: { type: String, default: '' },
    // Array of Permission.code strings — the Mongo-idiomatic equivalent of
    // DB Design's role_permissions join table (no join needed for an
    // embedded array on the owning side).
    permissions: [{ type: String, ref: 'Permission' }],
    isSystemRole: { type: Boolean, default: false }, // protects super_admin/editor/order_manager/viewer from deletion
  },
  { timestamps: true }
);

export default mongoose.models.Role || mongoose.model('Role', RoleSchema);
