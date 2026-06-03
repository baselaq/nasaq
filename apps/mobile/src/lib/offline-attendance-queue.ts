import AsyncStorage from "@react-native-async-storage/async-storage";
import { syncOfflineBatch, type AttendanceStatus } from "@/lib/api-client";

const QUEUE_KEY = "nasaq:offline:attendance-queue";

export type QueuedAttendanceMark = {
  id: string;
  eventId: string;
  memberId: string;
  status: AttendanceStatus;
  clientTimestamp: string;
};

async function readQueue(): Promise<QueuedAttendanceMark[]> {
  const raw = await AsyncStorage.getItem(QUEUE_KEY);
  if (!raw) {
    return [];
  }
  return JSON.parse(raw) as QueuedAttendanceMark[];
}

async function writeQueue(queue: QueuedAttendanceMark[]): Promise<void> {
  await AsyncStorage.setItem(QUEUE_KEY, JSON.stringify(queue));
}

export async function enqueueAttendanceMark(
  mark: Omit<QueuedAttendanceMark, "id">,
): Promise<void> {
  const queue = await readQueue();
  queue.push({
    ...mark,
    id: `${mark.eventId}:${mark.memberId}:${Date.now()}`,
  });
  await writeQueue(queue);
}

export async function getQueuedAttendanceCount(): Promise<number> {
  const queue = await readQueue();
  return queue.length;
}

export type FlushResult = {
  synced: number;
  dropped: number;
};

export async function flushAttendanceQueue(
  token: string,
  clubSlug?: string | null,
): Promise<FlushResult> {
  const queue = await readQueue();
  if (queue.length === 0) {
    return { synced: 0, dropped: 0 };
  }

  try {
    const result = await syncOfflineBatch(
      queue.map((mark) => ({
        eventId: mark.eventId,
        memberId: mark.memberId,
        status: mark.status,
        clientTimestamp: mark.clientTimestamp,
      })),
      token,
      clubSlug,
    );
    await writeQueue([]);
    return { synced: result.synced, dropped: result.dropped };
  } catch {
    return { synced: 0, dropped: 0 };
  }
}
