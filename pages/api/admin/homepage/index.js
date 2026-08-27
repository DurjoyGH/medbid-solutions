import dbConnect from "@/lib/dbConnect";
import Homepage from "@/models/Homepage";

export default async function handler(req, res) {
  await dbConnect();
  
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');

  if (req.method === "GET") {
    let hp = await Homepage.findOne({});
    if (!hp) {
      hp = await Homepage.create({
        announcement: { text: "" },
        hero: { videoUrl: "https://ateliers.b-cdn.net/hero_vedio.mp4", posterImage: "/hero-poster.png" },
        readyToWear: {
          heading: "Ready To Wear",
          ctaLabel: "Shop Now",
          ctaLink: "/shop",
          textColor: "#4A1D11",
          panels: [
            { image: "/ready-to-wear-one.jpg", alt: "Model wearing a linen overshirt by the coast" },
            { image: "/ready-to-wear-two.JPG", alt: "Model wearing a tailored suit by the coast" }
          ]
        },
        collections: [
          { title: "Linen Edit", image: "/linen-edit-1.JPG", href: "/shop?collection=linen-edit" },
          { title: "Summer Essentials", image: "/summer-essentials-1.JPG", href: "/shop?collection=summer-essentials" },
          { title: "Neutral Ground", image: "/neutral-ground-1.JPG", href: "/shop?collection=neutral-ground" }
        ],
        archives: []
      });
    }
    return res.status(200).json(hp);
  }

  if (req.method === "PUT") {
    try {
      let hp = await Homepage.findOne({});
      if (!hp) {
        hp = await Homepage.create(req.body);
      } else {
        hp.set(req.body);
        await hp.save();
      }
      return res.status(200).json(hp);
    } catch (err) {
      return res.status(500).json({ error: err.message });
    }
  }

  res.setHeader("Allow", ["GET", "PUT"]);
  return res.status(405).end();
}
