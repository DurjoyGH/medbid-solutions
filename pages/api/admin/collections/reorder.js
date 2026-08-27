import dbConnect from "@/lib/dbConnect";
import Collection from "@/models/Collection";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]";

export default async function handler(req, res) {
  if (req.method !== "PUT") return res.status(405).end();
  
  await dbConnect();
  const session = await getServerSession(req, res, authOptions);

  if (!session || !["super_admin", "editor", "order_manager"].includes(session.user.subRole)) {
    return res.status(401).json({ error: "Unauthorized" });
  }

  try {
    const { orderedIds } = req.body;
    if (!orderedIds || !Array.isArray(orderedIds)) return res.status(400).json({ error: "Invalid data" });

    const bulkOps = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { order: index }
      }
    }));

    await Collection.bulkWrite(bulkOps);
    res.status(200).json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
}
