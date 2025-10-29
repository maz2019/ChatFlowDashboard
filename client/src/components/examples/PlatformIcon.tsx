import PlatformIcon from "../PlatformIcon";

export default function PlatformIconExample() {
  return (
    <div className="flex gap-4 items-center p-4">
      <PlatformIcon platform="whatsapp" />
      <PlatformIcon platform="telegram" />
      <PlatformIcon platform="instagram" />
    </div>
  );
}
