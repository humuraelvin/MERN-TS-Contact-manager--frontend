import { Database, RotateCcw } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { useAuth } from "../lib/auth";
import { DEMO_MODE } from "../lib/config";
import { Button, Modal } from "./ui";

export function DemoNote() {
  const { resetDemo } = useAuth();
  const [confirm, setConfirm] = useState(false);
  if (!DEMO_MODE) return null;
  return (
    <div className="rounded-xl bg-brand-50 p-3 text-xs text-brand-900 dark:bg-brand-500/10 dark:text-brand-100">
      <p className="flex items-center gap-1.5 font-semibold">
        <Database className="h-3.5 w-3.5" /> Demo mode
      </p>
      <p className="mt-1 leading-relaxed text-brand-800/80 dark:text-brand-100/70">Data is stored in your browser only. Nothing leaves this device.</p>
      <button type="button" onClick={() => setConfirm(true)} className="focus-ring mt-2 inline-flex items-center gap-1 rounded font-semibold text-brand-700 hover:underline dark:text-brand-200">
        <RotateCcw className="h-3 w-3" /> Reset demo data
      </button>
      <Modal open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?" description="This restores the sample contacts and signs you out.">
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirm(false)}>
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={() => {
              resetDemo();
              toast.success("Demo data reset");
            }}
          >
            Reset
          </Button>
        </div>
      </Modal>
    </div>
  );
}
