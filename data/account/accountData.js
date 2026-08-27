export const mockUser = {
  id: 'u01',
  name: 'Tahmid Rahman',
  email: 'tahmid.rahman@email.com',
  phone: '01712345678',
  avatar: null, // No avatar — use initials
  initials: 'TR',
  memberSince: 'January 2024',
  lastLogin: 'June 28, 2026 at 08:32 AM',
  status: 'Active',
  addresses: [
    {
      id: 'addr-01',
      label: 'Home',
      isDefault: true,
      fullName: 'Tahmid Rahman',
      phone: '01712345678',
      address: 'House 12, Road 5, Dhanmondi',
      city: 'Dhaka',
      zone: 'Inside Dhaka',
    },
    {
      id: 'addr-02',
      label: 'Office',
      isDefault: false,
      fullName: 'Tahmid Rahman',
      phone: '01812345678',
      address: 'Plot 22, Gulshan Avenue, Gulshan 2',
      city: 'Dhaka',
      zone: 'Inside Dhaka',
    },
  ],
};

export const mockOrders = [
  {
    id: 'ORD-2026-0041',
    date: 'June 20, 2026',
    status: 'Delivered',
    statusColor: 'green',
    total: 6800,
    items: [
      {
        id: 'oi-01',
        name: 'Linen Resort Shirt',
        slug: 'linen-resort-shirt',
        image: '/linen-edit-1.JPG',
        color: 'Natural',
        size: 'Large',
        quantity: 1,
        price: 4800,
        salePrice: null,
      },
      {
        id: 'oi-02',
        name: 'Classic Cotton Chinos',
        slug: 'classic-cotton-chinos',
        image: '/neutral-ground-1.JPG',
        color: 'Brown',
        size: 'Medium',
        quantity: 1,
        price: 3800,
        salePrice: 3200,
      },
    ],
  },
  {
    id: 'ORD-2026-0029',
    date: 'May 14, 2026',
    status: 'Processing',
    statusColor: 'amber',
    total: 4400,
    items: [
      {
        id: 'oi-03',
        name: 'French Terry Joggers',
        slug: 'french-terry-joggers',
        image: '/tailored-ease-1.JPG',
        color: 'Grey',
        size: 'Medium',
        quantity: 2,
        price: 3200,
        salePrice: null,
      },
    ],
  },
  {
    id: 'ORD-2026-0017',
    date: 'April 3, 2026',
    status: 'Cancelled',
    statusColor: 'red',
    total: 2200,
    items: [
      {
        id: 'oi-04',
        name: 'Essential Half Sleeve Tee',
        slug: 'essential-half-sleeve-tee',
        image: '/texture-and-form-1.JPG',
        color: 'Natural',
        size: 'Small',
        quantity: 1,
        price: 2200,
        salePrice: 1800,
      },
    ],
  },
];

export const STATUS_STYLES = {
  green: 'bg-green-100 text-green-800',
  amber: 'bg-amber-100 text-amber-800',
  red: 'bg-red-100 text-red-800',
};
