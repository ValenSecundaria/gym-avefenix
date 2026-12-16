"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { sellablePlanWhere } from "@/lib/plans";
import { computeRenewal } from "@/lib/membership-renewal";
import { getActionSession } from "@/lib/auth/require-session";
import {
  createPaymentSchema,
  type CreatePaymentInput,
} from "@/lib/validations/payment.schema";
import type { ActionResponse, PaymentMethodType } from "@/types";

export interface PaymentRegistrationResult {
  paymentId: string;
  membershipId: string;
  memberId: string;
  dni: string;
  planName: string;
  allowedDays: number | null;
  amount: number;
  method: PaymentMethodType;
  validUntil: string;
  paidAt: string;
}


export async function registerPayment(
  input: CreatePaymentInput
): Promise<ActionResponse<PaymentRegistrationResult>> {
  try {
    const session = await getActionSession();
    if (!session) return { success: false, error: "Tu sesión expiró. Volvé a iniciar sesión." };

    const parsed = createPaymentSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        error: parsed.error.issues[0]?.message || "Datos de pago inválidos",
      };
    }

    const { memberId, planId, method, notes } = parsed.data;

    const [member, plan] = await Promise.all([
      prisma.member.findUnique({
        where: { id: memberId },
        include: {
          memberships: {
            orderBy: { validUntil: "desc" },
            take: 1,
          },
        },
      }),
      prisma.plan.findFirst({
        where: { id: planId, ...sellablePlanWhere },
      }),
    ]);

    if (!member) {
      return {
        success: false,
        error: "El socio indicado no existe en la base de datos",
      };
    }

    if (!plan) {
      return {
        success: false,
        error: "El plan seleccionado no existe o ya no está disponible",
      };
    }

    // La cuenta de profesor no ve ni elige montos: se cobra el precio del plan.
    const amount = session.role === "ADMIN" && parsed.data.amount ? parsed.data.amount : Number(plan.price);

    const now = new Date();
    const currentMembership = member.memberships[0];
    const { validUntil: nextValidUntil } = computeRenewal(
      currentMembership?.validUntil ?? null,
      now,
      plan.durationDays
    );

    const result = await prisma.$transaction(async (tx) => {
      const membership = currentMembership
        ? await tx.membership.update({
            where: { id: currentMembership.id },
            data: {
              planId: plan.id,
              status: "ACTIVA",
              validUntil: nextValidUntil,
            },
          })
        : await tx.membership.create({
            data: {
              memberId: member.id,
              planId: plan.id,
              startDate: now,
              validUntil: nextValidUntil,
              status: "ACTIVA",
            },
          });

      const payment = await tx.payment.create({
        data: {
          memberId: member.id,
          membershipId: membership.id,
          amount,
          method,
          notes: notes || `Renovación - ${plan.name}`,
          paidAt: now,
          registeredById: session.id,
          registeredByName: session.name,
        },
      });

      return { membership, payment };
    });

    revalidatePath("/admin");

    return {
      success: true,
      data: {
        paymentId: result.payment.id,
        membershipId: result.membership.id,
        memberId: member.id,
        dni: member.dni,
        planName: plan.name,
        allowedDays: plan.allowedDaysPerWeek ?? null,
        amount: Number(result.payment.amount),
        method: result.payment.method,
        validUntil: result.membership.validUntil.toISOString(),
        paidAt: result.payment.paidAt.toISOString(),
      },
    };
  } catch (error) {
    console.error("[registerPayment] Error:", error);
    return {
      success: false,
      error: "No se pudo registrar el cobro. Intente nuevamente.",
    };
  }
}
