/**
 * Testimonials.
 *
 * ⚠️ PLACEHOLDERS: every entry below is a SAMPLE written for layout purposes.
 * They are not quotes from real people. The UI shows a "Sample" badge on any
 * entry with isPlaceholder: true. Replace them with real, approved member quotes
 * and set isPlaceholder: false.
 */

export type Testimonial = {
  id: string;
  name: string;
  city: string;
  quote: string;
  rating: 1 | 2 | 3 | 4 | 5;
  isPlaceholder: boolean;
};

export const testimonials: Testimonial[] = [
  {
    id: "sample-1",
    name: "Entrepreneur member",
    city: "Indore",
    quote:
      "A single introduction at a chapter meet turned into a supplier partnership. The trust was already there, so things moved quickly.",
    rating: 5,
    isPlaceholder: true,
  },
  {
    id: "sample-2",
    name: "Young professional",
    city: "Mumbai",
    quote:
      "The career sessions helped me speak to people I would never have reached on my own. It felt like having elder siblings in the industry.",
    rating: 5,
    isPlaceholder: true,
  },
  {
    id: "sample-3",
    name: "Parent member",
    city: "Indore",
    quote:
      "Our family looks forward to the events every season. It is the easiest way for our children to stay connected to the community.",
    rating: 5,
    isPlaceholder: true,
  },
  {
    id: "sample-4",
    name: "Consultant member",
    city: "Indore",
    quote:
      "The network is organised and well run. Referrals come from people who actually know my work, which makes all the difference.",
    rating: 5,
    isPlaceholder: true,
  },
];

/**
 * Sample quotes stay hidden on the site. The homepage "What members say" section
 * appears automatically once at least one real quote (isPlaceholder: false) is added.
 * Set to true only to preview the layout with the samples.
 */
export const SHOW_SAMPLE_TESTIMONIALS = false;

export const visibleTestimonials = SHOW_SAMPLE_TESTIMONIALS ? testimonials : testimonials.filter((t) => !t.isPlaceholder);

export const hasPlaceholderTestimonials = visibleTestimonials.some((t) => t.isPlaceholder);
