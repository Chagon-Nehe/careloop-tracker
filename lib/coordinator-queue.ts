import { prisma } from "@/lib/prisma";
import type { CaseStatus } from "@/lib/types";

export const OVERDUE_DAYS = 14;
const DAY_MS = 24 * 60 * 60 * 1000;
const CLOSED_STATUSES: CaseStatus[] = ["closed", "treated"];

export const QUEUE_FILTERS = ["overdue", "rejected", "unassigned"] as const;
export type QueueFilter = (typeof QUEUE_FILTERS)[number];

export interface QueueItem {
    id: string;
    patientCode: string;
    status: CaseStatus;
    ownerName: string | null;
    resultIssuedAt: string;
    daysSinceResult: number;
    rejectedBy: string | null;
}

export async function getChaseQueue(): Promise<Record<QueueFilter, QueueItem[]>> {
    const now = Date.now();
    const overdueCutoff = new Date(now - OVERDUE_DAYS * DAY_MS);

    const cases = await prisma.case.findMany({
        where: {
            status: { notIn: CLOSED_STATUSES },
            OR: [
                { resultIssuedAt: { lt: overdueCutoff } },
                { ownerId: null },
                { referrals: { some: { status: "rejected" } } },
            ], 
        },
        select: {
            id: true,
            patientCode: true,
            status: true,
            ownerId: true,
            resultIssuedAt: true,
            owner: { select: { name: true } },
            referrals: {
                orderBy: { createdAt: "desc" },
                take: 1,
                select: {
                    status: true,
                    toUser: { select: { name: true } },
                },
            },
        },
        orderBy: { resultIssuedAt: "asc" },
    });

    const queue: Record<QueueFilter, QueueItem[]> = {
        overdue: [],
        rejected: [],
        unassigned: [],
    };

    for (const c of cases) {
        const latestReferral = c.referrals[0];
        const isRejected = latestReferral?.status === "rejected";
        const isUnassigned = c.ownerId === null;
        const daysSinceResult = Math.max(
            0,
            Math.floor((now - c.resultIssuedAt.getTime()) / DAY_MS)
        );
        const isOverdue = daysSinceResult > OVERDUE_DAYS;

        // Skip if an earlier referral was rejected but the latest referral is not
        if (!isOverdue && !isRejected && !isUnassigned) {
            continue;
        }

        const item: QueueItem = {
            id: c.id,
            patientCode: c.patientCode,
            status: c.status as CaseStatus,
            ownerName: c.owner?.name ?? null,
            resultIssuedAt: c.resultIssuedAt.toISOString(),
            daysSinceResult,
            rejectedBy: isRejected
                ? (latestReferral.toUser?.name ?? "Unknown clinician")
                : null,
        };

        if (isOverdue) {
            queue.overdue.push(item);
        }
        if (isRejected) {
            queue.rejected.push(item);
        }
        if (isUnassigned) {
            queue.unassigned.push(item);
        }
    }

    return queue;
}