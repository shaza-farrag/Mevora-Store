import { LoaderCircle } from "lucide-react";

export default function Spinner() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <LoaderCircle size={56} className="animate-spin text-indigo-600" />
    </div>
  );
}