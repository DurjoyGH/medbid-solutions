// pages/api/dev/clear-pathao-token.js — delete after running once
import dbConnect from "@/lib/mongodb";
import PathaoToken from "@/models/PathaoToken";

export default async function handler(req, res) {
await dbConnect();
await PathaoToken.deleteMany({});
res.status(200).json({ cleared: true });
}