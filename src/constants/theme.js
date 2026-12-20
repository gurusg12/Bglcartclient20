export const BRAND = {
  name: 'BGLCart',
  tagline: 'THE FUTURE OF SHOPPING.',
};

export const ORDER_STEPS = [
  { key: 'PENDING', label: 'Order Placed' },
  { key: 'CONFIRMED', label: 'Seller Accepted' },
  { key: 'PROCESSING', label: 'Processing' },
  { key: 'PACKED', label: 'Packed' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'OUT_FOR_DELIVERY', label: 'Out for Delivery' },
  { key: 'DELIVERED', label: 'Delivered' },
];

export const ORDER_STATUS_META = {
  PENDING: { label: 'Pending', color: 'text-[#FFB84D]' },
  CONFIRMED: { label: 'Confirmed', color: 'text-[#00E995]' },
  PROCESSING: { label: 'Processing', color: 'text-[#00C878]' },
  PACKED: { label: 'Packed', color: 'text-[#00E995]' },
  SHIPPED: { label: 'Shipped', color: 'text-[#00E995]' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', color: 'text-[#00E995]' },
  DELIVERED: { label: 'Delivered', color: 'text-[#00C878]' },
  CANCELLED: { label: 'Cancelled', color: 'text-[#FF5263]' },
  REJECTED: { label: 'Rejected', color: 'text-[#FF5263]' },
  RETURN_REQUESTED: { label: 'Return Requested', color: 'text-[#FFB84D]' },
  RETURN_APPROVED: { label: 'Return Approved', color: 'text-[#FFB84D]' },
  RETURNED: { label: 'Returned', color: 'text-[#9CB7A8]' },
  REFUNDED: { label: 'Refunded', color: 'text-[#9CB7A8]' },
};
