import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';

export default function ProductAccordionItem({ title, children, defaultOpen = false }) {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-[#272930]/15">
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="flex w-full items-center justify-between py-5 text-left"
      >
        <span className="font-['Archivo'] font-bold text-base text-black">{title}</span>
        <ChevronDown
          size={16}
          strokeWidth={1.75}
          className={`accordion-icon text-black transition-transform ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: 'easeInOut' }}
            className="accordion-panel overflow-hidden"
          >
            <div className="pb-5 text-sm leading-relaxed text-black/70">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}