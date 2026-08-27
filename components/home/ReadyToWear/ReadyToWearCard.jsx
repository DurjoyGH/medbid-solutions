export default function ReadyToWearCard({ image, alt }) {
  return (
    <div className="w-full border-2 border-black grayscale">
      <img src={image} alt={alt} className="w-full h-auto block" />
    </div>
  );
}