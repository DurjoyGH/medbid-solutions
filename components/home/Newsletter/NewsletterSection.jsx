import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { FaInstagram, FaFacebookF, FaPinterestP, FaTiktok } from 'react-icons/fa';
import Input from '@/components/ui/Input';
import IconButton from '@/components/ui/IconButton';
import PrimaryButton from '../shared/PrimaryButton';

const socialLinks = [
  { icon: FaInstagram, label: 'Instagram', href: 'https://www.instagram.com/' },
  { icon: FaFacebookF, label: 'Facebook', href: 'https://www.facebook.com/' },
  { icon: FaPinterestP, label: 'Pinterest', href: 'https://www.pinterest.com/' },
  { icon: FaTiktok, label: 'TikTok', href: 'https://www.tiktok.com/' },
];

export default function NewsletterSection() {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm();

  const onSubmit = async () => {
    await new Promise((resolve) => setTimeout(resolve, 600));
    toast.success('You are subscribed to NovaMart restock alerts.');
    reset();
  };

  const onError = (errors) => {
    if (errors.email) {
      toast.error(errors.email.message);
    }
  };

  return (
    <section className="bg-[#F5F5F5] px-6 py-12 lg:px-10 border-t-2 border-black">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-8 lg:flex-row">
        <div className="text-center lg:text-left">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-[#B58900]">Restock Alerts</p>
          <p className="mt-2 font-['Archivo'] font-bold text-lg text-black">
            Get notified when new stock lands
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit, onError)} className="flex w-full max-w-md flex-col items-stretch gap-3 sm:flex-row">
          <Input
            type="email"
            placeholder="Enter your email address"
            {...register('email', { required: 'Email is required' })}
          />
          <PrimaryButton type="submit" disabled={isSubmitting}>
            Subscribe
          </PrimaryButton>
        </form>

        <div className="flex items-center gap-4 text-black">
          {socialLinks.map((social) => (
            <IconButton
              key={social.label}
              icon={social.icon}
              label={social.label}
              href={social.href}
              variant="outline"
              size={14}
              target="_blank"
              rel="noopener noreferrer"
            />
          ))}
        </div>
      </div>
    </section>
  );
}