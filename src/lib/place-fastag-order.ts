import { backendApiUrl } from "@/lib/backend";
import {
  BAJAJ_BANK_ID,
  isOrderVehicleClass,
  vehicleClassLabel,
} from "@/lib/fastag-order";
import { shreejiMaster } from "@/lib/master";
import { getMasterBackendToken } from "@/lib/master-token";

export type DeliveryAddressInput = {
  address: string;
  state: string;
  pincode: string;
  phone: string;
  alternateMobile: string;
};

export async function getBajajTagCost(vehicleClass: string): Promise<number | null> {
  if (!isOrderVehicleClass(vehicleClass)) return null;
  const token = await getMasterBackendToken();
  if (!token) return null;

  try {
    const response = await fetch(backendApiUrl("/order/fastag/get-tag-cost"), {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "X-App-Name": "Shreeji Master",
      },
      body: JSON.stringify({
        agentId: shreejiMaster.id,
        bankId: BAJAJ_BANK_ID,
        vehicleClass,
      }),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { cost?: number | string };
    const cost = Number(data.cost);
    return Number.isFinite(cost) ? cost : null;
  } catch {
    return null;
  }
}

export async function placeBajajTagOrder(input: {
  vehicleClass: string;
  quantity: number;
  deliveryAddress: DeliveryAddressInput;
}): Promise<{ orderId: string; transactionId?: string }> {
  const token = await getMasterBackendToken();
  if (!token) {
    throw new Error("Could not sign in to the FASTag backend to place this order.");
  }

  const response = await fetch(
    backendApiUrl("/order/fastag/req-tag-from-master-to-admin"),
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        "X-App-Name": "Shreeji Master",
      },
      body: JSON.stringify({
        orders: [
          {
            bankId: BAJAJ_BANK_ID,
            vehicleClass: vehicleClassLabel(input.vehicleClass),
            quantity: input.quantity,
          },
        ],
        deliveryAddress: {
          address: input.deliveryAddress.address,
          state: input.deliveryAddress.state,
          pincode: input.deliveryAddress.pincode,
          phone: input.deliveryAddress.phone,
          alternate_mobile_number: input.deliveryAddress.alternateMobile,
        },
      }),
    },
  );

  const data = (await response.json()) as {
    message?: string;
    completeOrder?: { orderId?: string };
    transactionId?: string;
  };
  if (!response.ok || !data.completeOrder?.orderId) {
    throw new Error(data.message || "Could not place the Bajaj FASTag order.");
  }
  return {
    orderId: data.completeOrder.orderId,
    transactionId: data.transactionId,
  };
}

export async function listMasterFastagOrders(): Promise<
  Array<{
    orderId: string;
    status: string;
    tagsOrdered: number;
    totalAmount: number;
    createdAt: string;
  }>
> {
  const token = await getMasterBackendToken();
  if (!token) {
    throw new Error("Could not sign in to the FASTag backend to load orders.");
  }

  const response = await fetch(
    backendApiUrl("/order/fastag/master?showOwnedOrdersOfMaster=masterOrders"),
    {
      headers: {
        Authorization: `Bearer ${token}`,
        "X-App-Name": "Shreeji Master",
      },
    },
  );
  const data = (await response.json()) as {
    message?: string;
    orders?: {
      rows?: Array<{
        orderId?: string;
        status?: string;
        tagsOrdered?: number;
        totalAmount?: number;
        createdAt?: string;
      }>;
    };
  };
  if (!response.ok) {
    throw new Error(data.message || "Could not load Bajaj FASTag orders.");
  }
  return (data.orders?.rows || []).map((row) => ({
    orderId: row.orderId || "",
    status: row.status || "Pending",
    tagsOrdered: Number(row.tagsOrdered || 0),
    totalAmount: Number(row.totalAmount || 0),
    createdAt: row.createdAt || "",
  }));
}
