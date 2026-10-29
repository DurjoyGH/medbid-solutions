export default function ReadyToWearCard({ image, alt }) {
  return (
    <div className="w-full border border-[#272930]/20 grayscale">
      <img src={image} alt={alt} className="w-full h-auto block" />
    </div>
  );
}