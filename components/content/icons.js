// components/content/icons.js — the icons a page card can use, by the name stored.
import { CheckCircle, Clock, CreditCard, Heart, Lock, Mail, MapPin, Package, Phone, RefreshCcw, RotateCcw, ShieldCheck, Star, Truck, Users, XCircle } from 'lucide-react';

export const CONTENT_ICONS = {
  shield: ShieldCheck,
  truck: Truck,
  clock: Clock,
  pin: MapPin,
  package: Package,
  star: Star,
  users: Users,
  refresh: RefreshCcw,
  check: CheckCircle,
  cross: XCircle,
  phone: Phone,
  mail: Mail,
  lock: Lock,
  heart: Heart,
  card: CreditCard,
  return: RotateCcw,
};

/** Swaps each item's stored icon name for the icon itself. */
export const withIcons = (items) => items.map((item) => ({ ...item, icon: CONTENT_ICONS[item.icon] }));
