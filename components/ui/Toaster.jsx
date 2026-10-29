import { Toaster as SonnerToaster } from 'sonner';

export default function Toaster() {
  return (
    <SonnerToaster
      duration={3000}
      position="top-center"
      toastOptions={{
        duration: 3000,
        style: {
          background: '#272930',
          color: '#FFFFFF',
          borderColor: '#FFD400',
          borderRadius: 0,
        },
        classNames: {
          toast: 'group shadow-xl font-sans rounded-none px-5 py-4 items-center border-l-4',
          title: 'font-bold tracking-widest uppercase text-[11px] m-0',
          description: 'text-[12px] opacity-80 mt-1',
          actionButton: 'bg-[#FFD400] text-black text-xs px-3 py-1 font-bold',
          cancelButton: 'bg-transparent text-white text-xs',
          icon: 'group-data-[type=error]:text-[#FFD400] group-data-[type=success]:text-[#FFD400] group-data-[type=warning]:text-[#FFD400] group-data-[type=info]:text-[#FFD400]',
        },
      }}
    />
  );
}