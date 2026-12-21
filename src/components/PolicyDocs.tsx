import type { ReactNode } from 'react';

export const POLICY_EMAIL = 'reclaim41096@gmail.com';
export const POLICY_PHONE = '+234 707 996 9990';
export const POLICY_UPDATED = 'December 2026';

function Section({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24">
      <h2 className="font-display text-xl font-bold text-ink md:text-2xl">{title}</h2>
      <p className="mt-1 text-xs font-medium text-ink-faint">Reclaim Products Biz · Last updated {POLICY_UPDATED}</p>
      <ol className="mt-4 flex list-decimal flex-col gap-3 pl-5 text-[14px] leading-relaxed text-ink-muted marker:font-semibold marker:text-brand md:text-[15px]">
        {children}
      </ol>
    </section>
  );
}

function Item({ title, children }: { title: string; children: ReactNode }) {
  return (
    <li>
      <span className="font-semibold text-ink">{title}</span> {children}
    </li>
  );
}

export function TermsAndConditions() {
  return (
    <Section id="terms" title="Terms & Conditions">
      <Item title="About us.">
        This website is run by Reclaim Products Biz, a business registered in Nigeria (Business Name No. 7113887).
        Registered office: No 1 Emmanuel Chukwudum Crescent, Ezioko Village, Oko, Anambra State. Operating address: 4
        Modupe Johnson Crescent, off Adeniran Ogunsanya, by Pollaris Bank, Surulere, Lagos. Contact: {POLICY_EMAIL},{' '}
        {POLICY_PHONE}.
      </Item>
      <Item title="Orders.">
        By placing an order you confirm that the details you give us are correct. We may cancel an order if a product
        is out of stock or a price was listed wrongly, and you will get a full refund if we do.
      </Item>
      <Item title="Prices and payment.">
        Prices are in Nigerian Naira (₦). You can pay online through Paystack or confirm your order through WhatsApp. We
        process your order once payment is confirmed. We do not store your card details.
      </Item>
      <Item title="Delivery, returns and refunds.">
        These are covered by our Delivery Policy and Refund &amp; Return Policy below, which are part of these terms.
      </Item>
      <Item title="Product information.">
        We try to show products accurately, but colours, packaging and photos may vary slightly.
      </Item>
      <Item title="Safe use.">
        Use cleaning products as directed on the label, keep them away from children, and never mix different cleaning
        products.
      </Item>
      <Item title="Privacy.">
        We collect your name, phone number, email and address only to process and deliver your order. We do not sell
        your information.
      </Item>
      <Item title="Changes.">
        We may update these terms from time to time. The version on this page applies.
      </Item>
      <Item title="Governing law.">These terms are governed by the laws of the Federal Republic of Nigeria.</Item>
    </Section>
  );
}

export function RefundPolicy() {
  return (
    <Section id="refund-policy" title="Refund & Return Policy">
      <Item title="Return window.">You can request a return within 3 days of receiving your order.</Item>
      <Item title="What can be returned.">
        Items that arrived damaged, leaking, defective or incorrect, and unopened items in their original sealed
        packaging.
      </Item>
      <Item title="What cannot be returned.">
        Opened or used products, because they are hygiene and chemical items, and beverages received in good condition.
      </Item>
      <Item title="How to request a return.">
        Email {POLICY_EMAIL} or message us on WhatsApp at {POLICY_PHONE} within the return window. Include your order
        details and a photo or video of the problem. We reply within 24 hours.
      </Item>
      <Item title="Refund or replacement.">
        Once we approve your return, you can choose a refund or a replacement product.
      </Item>
      <Item title="Refund timing.">
        Refunds go back to your original payment method within 5 working days of approval.
      </Item>
      <Item title="Return shipping.">
        We cover return shipping if the item arrived damaged, leaking or wrong. If you changed your mind about an
        unopened item, you cover the return shipping.
      </Item>
    </Section>
  );
}

export function DeliveryPolicy() {
  return (
    <Section id="delivery-policy" title="Delivery Policy">
      <Item title="Where we deliver.">We deliver to all states in Nigeria.</Item>
      <Item title="Delivery time.">
        Lagos takes 1–3 working days. Other states take 3–7 working days, counted from when your payment is confirmed.
      </Item>
      <Item title="Delivery fees.">
        Delivery within Lagos is free. For delivery outside Lagos, the customer pays. We agree the fee with you, based
        on the delivery carrier, before your order is handed to the driver.
      </Item>
      <Item title="Order updates.">We keep you updated on your order by WhatsApp or email.</Item>
      <Item title="Failed delivery.">
        Please give a correct address and a phone number we can reach. If delivery fails because of a wrong address or
        no answer, redelivery may cost extra.
      </Item>
      <Item title="Damage on arrival.">
        Check your order when it arrives. Report any damage or wrong item within 3 days under our Refund &amp; Return
        Policy.
      </Item>
      <Item title="Contact.">
        {POLICY_EMAIL} or WhatsApp {POLICY_PHONE}. We reply within 24 hours.
      </Item>
    </Section>
  );
}

export function AllPolicies() {
  return (
    <div className="flex flex-col gap-10">
      <TermsAndConditions />
      <RefundPolicy />
      <DeliveryPolicy />
    </div>
  );
}
