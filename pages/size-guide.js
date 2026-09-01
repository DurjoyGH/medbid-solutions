// pages/size-guide.js
import Head from 'next/head';
import Layout from '@/components/layout/Layout';
import ReadIntoSection from '@/components/home/ReadInto/ReadIntoSection';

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
    description: 'Approximate capacity and dimensions for backpacks and bags listed on NovaMart.',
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
        <title>Size & Spec Guide | NovaMart</title>
        <meta name="description" content="Sizing and spec charts for electronics, appliances, bags, and sportswear on NovaMart." />
        <link rel="canonical" href="https://novamart.com/size-guide" />
        <meta property="og:title" content="Size & Spec Guide | NovaMart" />
        <meta property="og:description" content="Find the right size with NovaMart's spec and sizing charts." />
        <meta property="og:url" content="https://novamart.com/size-guide" />
        <meta property="og:type" content="website" />
      </Head>

      <Layout>
        {/* ── Page title ── */}
        <div className="bg-white px-6 pt-32 pb-10 lg:px-10 border-b-2 border-black">
          <div className="mx-auto max-w-3xl text-center">
            <span className="text-[11px] font-bold uppercase tracking-[0.3em] text-[#B58900]">Shopping Guidance</span>
            <h1 className="mt-3 font-['Archivo'] font-extrabold uppercase text-4xl text-black md:text-5xl">
              Size &amp; Spec Guide
            </h1>
          </div>
        </div>

        {/* ── Intro notice ── */}
        <div className="border-b-2 border-black bg-[#FFD400] px-6 py-5 lg:px-10">
          <p className="mx-auto max-w-3xl text-sm leading-relaxed text-black/75 text-center">
            Reference charts for electronics, appliances, bags, and clothing — so you always pick the right size the first time.
          </p>
        </div>

        {/* ── Guide tables ── */}
        <div className="bg-white px-6 py-16 lg:px-10">
          <div className="mx-auto max-w-5xl space-y-14">
            {guides.map((guide) => (
              <div key={guide.name} className="border border-black/30">
                <div className="border-b border-black/30 px-6 py-5">
                  <h2 className="font-['Archivo'] font-extrabold uppercase text-lg text-black">{guide.name}</h2>
                  <p className="mt-1 text-sm text-black/60">{guide.description}</p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-left">
                    <thead>
                      <tr className="border-b border-black/30 bg-[#FFD400]">
                        {guide.headers.map((h) => (
                          <th key={h} className="px-5 py-3.5 text-[10px] font-bold uppercase tracking-[0.2em] text-black">
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {guide.rows.map((row, ri) => (
                        <tr key={ri} className={`border-b border-black/10 transition hover:bg-black/[0.02] ${ri % 2 === 1 ? 'bg-black/[0.015]' : ''}`}>
                          {row.map((cell, ci) => (
                            <td key={ci} className={`px-5 py-4 font-mono text-sm ${ci === 0 ? 'font-bold text-black' : 'text-black/65'}`}>
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {guide.tip && (
                  <div className="border-t border-black/30 bg-[#FFFDE7] px-6 py-4 flex gap-3 items-start">
                    <span className="mt-0.5 flex-shrink-0 text-[11px] font-bold uppercase tracking-[0.2em] text-[#B58900]">Tip</span>
                    <p className="text-sm leading-relaxed text-black/65">{guide.tip}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        <ReadIntoSection />
      </Layout>
    </>
  );
}