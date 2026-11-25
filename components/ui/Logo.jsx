// components/ui/Logo.jsx
import Link from 'next/link';
import Image from 'next/image';

export default function Logo({ className = '', imgClassName = '', priority = false, onClick }) {
  return (
    <Link href="/" aria-label="MedBid Solutions home" className={`inline-flex items-center rounded-md ${className}`} onClick={onClick}>
      <Image
        src="/medbidsolutions.png"
        alt="MedBid Solutions"
        width={200}
        height={50}
        priority={priority}
        className={`h-8 w-auto object-contain sm:h-9 ${imgClassName}`}
      />
    </Link>
  );
}
