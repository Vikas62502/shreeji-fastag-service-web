export const BAJAJ_BANK_ID = 1;
export const BAJAJ_BANK_NAME = "Bajaj";

export const ORDER_VEHICLE_CLASSES = [
  { id: "VC4", label: "VC 4" },
  { id: "VC5", label: "VC 5" },
  { id: "VC6", label: "VC 6" },
  { id: "VC7", label: "VC 7" },
  { id: "VC12", label: "VC 12" },
  { id: "VC15", label: "VC 15" },
  { id: "VC16", label: "VC 16" },
] as const;

export type OrderVehicleClass = (typeof ORDER_VEHICLE_CLASSES)[number]["id"];

export function isOrderVehicleClass(value: string): value is OrderVehicleClass {
  return ORDER_VEHICLE_CLASSES.some((item) => item.id === value);
}

export function vehicleClassLabel(value: string): string {
  return ORDER_VEHICLE_CLASSES.find((item) => item.id === value)?.label || value;
}
