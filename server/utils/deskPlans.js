import Package from '../models/Package.model.js';

export const JUSTMARKET_URL = 'https://justmarkets.com';
export const JUSTMARKET_NAME = 'JustMarket';

export const DESK_PLANS = [
  {
    planKey: 'coin',
    name: 'Coin',
    description: '1 coin — ₦5,000 per day. Full desk signal access for 24 hours.',
    price: 5000,
    durationDays: 1,
    billingLabel: 'Per day',
    features: ['All desk signals for 24 hours', 'Execute on JustMarket'],
  },
  {
    planKey: 'weekly',
    name: 'Weekly',
    description: '₦21,500 per week. Full desk signal access for 7 days.',
    price: 21500,
    durationDays: 7,
    billingLabel: 'Per week',
    features: ['All desk signals for 7 days', 'Execute on JustMarket'],
  },
  {
    planKey: 'monthly',
    name: 'Monthly',
    description: '₦75,000 per month. Full desk signal access for 30 days.',
    price: 75000,
    durationDays: 30,
    billingLabel: 'Per month',
    features: ['All desk signals for 30 days', 'Execute on JustMarket'],
  },
];

/** Create or refresh Coin, Weekly, and Monthly for the platform desk. */
export async function ensureDeskSubscriptionPlans(creatorId) {
  const saved = [];
  for (const plan of DESK_PLANS) {
    const existing = await Package.findOne({ creator: creatorId, planKey: plan.planKey });
    if (!existing) {
      saved.push(
        await Package.create({
          ...plan,
          brokerName: JUSTMARKET_NAME,
          brokerUrl: JUSTMARKET_URL,
          creator: creatorId,
        })
      );
      continue;
    }
    existing.name = plan.name;
    existing.description = plan.description;
    existing.price = plan.price;
    existing.durationDays = plan.durationDays;
    existing.billingLabel = plan.billingLabel;
    existing.features = plan.features;
    existing.brokerName = JUSTMARKET_NAME;
    existing.brokerUrl = JUSTMARKET_URL;
    await existing.save();
    saved.push(existing);
  }
  return saved;
}
