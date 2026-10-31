import Link from 'next/link';
import Image from 'next/image';

export default function Logo({ light = false, className = '', imgClassName = '', priority = false }) {
  return (
    <Link
      href="/"
      aria-label="MedBid Solutions home"
      className={`inline-flex items-center ${className}`}
    >
      <Image
        src="/medbidsolutions.png"
        alt="MedBid Solutions"
        width={200}
        height={50}
        priority={priority}
        className={`h-8 sm:h-9 md:h-10 lg:h-[42px] w-auto object-contain transition-all duration-200 ${imgClassName}`}
      />
    </Link>
  );
}