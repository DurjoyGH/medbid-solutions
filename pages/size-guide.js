// pages/size-guide.js
import Head from 'next/head';
import Layout from '@/components/layout/Layout';
import ContentHero from '@/components/content/ContentHero';

const guides = [
  {
    name: 'Electronics — Screen Size Guide',
    description: 'Diagonal screen measurements in inches. Use this to compare TVs, monitors, and tablets by the best fit for your space.',
    headers: ['Size Label', 'Screen (inches)', 'Ideal Viewing Distance', 'Best For'],
    rows: [
      ['Small',       '24"–32"', '1.5 m – 2 m', 'Desktop monitor, bedroom TV'],
      ['Medium',      '40"–50"', '2 m – 3 m',   'Living room, office'],
      ['Large',       '55"–65"', '3 m – 4 m',   'Open living room, conference room'],
      ['Extra Large', '70"+',    '4 m+',         'Large hall, commercial display'],
    ],
    tip: 'Measure your wall space and sitting distance before choosing. A 55" TV at 1.5 m feels overwhelming; a 32" at 4 m is too small.',
  },
  {
    name: 'Home Appliances — Capacity Guide',
    description: 'Recommended capacity ranges by household size for washing machines, refrigerators, and air conditioners.',
    headers: ['Appliance', 'Household Size', 'Recommended Capacity', 'Note'],
    rows: [
      ['Washing Machine', '1–2 people',    '6–7 kg',    'Compact, energy-efficient'],
      ['Washing Machine', '3–5 people',    '8–10 kg',   'Standard family load'],
      ['Refrigerator',    '1–2 people',    '150–250 L', 'Single door'],
      ['Refrigerator',    '3–5 people',    '300–450 L', 'Double door'],
      ['AC (Ton)',        'Up to 120 sq ft', '1.0 Ton', '—'],
      ['AC (Ton)',        '120–200 sq ft', '1.5 Ton',   'Most common'],
      ['AC (Ton)',        '200–300 sq ft', '2.0 Ton',   'Large room'],
    ],
    tip: 'For air conditioners, account for ceiling height and sun exposure. A south-facing room may need 0.5 ton more than the guide suggests.',
  },
  {
    name: 'Bags & Accessories — Bag Size Guide',
    description: 'Approximate capacity and dimensions for backpacks and bags listed on MedBid Solutions.',
    headers: ['Size', 'Volume (Litres)', 'Best For', 'Laptop Fit'],
    rows: [
      ['Small',       '10–15 L', 'Day trips, school, gym',       'Up to 13"'],
      ['Medium',      '20–30 L', 'Work bag, travel day pack',     'Up to 15.6"'],
      ['Large',       '35–50 L', 'Weekend travel, hiking',        'Up to 17"'],
      ['Extra Large', '55 L+',   'Multi-day travel, camping',     'Varies'],
    ],
    tip: 'If you carry a laptop daily, check the dedicated laptop compartment size listed on the product page — volume alone does not guarantee fit.',
  },
  {
    name: 'Sportswear — Clothing Size Chart',
    description: 'General size guide for sportswear and activewear. Actual fit may vary by brand; check individual product pages for brand-specific sizing.',
    headers: ['Size Label', 'Chest (cm)', 'Waist (cm)', 'Hip (cm)'],
    rows: [
      ['XS',  '80–84',   '62–66', '86–90'],
      ['S',   '84–88',   '66–70', '90–94'],
      ['M',   '88–94',   '70–76', '94–100'],
      ['L',   '94–100',  '76–82', '100–106'],
      ['XL',  '100–108', '82–90', '106–114'],
      ['2XL', '108–116', '90–98', '114–122'],
    ],
    tip: 'Measure your chest at its widest point and your waist at the narrowest. If you are between sizes, size up for a relaxed fit or size down for a compression fit.',
  },
];

export default function SizeGuidePage() {
  return (
    <>
      <Head>
        <title>Size & Spec Guide | MedBid Solutions</title>
        <meta name="description" content="Sizing and spec charts for electronics, appliances, bags, and sportswear on MedBid Solutions." />
        <link rel="canonical" href="https://medbidsolutions.com/size-guide" />
        <meta property="og:title" content="Size & Spec Guide | MedBid Solutions" />
        <meta property="og:description" content="Find the right size with MedBid Solutions' spec and sizing charts." />
        <meta property="og:url" content="https://medbidsolutions.com/size-guide" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        <ContentHero label="Size & Spec Guide" title="Size & Spec Guide" intro="Reference charts for electronics, appliances, bags, and clothing — so you always pick the right size the first time." />
        <div className="container-page py-14 sm:py-20">
          <div className="mx-auto max-w-5xl space-y-10">
            {guides.map((guide) => (
              <section key={guide.name} aria-labelledby={`guide-${guide.name}`} className="card overflow-hidden">
                <div className="px-5 py-5 sm:px-6">
                  <h2 id={`guide-${guide.name}`} className="font-display text-xl font-extrabold tracking-tight text-ink">
                    {guide.name}
                  </h2>
                  <p className="mt-1 text-sm text-ink/60">{guide.description}</p>
                </div>
                <div className="overflow-x-auto border-t border-ink/10">
                  <table className="w-full min-w-[560px] text-left">
                    <thead>
                      <tr className="bg-mist">
                        {guide.headers.map((h) => (
                          <th key={h} scope="col" className="px-5 py-3 text-[13px] font-semibold text-ink/70">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-ink/10">
                      {guide.rows.map((row, ri) => (
                        <tr key={ri} className="transition-colors hover:bg-mist/60">
                          {row.map((cell, ci) => (
                            <td key={ci} className={`tabular px-5 py-3.5 text-sm ${ci === 0 ? 'font-semibold text-ink' : 'text-ink/70'}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {guide.tip && (
                  <div className="flex items-start gap-3 border-t border-ink/10 bg-signal/15 px-5 py-4 sm:px-6">
                    <span className="badge shrink-0 bg-signal text-ink">Tip</span>
                    <p className="text-sm leading-relaxed text-ink/75">{guide.tip}</p>
                  </div>
                )}
              </section>
            ))}
          </div>
        </div>
      </Layout>
    </>
  );
}