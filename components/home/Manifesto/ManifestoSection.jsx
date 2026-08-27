// components/home/Manifesto/ManifestoSection.jsx
import SectionTitle from '../shared/SectionTitle';
import SecondaryButton from '../shared/SecondaryButton';

export default function ManifestoSection() {
  return (
    <section className="bg-white px-6 py-20 text-center lg:py-24 border-b-2 border-black">
      <div className="mx-auto max-w-2xl">
        <SectionTitle eyebrow="NovaMart" align="center" />

        <p className="mt-6 font-['Archivo'] font-extrabold uppercase text-2xl leading-snug text-black md:text-3xl">
          One Marketplace. Everything You Need.
        </p>
        <p className="mt-4 text-sm leading-relaxed text-black/70 max-w-lg mx-auto">
          From everyday essentials to the things you didn&apos;t know you needed — every order is verified,
          securely paid for, and delivered with the same care, no matter what&apos;s in the box.
        </p>

        <div className="mt-8">
          <SecondaryButton href="#read-into">Read our story</SecondaryButton>
        </div>
      </div>
    </section>
  );
}