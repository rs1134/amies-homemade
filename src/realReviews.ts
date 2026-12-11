// Screenshots of real customer messages (WhatsApp / Instagram / etc.) shown in
// the "Real Customer Reviews" carousel on the home page.
//
// To add one: put the screenshot in public/reviews/ (blur phone numbers and
// surnames first) and add an entry below. `quote` is the short line shown under
// the stars. While this list is empty the home page keeps showing the old
// Google testimonials section instead.
export interface RealReview {
  image: string;   // path under /reviews/
  quote: string;   // short pull-quote shown under the stars
  name?: string;   // first name / handle, optional
  alt?: string;
  width: number;   // intrinsic size, reserves space so the carousel never collapses
  height: number;
}

export const REAL_REVIEWS: RealReview[] = [
  { image: '/reviews/review-01.webp', width: 800, height: 1231, quote: "Received from Amazon.. excellent packing and taste", name: "Amazon customer", alt: "WhatsApp message from an Amazon customer praising the packing and taste" },
  { image: '/reviews/review-02.webp', width: 800, height: 1294, quote: "Half stock already sold out. Everyone who's tasting a sample is taking at least one.", name: "Retail partner", alt: "WhatsApp message from a retail partner saying half the stock sold out" },
  { image: '/reviews/review-03.webp', width: 800, height: 926, quote: "It feels fresh, unique, and different from the usual mukhwas.", name: "Cranberry Mix customer", alt: "WhatsApp message from a customer who loved the Cranberry Mix mukhwas" },
  { image: '/reviews/review-04.webp', width: 800, height: 862, quote: "They liked it very much.", name: "Shared with friends", alt: "WhatsApp message from a customer whose friends liked the mukhwas" },
  { image: '/reviews/review-05.webp', width: 800, height: 999, quote: "Yes, amla ginger ❤️", name: "@harsh16p on Instagram", alt: "Instagram comment from a customer who loved the Amla Ginger mukhwas" },
  { image: '/reviews/review-06.webp', width: 800, height: 1086, quote: "Loved your brand.", name: "Ordered from our website", alt: "Instagram message from a customer who ordered from the website and loved the brand" },
  { image: '/reviews/review-07.webp', width: 800, height: 1269, quote: "Fabulous taste and freshness of products.", alt: "WhatsApp message with a photo of the Cranberry Mix, Tender Coconut Vanilla Chips and Kharek Coconut Almond jars" },
  { image: '/reviews/review-08.webp', width: 800, height: 854, quote: "Exceptionally good and very nominally priced.", name: "Chitra A., Mumbai", alt: "WhatsApp message from a long-time customer in Mumbai" },
  { image: '/reviews/review-09.webp', width: 800, height: 972, quote: "Both variety are too good. Thank u very much for service.", alt: "WhatsApp message from a customer in Mumbai praising both mukhwas varieties and the service" },
  { image: '/reviews/review-10.webp', width: 800, height: 1206, quote: "Loved the flavours, specially the amla ones.", alt: "WhatsApp message with a photo of the Kharek Coconut Almond and Amla Ginger Beet jars" },
  { image: '/reviews/review-11.webp', width: 800, height: 642, quote: "My family loved the coconut kharek mukhwas a lot.", alt: "WhatsApp message from a customer whose family loved the coconut kharek mukhwas" },
];
