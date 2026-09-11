// models/Permission.js
import mongoose from 'mongoose';

// Small, mostly-static reference list — matches every real admin page's
// nav label exactly (see components/admin/AdminLayout.jsx's menuGroups).
const PermissionSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true }, // e.g. "orders.manage"
    label: { type: String, required: true }, // e.g. "Orders" — matches nav item name
    group: { type: String, required: true }, // e.g. "Commerce" — matches nav group
  },
  { timestamps: true }
);

export default mongoose.models.Permission || mongoose.model('Permission', PermissionSchema);
