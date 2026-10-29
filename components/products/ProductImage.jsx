import Image from 'next/image';

export default function ProductImage({ images = [], alt }) {
  const [primary, secondary] = images;

  return (
    <div className="group relative aspect-[3/4] w-full overflow-hidden border border-[#272930]/20 bg-[#F5F5F5]">
      {primary && (
        <Image
          src={primary}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className={`object-contain transition duration-500 ${
            secondary ? 'group-hover:opacity-0' : 'group-hover:scale-105'
          }`}
        />
      )}
      {secondary && (
        <Image
          src={secondary}
          alt={alt}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className="object-contain opacity-0 transition duration-500 group-hover:opacity-100"
        />
      )}
    </div>
  );
}