// components/ui/Toaster.jsx
import { Toaster as SonnerToaster } from 'sonner';

export default function Toaster() {
  return (
    <SonnerToaster
      position="top-center"
      toastOptions={{
        duration: 3000,
        style: {
          background: '#272930',
          color: '#FFFFFF',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: '12px',
        },
        classNames: {
          toast: 'group shadow-pop font-sans px-4 py-3.5 items-center gap-3',
          title: 'font-semibold text-[13.5px] m-0 leading-snug',
          description: 'text-[12.5px] opacity-75 mt-0.5',
          actionButton: '!bg-signal !text-ink !text-xs !font-semibold !rounded-md',
          cancelButton: '!bg-transparent !text-white !text-xs',
          icon: 'group-data-[type=error]:text-[#FF8A80] group-data-[type=success]:text-signal group-data-[type=warning]:text-signal group-data-[type=info]:text-signal',
        },
      }}
    />
  );
}
