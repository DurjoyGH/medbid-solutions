// data/content/defaults.js — the first text of the public information pages.
// "npm run seed-content" copies it into the database, where it is then edited in
// Admin > Policies & FAQs. Pages show this only while a page has no record yet.
// Words in {braces} are filled in from admin Settings.

// Shown as "Last Updated" until the page is first edited.
export const DEFAULT_CONTENT_DATE = '2026-08-01';

export const DEFAULT_CONTENT = {
  "about": {
    "hero": {
      "title": "About Us",
      "intro": "MedBid Solutions was built to bring everyday essentials — electronics, home goods, beauty, sports, and more — into one place, backed by secure payments and dependable delivery across Bangladesh."
    },
    "stats": [
      {
        "icon": "shield",
        "value": "100%",
        "label": "Secure Payments"
      },
      {
        "icon": "truck",
        "value": "64 Districts",
        "label": "Nationwide Delivery"
      },
      {
        "icon": "star",
        "value": "4.8 / 5",
        "label": "Avg. Customer Rating"
      },
      {
        "icon": "users",
        "value": "50,000+",
        "label": "Happy Customers"
      }
    ],
    "story": {
      "heading": "Shopping Should Be Simple.",
      "paragraphs": [
        "Too many shoppers in Bangladesh deal with unreliable sellers, hidden fees, and deliveries that never show up. We started MedBid Solutions to fix that — to build a marketplace where every transaction is straightforward, every product is real, and every customer is treated fairly.",
        "Our catalog is growing every week. If there's a category or brand you'd like to see, our support team is always happy to hear about it."
      ],
      "buttonLabel": "Browse the Catalog",
      "image": "https://picsum.photos/seed/medbid-about/900/700",
      "imageAlt": "MedBid Solutions warehouse"
    },
    "values": {
      "heading": "Our Values",
      "items": [
        {
          "title": "Trust First",
          "body": "Every product on MedBid Solutions is verified before it goes live. Only customers with a confirmed delivered order can leave a review — so the ratings you see reflect real purchases."
        },
        {
          "title": "Transparent Pricing",
          "body": "No hidden fees. The price you see at checkout is the price you pay — shipping cost is always shown before you confirm, never after."
        },
        {
          "title": "Reliable Delivery",
          "body": "We work with trusted courier partners and our own fleet in select areas to make sure your order arrives on time, every time."
        },
        {
          "title": "Real Support",
          "body": "Our customer support team is staffed by real people. Every inquiry — from a missing parcel to a return request — gets a direct, human response."
        }
      ]
    }
  },
  "faqs": {
    "hero": {
      "title": "Frequently Asked Questions",
      "intro": "Answers to the questions we hear most. If you can't find what you're looking for, our support team is one message away."
    },
    "groups": [
      {
        "name": "Orders & Checkout",
        "items": [
          {
            "question": "How do I place an order on MedBid Solutions?",
            "answer": "Browse the catalog, add items to your bag, then proceed to checkout. You can check out as a guest or sign in to save your address and track orders from your account dashboard.",
            "isActive": true
          },
          {
            "question": "Can I modify or cancel my order after placing it?",
            "answer": "You can cancel an order within 12 hours of placing it, as long as it has not been dispatched. To cancel, go to Account → Orders and click \"Cancel Order\". After 12 hours, cancellations are no longer possible — please initiate a return instead once the order is delivered.",
            "isActive": true
          },
          {
            "question": "Do I need an account to shop?",
            "answer": "No. You can check out as a guest using just your name, phone number, and delivery address. Creating an account lets you track orders, save addresses, and manage returns more easily.",
            "isActive": true
          }
        ]
      },
      {
        "name": "Payments",
        "items": [
          {
            "question": "What payment methods does MedBid Solutions accept?",
            "answer": "We accept Cash on Delivery (COD), bKash, Nagad, Rocket, credit/debit card via SSLCommerz, and bank transfer. The available methods are shown at checkout based on your location.",
            "isActive": true
          },
          {
            "question": "Is it safe to pay online on MedBid Solutions?",
            "answer": "Yes. All online transactions are processed over an encrypted HTTPS connection. Payment details are never stored in plain text on our servers. Card and wallet payments go through SSLCommerz, a PCI-DSS compliant gateway.",
            "isActive": true
          },
          {
            "question": "Will I get an invoice for my order?",
            "answer": "Yes. A digital invoice is available in Account → Orders once your order is confirmed. You can download or print it at any time.",
            "isActive": true
          }
        ]
      },
      {
        "name": "Shipping & Delivery",
        "items": [
          {
            "question": "How long does delivery take?",
            "answer": "{delivery_times} The charge and time for your address are shown at checkout before you confirm.",
            "isActive": true
          },
          {
            "question": "Can I track my order without an account?",
            "answer": "Yes. Visit the Track Your Order page, enter your order number and the phone number used at checkout — no login required. This works for both guest and registered orders.",
            "isActive": true
          },
          {
            "question": "Do you deliver to all districts in Bangladesh?",
            "answer": "Yes. We deliver to all 64 districts via our courier partner network. In select areas within Dhaka, our own-fleet delivery is available for faster turnaround.",
            "isActive": true
          }
        ]
      },
      {
        "name": "Returns & Refunds",
        "items": [
          {
            "question": "What is the return policy?",
            "answer": "You have 7 days from the delivery date to request a return, provided the item is unused and in its original packaging. Go to Account → Orders, select the delivered order, and click \"Request Return\".",
            "isActive": true
          },
          {
            "question": "How long do refunds take?",
            "answer": "Once your return is approved, digital payment refunds (bKash, Nagad, card) are processed within 5–7 business days back to your original method. Cash on Delivery refunds are issued via bank transfer or mobile wallet and may take up to 10 business days.",
            "isActive": true
          }
        ]
      }
    ],
    "cta": {
      "title": "Still have questions?",
      "body": "Our support team responds to every inquiry — no bots, no scripts.",
      "label": "Contact Us"
    }
  },
  "terms-of-service": {
    "hero": {
      "title": "Terms of Service",
      "intro": "Please read these Terms of Service carefully before using MedBid Solutions. These terms form a legally binding agreement between you and MedBid Solutions regarding your use of our platform and services."
    },
    "sections": [
      {
        "title": "1. Acceptance of Terms",
        "items": [
          {
            "heading": "",
            "text": "By accessing or using the MedBid Solutions platform (website, mobile browser, or any associated service), you agree to be bound by these Terms of Service and our Privacy Policy. If you do not agree to these terms, please do not use the platform."
          }
        ]
      },
      {
        "title": "2. Eligibility",
        "items": [
          {
            "heading": "Age requirement",
            "text": "You must be at least 18 years old, or have parental/guardian consent, to create an account or place an order on MedBid Solutions."
          },
          {
            "heading": "Account responsibility",
            "text": "You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. Notify us immediately if you suspect unauthorised access."
          }
        ]
      },
      {
        "title": "3. Products and Pricing",
        "items": [
          {
            "heading": "Accuracy",
            "text": "We strive to ensure that all product descriptions, images, and prices are accurate. However, errors may occur. In the event of a pricing error, we reserve the right to cancel the affected order and issue a full refund."
          },
          {
            "heading": "Availability",
            "text": "Product availability is subject to change without notice. If an item becomes unavailable after your order is placed, we will notify you and issue a full refund for that item."
          },
          {
            "heading": "Prices",
            "text": "All prices are displayed in Bangladeshi Taka (BDT) and are inclusive of applicable taxes unless stated otherwise. Shipping costs are shown separately at checkout."
          }
        ]
      },
      {
        "title": "4. Orders and Payments",
        "items": [
          {
            "heading": "Order confirmation",
            "text": "An order is not confirmed until you receive an order confirmation message. We reserve the right to refuse or cancel any order at our discretion, including in cases of suspected fraud."
          },
          {
            "heading": "Payment",
            "text": "By providing payment information, you represent that you are authorised to use the payment method. All digital transactions are processed through our payment gateway and are subject to its terms."
          },
          {
            "heading": "Cancellation",
            "text": "You may cancel an order within 12 hours of placement, provided it has not yet been dispatched. After dispatch, cancellations are not possible — please refer to our Returns Policy."
          }
        ]
      },
      {
        "title": "5. Delivery",
        "items": [
          {
            "heading": "",
            "text": "Delivery timelines are estimates only and are not guaranteed. MedBid Solutions is not liable for delays caused by circumstances outside our control, including courier failures, natural disasters, or public holidays. Refer to our Shipping & Delivery Policy for full details."
          }
        ]
      },
      {
        "title": "6. Returns and Refunds",
        "items": [
          {
            "heading": "",
            "text": "Returns and refunds are governed by our Returns & Refunds Policy, which is incorporated into these Terms by reference. By placing an order, you agree to the terms of that policy."
          }
        ]
      },
      {
        "title": "7. Prohibited Conduct",
        "items": [
          {
            "heading": "",
            "text": "You agree not to: use the platform for any unlawful purpose; submit false or misleading information; attempt to gain unauthorised access to any part of the platform; scrape, crawl, or data-mine the platform without prior written consent; or interfere with the security or integrity of the platform."
          }
        ]
      },
      {
        "title": "8. Intellectual Property",
        "items": [
          {
            "heading": "",
            "text": "All content on the MedBid Solutions platform — including logos, text, images, and software — is the property of MedBid Solutions or its licensors and is protected by applicable intellectual property laws. You may not reproduce, distribute, or create derivative works without our express written permission."
          }
        ]
      },
      {
        "title": "9. Limitation of Liability",
        "items": [
          {
            "heading": "",
            "text": "To the fullest extent permitted by law, MedBid Solutions shall not be liable for any indirect, incidental, special, consequential, or punitive damages arising from your use of the platform or any products purchased through it. Our total liability for any claim arising from a specific order shall not exceed the value of that order."
          }
        ]
      },
      {
        "title": "10. Changes to These Terms",
        "items": [
          {
            "heading": "",
            "text": "We may update these Terms of Service at any time. The updated version will be posted on this page with a revised \"Last Updated\" date. Continued use of the platform after any changes constitutes your acceptance of the new terms."
          }
        ]
      },
      {
        "title": "11. Governing Law",
        "items": [
          {
            "heading": "",
            "text": "These Terms are governed by and construed in accordance with the laws of the People's Republic of Bangladesh. Any disputes arising under these Terms shall be subject to the exclusive jurisdiction of the courts of Dhaka, Bangladesh."
          }
        ]
      }
    ]
  },
  "privacy-policy": {
    "hero": {
      "title": "Privacy Policy",
      "intro": "This Privacy Policy explains what personal information MedBid Solutions collects when you use our platform, how we use it, and the choices you have. By using MedBid Solutions, you agree to the collection and use of information in accordance with this policy."
    },
    "sections": [
      {
        "title": "1. Information We Collect",
        "items": [
          {
            "heading": "Account information",
            "text": "When you register, we collect your name, email address, phone number, and a hashed password. We never store your password in plain text."
          },
          {
            "heading": "Order information",
            "text": "When you place an order, we collect your delivery address, payment method selection, and order details. For digital payments, the transaction is processed by our payment gateway (SSLCommerz) — we do not store card numbers or mobile wallet PINs."
          },
          {
            "heading": "Usage data",
            "text": "We collect standard server-side logs (IP address, browser type, pages visited, timestamps) to maintain security and improve our platform. We do not sell this data to third parties."
          }
        ]
      },
      {
        "title": "2. How We Use Your Information",
        "items": [
          {
            "heading": "Order processing",
            "text": "We use your name, phone number, and delivery address solely to process and deliver your order, and to contact you about that order if needed."
          },
          {
            "heading": "Account management",
            "text": "Your email address is used to send order confirmations, status updates, and (if you opt in) promotional communications. You can unsubscribe from marketing emails at any time."
          },
          {
            "heading": "Security",
            "text": "We use login activity logs to detect suspicious account behaviour and protect you from unauthorised access."
          }
        ]
      },
      {
        "title": "3. How We Share Your Information",
        "items": [
          {
            "heading": "Delivery partners",
            "text": "We share your name, phone number, and delivery address with the courier partner assigned to deliver your order. They are not permitted to use this data for any other purpose."
          },
          {
            "heading": "Payment processors",
            "text": "For digital payments, order amount and transaction reference are shared with our payment gateway. We do not share your full payment credentials."
          },
          {
            "heading": "No data sales",
            "text": "We do not sell, rent, or lease your personal information to any third party for marketing or advertising purposes."
          }
        ]
      },
      {
        "title": "4. Data Retention",
        "items": [
          {
            "heading": "Active accounts",
            "text": "We retain your account and order data for as long as your account is active, and for 5 years thereafter for legal and accounting purposes."
          },
          {
            "heading": "Account deletion",
            "text": "You may request account deletion by contacting our support team. Upon deletion, your personal data is removed from our active databases within 30 days, except where retention is required by law."
          }
        ]
      },
      {
        "title": "5. Cookies",
        "items": [
          {
            "heading": "What we use cookies for",
            "text": "We use session cookies to keep you logged in, and local storage to preserve your guest cart between visits. We do not use third-party tracking cookies for advertising."
          },
          {
            "heading": "Managing cookies",
            "text": "You can clear cookies and local storage data from your browser settings at any time. Clearing session cookies will log you out of your account."
          }
        ]
      },
      {
        "title": "6. Your Rights",
        "items": [
          {
            "heading": "Access and correction",
            "text": "You can view and update your name, email, phone number, and delivery addresses at any time from your account settings."
          },
          {
            "heading": "Data portability and deletion",
            "text": "You may contact our support team to request a copy of your data or to request deletion of your account and associated personal information."
          }
        ]
      },
      {
        "title": "7. Changes to This Policy",
        "items": [
          {
            "heading": "Notification",
            "text": "If we make material changes to this Privacy Policy, we will update the \"Last Updated\" date at the top of the page and, where appropriate, notify you by email or via a notice in your account."
          }
        ]
      }
    ]
  },
  "shipping": {
    "hero": {
      "title": "Shipping & Delivery",
      "intro": "Nationwide delivery, clear costs and real-time tracking for every order."
    },
    "highlights": [
      {
        "icon": "truck",
        "title": "Nationwide Coverage",
        "body": "We deliver to all 64 districts of Bangladesh via trusted courier partners."
      },
      {
        "icon": "clock",
        "title": "Dhaka City: {dhaka_city_days} Days",
        "body": "Orders inside Dhaka city are typically delivered within {dhaka_city_days} business days."
      },
      {
        "icon": "pin",
        "title": "Elsewhere: {other_days} Days",
        "body": "Dhaka division takes {dhaka_division_days} business days, other divisions {other_days}."
      },
      {
        "icon": "package",
        "title": "Own Fleet Available",
        "body": "In select Dhaka areas, our own delivery fleet offers faster turnaround."
      }
    ],
    "sections": [
      {
        "title": "Shipping Methods",
        "items": [
          {
            "heading": "Courier Partner Delivery",
            "text": "For most locations, your order is handed to a trusted courier partner. The courier name and tracking reference are shown in your order details once the order is dispatched."
          },
          {
            "heading": "Own-Fleet Delivery",
            "text": "In select areas within Dhaka metropolitan zone, our own delivery team can deliver your order faster than a courier. When available, this option is shown at checkout alongside the courier option."
          }
        ]
      },
      {
        "title": "Shipping Costs",
        "items": [
          {
            "heading": "Delivery charges",
            "text": "{delivery_charges} The cost is shown at checkout before you confirm your order."
          },
          {
            "heading": "Free shipping",
            "text": "{free_shipping_note}"
          }
        ]
      },
      {
        "title": "Order Processing",
        "items": [
          {
            "heading": "When does processing start?",
            "text": "Orders are processed on business days (Saturday–Thursday, 9 AM–6 PM Bangladesh Standard Time). Orders placed after 3 PM may be processed the following business day."
          },
          {
            "heading": "Public holidays",
            "text": "Processing and delivery may be delayed around public holidays. Any expected delays will be communicated at checkout or via your order confirmation."
          }
        ]
      },
      {
        "title": "Tracking Your Order",
        "items": [
          {
            "heading": "Account holders",
            "text": "Log in to your account and visit Orders to see real-time status updates, courier name, and tracking reference for every order."
          },
          {
            "heading": "Guest orders",
            "text": "Visit the Track Your Order page and enter your order number along with the phone number used at checkout. No account or login is required."
          }
        ]
      },
      {
        "title": "Damaged or Missing Orders",
        "items": [
          {
            "heading": "Item arrived damaged",
            "text": "If your item arrived damaged or incorrect, contact our support team within 48 hours of delivery. Keep the original packaging — it is required for the return or replacement process."
          },
          {
            "heading": "Order not arrived",
            "text": "If your order has not arrived by the estimated delivery date, first check your tracking details. If the courier shows delivery but you have not received the parcel, contact us immediately."
          }
        ]
      }
    ],
    "cta": {
      "title": "Need to track an order right now?",
      "label": "Track Your Order"
    }
  },
  "returns": {
    "hero": {
      "title": "Returns & Refunds",
      "intro": "7-day returns, simple online requests and clear refund timelines."
    },
    "highlights": [
      {
        "icon": "clock",
        "title": "7-Day Window",
        "body": "You have 7 days from your delivery date to request a return."
      },
      {
        "icon": "refresh",
        "title": "Easy Online Request",
        "body": "Start a return from Account → Orders — no email or phone call needed."
      },
      {
        "icon": "check",
        "title": "Digital Refunds",
        "body": "Refunds for online payments are returned to your original method in 5–7 days."
      },
      {
        "icon": "cross",
        "title": "COD Refunds",
        "body": "Cash on Delivery orders are refunded via mobile wallet or bank transfer."
      }
    ],
    "eligible": {
      "title": "Eligible for Return",
      "items": [
        "Item is unused and in original condition",
        "Original packaging, tags, and accessories are included",
        "Return is requested within 7 days of the delivery date",
        "Item is not excluded from the returns policy (see below)"
      ]
    },
    "notEligible": {
      "title": "Not Eligible",
      "items": [
        "Items marked as \"Final Sale\" or \"Non-Returnable\" on the product page",
        "Perishable goods, personal hygiene products, or opened beauty items",
        "Items damaged due to misuse, improper installation, or normal wear",
        "Software, digital downloads, or items with a broken seal"
      ]
    },
    "steps": {
      "title": "How to Request a Return",
      "items": [
        {
          "heading": "Go to Order History",
          "body": "Log in to your account and navigate to Account → Orders. Find the relevant delivered order."
        },
        {
          "heading": "Click \"Request Return\"",
          "body": "Select the item(s) you want to return and choose the reason for the return from the list provided."
        },
        {
          "heading": "Pack the Item",
          "body": "Pack the item securely in its original packaging. Our team will contact you with pickup or drop-off instructions within 1–2 business days."
        },
        {
          "heading": "Await Review",
          "body": "Once we receive the item, our team reviews the return within 2–3 business days and either approves or notifies you of any issues."
        }
      ]
    },
    "refunds": {
      "title": "Refund Timelines",
      "rows": [
        {
          "method": "bKash / Nagad / Rocket",
          "timeline": "5–7 business days to original wallet"
        },
        {
          "method": "Credit / Debit Card (SSLCommerz)",
          "timeline": "7–10 business days to card issuer"
        },
        {
          "method": "Cash on Delivery",
          "timeline": "5–10 business days via mobile wallet or bank transfer"
        }
      ]
    },
    "cta": {
      "title": "Ready to start a return?",
      "label": "Go to My Orders"
    }
  }
};
