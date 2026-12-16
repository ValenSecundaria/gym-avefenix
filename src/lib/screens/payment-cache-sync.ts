import { getMemberFromCache, updateMemberInCache } from "@/lib/db/indexed-db";
import { gymBroadcast } from "./broadcast-channel";

export interface PaymentCachePatch {
  dni: string;
  validUntil: string;
  planName: string;
  allowedDays: number | null;
}

/**
 * Actualiza el socio en IndexedDB local y notifica a la pantalla de check-in
 * vía BroadcastChannel ('gym_channel') para habilitar el acceso de inmediato.
 */
export async function syncPaymentToLocalScreens({
  dni,
  validUntil,
  planName,
  allowedDays,
}: PaymentCachePatch): Promise<void> {
  try {
    await updateMemberInCache(dni, { validUntil, planName, allowedDays });
    const updated = await getMemberFromCache(dni);
    gymBroadcast.postMessage(
      updated
        ? { type: "MEMBER_UPDATED", dni, member: updated }
        : { type: "MEMBER_UPDATED", dni, validUntil, planName, allowedDays }
    );
  } catch {
    // IndexedDB puede no estar disponible en esta pestaña; igual avisamos por el canal.
    gymBroadcast.postMessage({ type: "MEMBER_UPDATED", dni, validUntil, planName, allowedDays });
  }
}
