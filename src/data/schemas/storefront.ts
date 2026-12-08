import { z } from "zod";

import { productTypes } from "./product";

const imageSchema = z.object({ src: z.string().min(1), alt: z.string() });
export type StorefrontImage = z.infer<typeof imageSchema>;

/** Icons a store can pick for its short selling points. */
export const perkIcons = ["camera", "pen", "card", "shield", "truck", "clock", "gift"] as const;
export type PerkIcon = (typeof perkIcons)[number];

const heroSlideSchema = z.object({
  id: z.string().min(1),
  /** Short name read by screen readers and shown on the dots: "Buquês do dia". */
  label: z.string().min(1),
  title: z.string().min(1),
  text: z.string().min(1),
  image: imageSchema,
  /** Where the subject sits in the photo (CSS object-position), wide and narrow. */
  focus: z.object({ wide: z.string(), narrow: z.string() }),
  action: z.object({
    label: z.string().min(1),
    /** Category the catalogue opens on. Left out, it shows everything. */
    categoryId: z.string().optional(),
  }),
  /** Message the WhatsApp button starts with. */
  whatsappMessage: z.string().min(1),
});
export type HeroSlide = z.infer<typeof heroSlideSchema>;

export const categorySchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  /** Left out, the storefront shows the photo of a product in the category. */
  image: imageSchema.optional(),
  /** Product types that fall here when a product names no category. */
  types: z.array(z.enum(productTypes)).optional(),
});
export type StorefrontCategory = z.infer<typeof categorySchema>;

const chatLineSchema = z.object({
  from: z.enum(["customer", "store"]),
  text: z.string().min(1),
  time: z.string().optional(),
});

const stepSchema = z.object({
  title: z.string().min(1),
  text: z.string().min(1),
  image: imageSchema.optional(),
  /** A note over the photo, as if it were a message. */
  note: z.object({ heading: z.string().optional(), text: z.string(), time: z.string().optional() }),
  /** Shown in place of the photo: a short conversation. */
  chat: z.array(chatLineSchema).optional(),
});
export type HowItWorksStep = z.infer<typeof stepSchema>;

const reviewSchema = z.object({
  id: z.string().min(1),
  author: z.string().min(1),
  /** Line under the name, such as "Local Guide · 38 avaliações". */
  meta: z.string(),
  when: z.string().min(1),
  stars: z.number().int().min(1).max(5),
  text: z.string().min(1),
  isNew: z.boolean().optional(),
  photos: z.array(imageSchema).optional(),
  reply: z.string().optional(),
});
export type StorefrontReview = z.infer<typeof reviewSchema>;

const openingHoursSchema = z.object({
  label: z.string().min(1),
  /** 0 is Sunday, 6 is Saturday. */
  weekdays: z.array(z.number().int().min(0).max(6)).min(1),
  opens: z.number().int().min(0).max(23),
  closes: z.number().int().min(1).max(24),
});
export type OpeningHours = z.infer<typeof openingHoursSchema>;

/**
 * Everything a store writes for its storefront: texts, photos, contact,
 * opening hours, reviews and common questions. Mirrors the future store
 * content tables, one row set per store.
 */
export const storefrontContentSchema = z.object({
  storeId: z.string().min(1),
  /** True while reviews, scores and numbers are examples and not the store's own. */
  sample: z.boolean(),
  /** Line under the name in the header: "Floricultura na Savassi". */
  brandLine: z.string().min(1),
  foundedYear: z.number().int().optional(),
  contact: z.object({
    /** Digits only, with country and area code. */
    whatsapp: z.string().regex(/^\d{12,13}$/),
    phone: z.string().min(1),
    instagram: z.string().optional(),
    street: z.string().min(1),
    district: z.string().min(1),
    cityLine: z.string().min(1),
    /** How to find the shop, in a sentence. */
    directions: z.string(),
    landmark: z.string(),
    /** Streets drawn on the little map, the shop's own first. */
    mapStreets: z.array(z.string()).min(1),
  }),
  florist: z.object({
    name: z.string().min(1),
    avatar: imageSchema,
    portrait: imageSchema,
    /** First-person lines used across the page. */
    intro: z.string().min(1),
    replyTime: z.string().min(1),
    nudge: z.string().min(1),
  }),
  reviewsSummary: z.object({
    score: z.number().min(0).max(5),
    count: z.number().int().nonnegative(),
    /** Share of each score, from 5 stars down to 1, in percent. */
    distribution: z.tuple([z.number(), z.number(), z.number(), z.number(), z.number()]),
  }),
  /** Where the store delivers, in words: "em BH e Nova Lima". */
  deliveryArea: z.string().min(1),
  openingHours: z.array(openingHoursSchema).min(1),
  hero: z.array(heroSlideSchema).min(1),
  perks: z
    .array(z.object({ icon: z.enum(perkIcons), title: z.string().min(1), text: z.string().min(1) }))
    .min(1),
  quizTeaser: z.object({
    title: z.string().min(1),
    text: z.string().min(1),
    action: z.string().min(1),
    images: z.array(imageSchema).length(3),
  }),
  categories: z.array(categorySchema).min(1),
  catalog: z.object({ title: z.string().min(1), text: z.string().min(1) }),
  howItWorks: z.object({
    title: z.string().min(1),
    text: z.string().min(1),
    steps: z.array(stepSchema).min(1),
  }),
  reviews: z.array(reviewSchema),
  visit: z.object({ eyebrow: z.string().min(1), storefrontPhoto: imageSchema }),
  faq: z.object({
    title: z.string().min(1),
    topics: z
      .array(
        z.object({
          id: z.string().min(1),
          label: z.string().min(1),
          items: z.array(z.object({ question: z.string().min(1), answer: z.string().min(1) })),
        }),
      )
      .min(1),
  }),
  /** Ready-made card messages, by occasion. */
  cardSuggestions: z.array(z.object({ label: z.string().min(1), text: z.string().min(1) })),
  paymentNote: z.string().min(1),
  legalLine: z.string().min(1),
});
export type StorefrontContent = z.infer<typeof storefrontContentSchema>;
