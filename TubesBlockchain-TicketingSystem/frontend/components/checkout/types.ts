export interface TicketItem {
  id: string;
  eventName: string;
  eventImage: string;
  date: Date;
  ticketType: 'vip' | 'standard' | 'economic';
  section: string;
  row: string;
  seat: number;
  price: number;
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: 'paypal' | 'mastercard' | 'visa';
}

export interface CheckoutFormData {
  paymentMethod: string;
  cardNumber: string;
  expirationDate: string;
  cvv: string;
  nameOnCard: string;
  discountCode: string;
  agreeToTerms: boolean;
}
