'use client';
import { useRouter } from "next/navigation";

export default function MaintenanceTechnicianPage() {
    const router = useRouter();
    const handleBack = () => {
        router.back();
      };
    return(
        <div>
            <p>
                Maintenance Technician's Page
            </p>
            <div>
            <button
              onClick={() => handleBack()}
              className="mt-4 px-4 py-2 rounded-md bg-gray-200 text-gray-800 hover:bg-gray-300 transition"
            >← Go Back

                </button>
            </div>
        </div>
        
    )
}