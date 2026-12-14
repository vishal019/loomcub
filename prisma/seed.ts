import { PrismaClient, Gender, DiscountType, PaymentMethod, PaymentStatus, OrderStatus, BannerPlacement } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding LOOMCUB database...");

  // Clear existing data in safe order
  await prisma.returnRequest.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.wishlistItem.deleteMany();
  await prisma.productCollection.deleteMany();
  await prisma.productImage.deleteMany();
  await prisma.productVariant.deleteMany();
  await prisma.product.deleteMany();
  await prisma.collection.deleteMany();
  await prisma.category.deleteMany();
  await prisma.address.deleteMany();
  await prisma.coupon.deleteMany();
  await prisma.banner.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.user.deleteMany();

  // 1. Users
  const adminPassword = await bcrypt.hash("LoomcubAdmin@2026", 10);
  const customerPassword = await bcrypt.hash("Customer@2026", 10);

  const admin = await prisma.user.create({
    data: {
      name: "Meera Kapoor (Atelier Admin)",
      email: "admin@loomcub.com",
      phone: "+91 98201 44510",
      passwordHash: adminPassword,
      role: "ADMIN",
    },
  });

  const customer1 = await prisma.user.create({
    data: {
      name: "Ananya Sharma",
      email: "ananya@example.com",
      phone: "+91 98112 77890",
      passwordHash: customerPassword,
      role: "CUSTOMER",
      addresses: {
        create: [
          {
            fullName: "Ananya Sharma",
            phone: "9811277890",
            line1: "42, Pali Hill Residences, Bandra West",
            line2: "Near Zig Zag Road",
            city: "Mumbai",
            state: "Maharashtra",
            pincode: "400050",
            isDefault: true,
          },
          {
            fullName: "Ananya Sharma",
            phone: "9811277890",
            line1: "14, Indiranagar 100ft Road",
            city: "Bengaluru",
            state: "Karnataka",
            pincode: "560038",
            isDefault: false,
          },
        ],
      },
    },
  });

  const customer2 = await prisma.user.create({
    data: {
      name: "Rohan Malhotra",
      email: "rohan@example.com",
      phone: "+91 99103 22450",
      passwordHash: customerPassword,
      role: "CUSTOMER",
    },
  });

  // 2. Categories
  const categories = await Promise.all([
    prisma.category.create({
      data: {
        name: "Shirts & Tops",
        slug: "shirts-tops",
        description: "Breathable linen shirts, mandarin tops, and organic ribbed tees.",
        image: "/images/collection-boys.jpg",
      },
    }),
    prisma.category.create({
      data: {
        name: "Dresses",
        slug: "dresses",
        description: "Heirloom cotton & hand-smocked dresses crafted for joyful movement.",
        image: "/images/collection-girls.jpg",
      },
    }),
    prisma.category.create({
      data: {
        name: "Co-ord Sets",
        slug: "coord-sets",
        description: "Effortlessly paired two-piece sets in natural earth palettes.",
        image: "/images/collection-sets.jpg",
      },
    }),
    prisma.category.create({
      data: {
        name: "Bottoms",
        slug: "bottoms",
        description: "Relaxed chinos, soft ribbed leggings, and linen drawstring trousers.",
        image: "/images/products/sand-chino-trousers.jpg",
      },
    }),
    prisma.category.create({
      data: {
        name: "Knitwear & Layers",
        slug: "knitwear",
        description: "Waffle-knit pullovers and combed organic cotton cardigans.",
        image: "/images/collection-unisex.jpg",
      },
    }),
    prisma.category.create({
      data: {
        name: "Everyday Essentials",
        slug: "essentials",
        description: "GOTS-certified organic ribbed staples for sensitive young skin.",
        image: "/images/collection-essentials.jpg",
      },
    }),
  ]);

  const catMap = Object.fromEntries(categories.map((c) => [c.slug, c.id]));

  // 3. Collections
  const collections = await Promise.all([
    prisma.collection.create({
      data: {
        name: "Boys Collection",
        slug: "boys-collection",
        subtitle: "Sunlit Linen & Tailored Play",
        description: "Relaxed silhouettes in European flax linen and breathable cotton twill.",
        image: "/images/collection-boys.jpg",
        sortOrder: 1,
      },
    }),
    prisma.collection.create({
      data: {
        name: "Girls Collection",
        slug: "girls-collection",
        subtitle: "Poetic Smocking & Soft Drape",
        description: "Delicate embroidery, airy muslin, and timeless dusty pastel tones.",
        image: "/images/collection-girls.jpg",
        sortOrder: 2,
      },
    }),
    prisma.collection.create({
      data: {
        name: "Unisex Collection",
        slug: "unisex-collection",
        subtitle: "Gender-Free Earthy Minimalism",
        description: "Shared wardrobe pieces made to be handed down and loved twice.",
        image: "/images/collection-unisex.jpg",
        sortOrder: 3,
      },
    }),
    prisma.collection.create({
      data: {
        name: "Everyday Essentials",
        slug: "everyday-essentials",
        subtitle: "Ultra-Soft Ribbed Basics",
        description: "Zero-itch organic cotton essentials for morning to bedtime.",
        image: "/images/collection-essentials.jpg",
        sortOrder: 4,
      },
    }),
    prisma.collection.create({
      data: {
        name: "Premium Sets",
        slug: "premium-sets",
        subtitle: "Two-Piece Editorial Outfits",
        description: "Coordinated shirt-and-short sets tailored for holidays and family celebrations.",
        image: "/images/collection-sets.jpg",
        sortOrder: 5,
      },
    }),
    prisma.collection.create({
      data: {
        name: "New Arrivals",
        slug: "new-arrivals",
        subtitle: "Autumn-Sun Atelier Drop",
        description: "Our newest small-batch capsule designed for gentle exploration.",
        image: "/images/products/sage-linen-shirt.jpg",
        sortOrder: 6,
      },
    }),
  ]);

  const colMap = Object.fromEntries(collections.map((c) => [c.slug, c.id]));

  // 4. Products (12 richly detailed items)
  const productSpecs = [
    {
      name: "Oatmeal Mandarin Linen Shirt",
      slug: "oatmeal-mandarin-linen-shirt",
      shortDescription: "100% pure European flax linen with coconut-shell buttons.",
      description:
        "Thoughtfully tailored for effortless movement, our Oatmeal Mandarin Linen Shirt pairs airy flax linen with smooth coconut-shell buttons and rolled cuff tabs. Pre-washed with natural enzymes for cloud-soft comfort from the very first wear.",
      materialCare: "100% GOTS Organic Linen-Cotton Blend · Machine wash cold gentle · Line dry in shade · Warm iron inside out.",
      price: 1899,
      compareAtPrice: 2399,
      gender: Gender.BOYS,
      ageGroups: ["2-4 Years", "4-6 Years", "6-8 Years", "8-10 Years"],
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      categorySlug: "shirts-tops",
      collectionSlugs: ["boys-collection", "new-arrivals"],
      images: [
        { url: "/images/collection-boys.jpg", alt: "Boy wearing Oatmeal Mandarin Linen Shirt" },
        { url: "/images/products/oat-mandarin-shirt-detail.jpg", alt: "Oatmeal Linen Shirt texture detail" },
      ],
      colors: [
        { name: "Oatmeal", hex: "#DFD5C6" },
        { name: "Sage", hex: "#8B9A86" },
      ],
      sizes: ["2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-8Y", "8-10Y"],
    },
    {
      name: "Rosewood Embroidered Flutter Dress",
      slug: "rosewood-embroidered-flutter-dress",
      shortDescription: "Hand-inspired botanical embroidery on breathable organic cotton.",
      description:
        "A modern heirloom piece featuring subtle tone-on-tone floral embroidery along the yoke and hem. Finished with airy flutter sleeves, a soft cotton voile lining, and back pearl-button closure for fuss-free dressing.",
      materialCare: "100% Combed Organic Cotton · Soft Voile Lining · Delicate cold wash · Do not tumble dry.",
      price: 2499,
      compareAtPrice: 2999,
      gender: Gender.GIRLS,
      ageGroups: ["2-4 Years", "4-6 Years", "6-8 Years", "8-10 Years"],
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      categorySlug: "dresses",
      collectionSlugs: ["girls-collection", "new-arrivals"],
      images: [
        { url: "/images/collection-girls.jpg", alt: "Girl wearing Rosewood Embroidered Flutter Dress" },
        { url: "/images/products/dusty-rose-dress-detail.jpg", alt: "Rosewood dress embroidery detail" },
      ],
      colors: [
        { name: "Dusty Rose", hex: "#C9A49A" },
        { name: "Warm Ivory", hex: "#F3EDE3" },
      ],
      sizes: ["2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-8Y", "8-10Y"],
    },
    {
      name: "Meadow Sage Waffle Pullover",
      slug: "meadow-sage-waffle-pullover",
      shortDescription: "Chunky thermal waffle knit in muted sage green organic yarn.",
      description:
        "Knitted from ultra-breathable combed organic cotton in a tactile honeycomb waffle weave. Designed with dropped shoulders and gentle ribbed cuffs that grow comfortably with your child.",
      materialCare: "100% Organic Cotton Knit · Lay flat to dry · Cool iron if needed.",
      price: 1699,
      compareAtPrice: 2099,
      gender: Gender.UNISEX,
      ageGroups: ["0-2 Years", "2-4 Years", "4-6 Years", "6-8 Years"],
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      categorySlug: "knitwear",
      collectionSlugs: ["unisex-collection", "new-arrivals"],
      images: [
        { url: "/images/collection-unisex.jpg", alt: "Child wearing Meadow Sage Waffle Pullover" },
        { url: "/images/products/sage-waffle-detail.jpg", alt: "Sage waffle knit texture detail" },
      ],
      colors: [
        { name: "Meadow Sage", hex: "#8B9A86" },
        { name: "Oat Cream", hex: "#E8DFD1" },
      ],
      sizes: ["1-2Y", "2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-8Y"],
    },
    {
      name: "Terracotta Breeze Linen Co-ord Set",
      slug: "terracotta-breeze-linen-coord-set",
      shortDescription: "Camp-collar button shirt and elastic-waist shorts in sun-washed clay.",
      description:
        "Our signature two-piece summer set crafted from featherlight linen-cotton slub. Features an easy camp collar, chest patch pocket, and non-roll soft elastic shorts built for endless afternoon adventures.",
      materialCare: "55% European Linen, 45% Organic Cotton · Machine wash cold · Tumble dry low.",
      price: 2299,
      compareAtPrice: 2799,
      gender: Gender.UNISEX,
      ageGroups: ["0-2 Years", "2-4 Years", "4-6 Years", "6-8 Years"],
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      categorySlug: "coord-sets",
      collectionSlugs: ["premium-sets", "new-arrivals", "unisex-collection"],
      images: [
        { url: "/images/collection-sets.jpg", alt: "Child wearing Terracotta Breeze Linen Co-ord Set" },
        { url: "/images/products/terracotta-coord-detail.jpg", alt: "Terracotta camp shirt and shorts detail" },
      ],
      colors: [
        { name: "Terracotta", hex: "#B8735B" },
        { name: "Sandstone", hex: "#D6C5B0" },
      ],
      sizes: ["1-2Y", "2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-8Y"],
    },
    {
      name: "Cloud Ivory Muslin Smock Dress",
      slug: "cloud-ivory-muslin-smock-dress",
      shortDescription: "Double-gauze organic muslin with delicate pom-hem trim.",
      description:
        "Light as summer air, our Cloud Ivory Muslin Smock Dress is woven from pre-washed double-layer cotton gauze that softens with every wash. Detailed with gathered neckline and subtle crochet-edge hem.",
      materialCare: "100% Organic Double-Gauze Muslin · Gentle wash · Zero harsh dyes.",
      price: 2149,
      compareAtPrice: 2599,
      gender: Gender.GIRLS,
      ageGroups: ["0-2 Years", "2-4 Years", "4-6 Years"],
      isNewArrival: true,
      isBestSeller: false,
      isFeatured: true,
      categorySlug: "dresses",
      collectionSlugs: ["girls-collection", "new-arrivals"],
      images: [
        { url: "/images/products/ivory-linen-dress.jpg", alt: "Cloud Ivory Muslin Smock Dress" },
        { url: "/images/collection-girls.jpg", alt: "LOOMCUB Girls Dress Lookbook" },
      ],
      colors: [
        { name: "Cloud Ivory", hex: "#F6F1E9" },
        { name: "Dusty Rose", hex: "#C9A49A" },
      ],
      sizes: ["6-12M", "1-2Y", "2-3Y", "3-4Y", "4-5Y"],
    },
    {
      name: "Eucalyptus Resort Linen Shirt",
      slug: "eucalyptus-resort-linen-shirt",
      shortDescription: "Relaxed resort collar shirt in muted eucalyptus sage linen.",
      description:
        "A sunlit wardrobe hero for little explorers. Cut in a relaxed fit from breathable eucalyptus-dyed linen with a rounded chest pocket and natural shell buttons.",
      materialCare: "100% Organic Linen · Cold wash with like colors · Steam or warm iron.",
      price: 1799,
      compareAtPrice: 2199,
      gender: Gender.BOYS,
      ageGroups: ["2-4 Years", "4-6 Years", "6-8 Years", "8-10 Years", "10-12 Years"],
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: false,
      categorySlug: "shirts-tops",
      collectionSlugs: ["boys-collection", "new-arrivals"],
      images: [
        { url: "/images/products/sage-linen-shirt.jpg", alt: "Boy wearing Eucalyptus Resort Linen Shirt" },
        { url: "/images/collection-boys.jpg", alt: "LOOMCUB Boys Linen Styling" },
      ],
      colors: [
        { name: "Eucalyptus", hex: "#8E9E89" },
        { name: "Oatmeal", hex: "#DFD5C6" },
      ],
      sizes: ["2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-8Y", "8-10Y", "10-12Y"],
    },
    {
      name: "Sandstone Relaxed Cotton Chinos",
      slug: "sandstone-relaxed-cotton-chinos",
      shortDescription: "Brushed organic twill trousers with adjustable inner waist.",
      description:
        "Engineered for climbing trees and family dinners alike. Our Sandstone Chinos feature a soft brushed twill finish, deep pockets for treasures, and an internal button-elastic waist adjuster.",
      materialCare: "98% Organic Cotton Twill, 2% Elastane · Machine wash cold.",
      price: 1599,
      compareAtPrice: 1999,
      gender: Gender.BOYS,
      ageGroups: ["2-4 Years", "4-6 Years", "6-8 Years", "8-10 Years", "10-12 Years"],
      isNewArrival: false,
      isBestSeller: true,
      isFeatured: true,
      categorySlug: "bottoms",
      collectionSlugs: ["boys-collection", "everyday-essentials"],
      images: [
        { url: "/images/products/sand-chino-trousers.jpg", alt: "Sandstone Relaxed Cotton Chinos" },
        { url: "/images/collection-boys.jpg", alt: "Styled with Oatmeal Mandarin Shirt" },
      ],
      colors: [
        { name: "Sandstone", hex: "#D1C0A8" },
        { name: "Warm Olive", hex: "#767D6A" },
      ],
      sizes: ["2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-8Y", "8-10Y", "10-12Y"],
    },
    {
      name: "Oat Ribbed Organic Long-Sleeve Tee",
      slug: "oat-ribbed-organic-long-sleeve-tee",
      shortDescription: "Second-skin 2x2 ribbed organic cotton essential top.",
      description:
        "The cornerstone of a calm capsule wardrobe. Spun from ultra-fine organic rib knit with gentle stretch, flatlock seams, and tag-free neckline for zero skin irritation.",
      materialCare: "95% GOTS Organic Cotton, 5% Elastane · Machine wash cold.",
      price: 999,
      compareAtPrice: 1299,
      gender: Gender.UNISEX,
      ageGroups: ["0-2 Years", "2-4 Years", "4-6 Years", "6-8 Years"],
      isNewArrival: false,
      isBestSeller: true,
      isFeatured: false,
      categorySlug: "essentials",
      collectionSlugs: ["everyday-essentials", "unisex-collection"],
      images: [
        { url: "/images/products/oat-ribbed-tee.jpg", alt: "Oat Ribbed Organic Long-Sleeve Tee" },
        { url: "/images/collection-essentials.jpg", alt: "LOOMCUB Everyday Essentials Collection" },
      ],
      colors: [
        { name: "Oat Melange", hex: "#DDD2C2" },
        { name: "Warm Ivory", hex: "#F5EFE6" },
      ],
      sizes: ["6-12M", "1-2Y", "2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-8Y"],
    },
    {
      name: "Blush Petal Henley Snap Top",
      slug: "blush-petal-henley-snap-top",
      shortDescription: "Soft rosewood organic interlock tee with wooden placket buttons.",
      description:
        "A sweet everyday layering top in muted blush pink. Features shoulder lap-construction for gentle over-the-head dressing and smooth natural wood buttons.",
      materialCare: "100% Organic Interlock Cotton · Cold gentle wash.",
      price: 1099,
      compareAtPrice: 1399,
      gender: Gender.GIRLS,
      ageGroups: ["0-2 Years", "2-4 Years", "4-6 Years"],
      isNewArrival: true,
      isBestSeller: false,
      isFeatured: false,
      categorySlug: "essentials",
      collectionSlugs: ["everyday-essentials", "girls-collection"],
      images: [
        { url: "/images/products/blush-snap-top.jpg", alt: "Blush Petal Henley Snap Top" },
        { url: "/images/collection-essentials.jpg", alt: "Folded LOOMCUB essentials" },
      ],
      colors: [
        { name: "Blush Petal", hex: "#DCBAB1" },
        { name: "Cream", hex: "#F4EDE4" },
      ],
      sizes: ["6-12M", "1-2Y", "2-3Y", "3-4Y", "4-5Y"],
    },
    {
      name: "Sage Ribbed Everyday Leggings",
      slug: "sage-ribbed-everyday-leggings",
      shortDescription: "Flexible fold-over waist ribbed leggings for crawling & play.",
      description:
        "Soft-stretch organic ribbed leggings that move effortlessly through every stretch, skip, and nap. Encased soft waistband leaves no marks on tender tummies.",
      materialCare: "95% Organic Cotton, 5% Elastane · Machine wash cold.",
      price: 899,
      compareAtPrice: 1149,
      gender: Gender.UNISEX,
      ageGroups: ["0-2 Years", "2-4 Years", "4-6 Years"],
      isNewArrival: false,
      isBestSeller: true,
      isFeatured: false,
      categorySlug: "bottoms",
      collectionSlugs: ["everyday-essentials", "unisex-collection"],
      images: [
        { url: "/images/products/sage-ribbed-leggings.jpg", alt: "Sage Ribbed Everyday Leggings" },
        { url: "/images/collection-essentials.jpg", alt: "Essentials Flatlay" },
      ],
      colors: [
        { name: "Muted Sage", hex: "#96A591" },
        { name: "Oatmeal", hex: "#DFD5C6" },
      ],
      sizes: ["6-12M", "1-2Y", "2-3Y", "3-4Y", "4-5Y"],
    },
    {
      name: "Ivory Ribbed Lounge Co-ord Set",
      slug: "ivory-ribbed-lounge-coord-set",
      shortDescription: "Two-piece cream ribbed tee & oat jogger loungewear set.",
      description:
        "Curated for slow Sunday mornings and cozy travel days. Pairs a plush ivory ribbed crew top with feather-soft oat cuffed joggers in breathable organic cotton.",
      materialCare: "100% GOTS Organic Cotton · Machine wash cold · Tumble dry low.",
      price: 1799,
      compareAtPrice: 2299,
      gender: Gender.UNISEX,
      ageGroups: ["0-2 Years", "2-4 Years", "4-6 Years", "6-8 Years"],
      isNewArrival: true,
      isBestSeller: false,
      isFeatured: true,
      categorySlug: "coord-sets",
      collectionSlugs: ["premium-sets", "everyday-essentials"],
      images: [
        { url: "/images/products/ivory-knit-set.jpg", alt: "Ivory Ribbed Lounge Co-ord Set" },
        { url: "/images/collection-unisex.jpg", alt: "Styled LOOMCUB Knit Loungewear" },
      ],
      colors: [
        { name: "Ivory & Oat", hex: "#F5EFE6" },
        { name: "Sage & Cream", hex: "#8B9A86" },
      ],
      sizes: ["1-2Y", "2-3Y", "3-4Y", "4-5Y", "5-6Y", "6-8Y"],
    },
    {
      name: "Atelier Capsule 4-Piece Gift Trunk",
      slug: "atelier-capsule-4-piece-gift-trunk",
      shortDescription: "Curated newborn-to-toddler organic cotton wardrobe box.",
      description:
        "Our heirloom gifting set combining a ribbed long-sleeve tee, blush henley top, sage ribbed leggings, and cream lounge bottom wrapped in reusable linen drawstring packaging.",
      materialCare: "100% GOTS Certified Organic Cotton · Hypoallergenic & Dye-Safe.",
      price: 3499,
      compareAtPrice: 4299,
      gender: Gender.UNISEX,
      ageGroups: ["0-2 Years", "2-4 Years"],
      isNewArrival: true,
      isBestSeller: true,
      isFeatured: true,
      categorySlug: "essentials",
      collectionSlugs: ["premium-sets", "everyday-essentials"],
      images: [
        { url: "/images/collection-essentials.jpg", alt: "Atelier Capsule 4-Piece Gift Trunk" },
        { url: "/images/story-atelier.jpg", alt: "Curated organic cotton fabrics" },
      ],
      colors: [
        { name: "Earth Pastel Edit", hex: "#E5D8C8" },
      ],
      sizes: ["6-12M", "1-2Y", "2-3Y"],
    },
  ];

  const createdProducts = [];
  for (const spec of productSpecs) {
    const variantsData = [];
    for (const color of spec.colors) {
      for (const size of spec.sizes) {
        const cleanSlug = spec.slug.split("-").slice(0, 2).join("").toUpperCase();
        const cleanColor = color.name.replace(/[^A-Z0-9]/gi, "").slice(0, 3).toUpperCase();
        const cleanSize = size.replace(/[^A-Z0-9]/gi, "").toUpperCase();
        variantsData.push({
          size,
          colorName: color.name,
          colorHex: color.hex,
          sku: `LC-${cleanSlug}-${cleanColor}-${cleanSize}-${Math.floor(100 + Math.random() * 899)}`,
          stock: Math.floor(6 + Math.random() * 18),
        });
      }
    }

    const product = await prisma.product.create({
      data: {
        name: spec.name,
        slug: spec.slug,
        shortDescription: spec.shortDescription,
        description: spec.description,
        materialCare: spec.materialCare,
        price: spec.price,
        compareAtPrice: spec.compareAtPrice,
        gender: spec.gender,
        ageGroups: JSON.stringify(spec.ageGroups),
        isNewArrival: spec.isNewArrival,
        isBestSeller: spec.isBestSeller,
        isFeatured: spec.isFeatured,
        categoryId: catMap[spec.categorySlug],
        images: {
          create: spec.images.map((img, idx) => ({
            url: img.url,
            alt: img.alt,
            sortOrder: idx,
          })),
        },
        variants: {
          create: variantsData,
        },
        collections: {
          create: spec.collectionSlugs.map((slug) => ({
            collectionId: colMap[slug],
          })),
        },
      },
      include: { variants: true, images: true },
    });
    createdProducts.push(product);
  }

  // 5. Coupons
  await prisma.coupon.createMany({
    data: [
      {
        code: "WELCOME10",
        description: "10% off your first LOOMCUB order",
        discountType: DiscountType.PERCENTAGE,
        discountValue: 10,
        minOrderAmount: 999,
        maxDiscount: 600,
        usageLimit: 500,
        usedCount: 24,
        isActive: true,
      },
      {
        code: "LITTLE20",
        description: "20% off orders above ₹2,999 (up to ₹800)",
        discountType: DiscountType.PERCENTAGE,
        discountValue: 20,
        minOrderAmount: 2999,
        maxDiscount: 800,
        usageLimit: 200,
        usedCount: 11,
        isActive: true,
      },
      {
        code: "LOOM300",
        description: "Flat ₹300 off orders above ₹1,999",
        discountType: DiscountType.FIXED,
        discountValue: 300,
        minOrderAmount: 1999,
        usageLimit: 300,
        usedCount: 8,
        isActive: true,
      },
    ],
  });

  // 6. Banners
  await prisma.banner.createMany({
    data: [
      {
        title: "Complimentary Express Shipping on Orders Above ₹1,999",
        subtitle: "Use code WELCOME10 for 10% off your first wardrobe order",
        badgeText: "NEW SEASON",
        ctaText: "Shop New Arrivals",
        ctaLink: "/shop?newArrival=true",
        placement: BannerPlacement.ANNOUNCEMENT,
        isActive: true,
        sortOrder: 1,
      },
      {
        title: "Autumn-Sun Organic Linen Capsule is Live · Easy 14-Day Exchanges",
        subtitle: "GOTS-certified skin-friendly kidswear",
        badgeText: "LIMITED DROP",
        ctaText: "Explore Sets",
        ctaLink: "/collections/premium-sets",
        placement: BannerPlacement.ANNOUNCEMENT,
        isActive: true,
        sortOrder: 2,
      },
      {
        title: "Little Styles. Big Adventures.",
        subtitle: "Thoughtfully designed clothing for every little moment.",
        badgeText: "AUTUMN-SUN ATELIER",
        ctaText: "SHOP BOYS",
        ctaLink: "/shop?gender=BOYS",
        imageUrl: "/images/hero-editorial.jpg",
        placement: BannerPlacement.HERO,
        isActive: true,
        sortOrder: 1,
      },
    ],
  });

  // 7. Sample Wishlist & Orders for immediate Analytics / Account Experience
  await prisma.wishlistItem.createMany({
    data: [
      { userId: customer1.id, productId: createdProducts[0].id },
      { userId: customer1.id, productId: createdProducts[1].id },
    ],
  });

  const p0 = createdProducts[0];
  const p1 = createdProducts[1];
  const p2 = createdProducts[2];
  const p3 = createdProducts[3];

  const order1 = await prisma.order.create({
    data: {
      orderNumber: "LC-2026-1041",
      userId: customer1.id,
      customerName: customer1.name,
      customerPhone: "9811277890",
      customerEmail: customer1.email,
      shippingLine1: "42, Pali Hill Residences, Bandra West",
      shippingCity: "Mumbai",
      shippingState: "Maharashtra",
      shippingPincode: "400050",
      subtotal: 4398,
      discountAmount: 440,
      shippingAmount: 0,
      totalAmount: 3958,
      couponCode: "WELCOME10",
      paymentMethod: PaymentMethod.RAZORPAY,
      paymentStatus: PaymentStatus.PAID,
      razorpayOrderId: "order_demo_1041",
      razorpayPaymentId: "pay_demo_1041",
      orderStatus: OrderStatus.DELIVERED,
      trackingNumber: "SR-LC20261041-4821",
      courierName: "Delhivery Express",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 6),
      items: {
        create: [
          {
            productId: p0.id,
            variantId: p0.variants[0].id,
            productName: p0.name,
            size: p0.variants[0].size,
            colorName: p0.variants[0].colorName,
            image: p0.images[0].url,
            quantity: 1,
            unitPrice: p0.price,
            totalPrice: p0.price,
          },
          {
            productId: p1.id,
            variantId: p1.variants[0].id,
            productName: p1.name,
            size: p1.variants[0].size,
            colorName: p1.variants[0].colorName,
            image: p1.images[0].url,
            quantity: 1,
            unitPrice: p1.price,
            totalPrice: p1.price,
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      orderNumber: "LC-2026-1042",
      userId: customer1.id,
      customerName: customer1.name,
      customerPhone: "9811277890",
      customerEmail: customer1.email,
      shippingLine1: "14, Indiranagar 100ft Road",
      shippingCity: "Bengaluru",
      shippingState: "Karnataka",
      shippingPincode: "560038",
      subtotal: 2299,
      discountAmount: 0,
      shippingAmount: 0,
      totalAmount: 2299,
      paymentMethod: PaymentMethod.UPI,
      paymentStatus: PaymentStatus.PAID,
      razorpayOrderId: "order_demo_1042",
      razorpayPaymentId: "pay_demo_1042",
      orderStatus: OrderStatus.SHIPPED,
      trackingNumber: "SR-LC20261042-8192",
      courierName: "BlueDart Express",
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2),
      items: {
        create: [
          {
            productId: p3.id,
            variantId: p3.variants[1].id,
            productName: p3.name,
            size: p3.variants[1].size,
            colorName: p3.variants[1].colorName,
            image: p3.images[0].url,
            quantity: 1,
            unitPrice: p3.price,
            totalPrice: p3.price,
          },
        ],
      },
    },
  });

  await prisma.order.create({
    data: {
      orderNumber: "LC-2026-1043",
      userId: customer2.id,
      customerName: customer2.name,
      customerPhone: "9910322450",
      customerEmail: customer2.email,
      shippingLine1: "B-19 Vasant Vihar",
      shippingCity: "New Delhi",
      shippingState: "Delhi",
      shippingPincode: "110057",
      subtotal: 1699,
      discountAmount: 0,
      shippingAmount: 149,
      totalAmount: 1848,
      paymentMethod: PaymentMethod.COD,
      paymentStatus: PaymentStatus.PENDING,
      orderStatus: OrderStatus.PENDING,
      createdAt: new Date(Date.now() - 1000 * 60 * 60 * 8),
      items: {
        create: [
          {
            productId: p2.id,
            variantId: p2.variants[2].id,
            productName: p2.name,
            size: p2.variants[2].size,
            colorName: p2.variants[2].colorName,
            image: p2.images[0].url,
            quantity: 1,
            unitPrice: p2.price,
            totalPrice: p2.price,
          },
        ],
      },
    },
  });

  await prisma.returnRequest.create({
    data: {
      orderId: order1.id,
      userId: customer1.id,
      type: "EXCHANGE",
      reason: "Need one size larger for comfortable layering",
      requestedSize: "4-5Y",
      status: "APPROVED",
      adminNotes: "Pickup scheduled for next business morning",
    },
  });

  await prisma.newsletterSubscriber.createMany({
    data: [
      { email: "ananya@example.com" },
      { email: "diya.verma@example.com" },
      { email: "kabir.parent@example.com" },
    ],
  });

  console.log(`Seeded admin (${admin.email}), ${createdProducts.length} products, ${collections.length} collections, and sample orders.`);
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
