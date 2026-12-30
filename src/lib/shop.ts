/** Shop prices and contact from the Shreeji FASTag order portal reference. */
export const shop = {
  fastagPrice: 400,
  holderPrice: 80,
  contact: "7600070272",
  city: "Surat",
} as const;

export function orderAmount(addHolder: boolean): number {
  return shop.fastagPrice + (addHolder ? shop.holderPrice : 0);
}
