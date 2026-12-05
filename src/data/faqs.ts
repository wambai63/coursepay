/**
 * FAQ content. Cancellation, refund and schedule-change answers describe
 * configurable demonstration policies, not an operating policy.
 */
export const faqs: { question: string; answer: string[] }[] = [
  {
    question: 'How does Course Pay work?',
    answer: [
      'Course Pay brings after-school classes and activities into one place. You browse classes, compare ages, schedules and prices, add the ones you like to your cart and book them together in a single checkout.',
    ],
  },
  {
    question: 'How do I book a class?',
    answer: [
      'Open a class to see its details, choose a session if one is listed, set the number of children and select Add to Cart. When you’re ready, go to your cart and follow the checkout steps: review, parent or guardian details, payment and confirmation.',
    ],
  },
  {
    question: 'Can I book multiple classes?',
    answer: [
      'Yes. Add as many classes as you like to your cart and pay for them together. You can also book more than one seat in a class, up to the limit shown on that class, and add each child’s details at checkout.',
    ],
  },
  {
    question: 'How do I know which age group a class is for?',
    answer: [
      'Every class shows its age range on the card and on its details page. On the classes page you can filter by age group so you only see classes that fit your child.',
    ],
  },
  {
    question: 'How do payments work?',
    answer: [
      'In this demonstration, payment is simulated. You can choose card or bank transfer to see each flow, but no card details are collected and no money moves.',
      'In a live version, payments would be handled by a licensed payment provider.',
    ],
  },
  {
    question: 'Where can I find my bookings?',
    answer: [
      'Sign in and open your dashboard. My Classes lists every class you’ve booked with its schedule and status, and Orders shows your payment and booking history.',
    ],
  },
  {
    question: 'Can I cancel a booking?',
    answer: [
      'This prototype doesn’t include cancellations yet. A real Course Pay service would set its own cancellation and refund policy, typically depending on how close the class is to starting, and would show it clearly before you pay.',
    ],
  },
  {
    question: 'What happens if a class schedule changes?',
    answer: [
      'In a live service, the class provider would update the schedule and you would be notified by email, with the option to move to another session or cancel. In this demonstration, schedules are sample data and don’t change.',
    ],
  },
]
