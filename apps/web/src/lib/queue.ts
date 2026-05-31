export const TASKFLOW_QUEUE_NAME = "taskflow-background";

export type QueueJobName =
  | "automation-trigger"
  | "report-export"
  | "scheduled-report-run"
  | "digest-preview";

type QueuePayloadMap = {
  "automation-trigger": {
    orgId: string;
    triggerType: string;
    payload: Record<string, unknown>;
  };
  "report-export": {
    exportId: string;
  };
  "scheduled-report-run": {
    reportId: string;
  };
  "digest-preview": {
    userId: string;
  };
};

type QueueHealthCountType = "waiting" | "active" | "completed" | "failed" | "delayed";

type QueueClient = {
  waitUntilReady: () => Promise<unknown>;
  add: (name: string, data: unknown) => Promise<unknown>;
  getJobCounts: (...types: QueueHealthCountType[]) => Promise<Record<string, number>>;
};

let queueInstance: QueueClient | null = null;

function normalizeRedisUrl() {
  return process.env.REDIS_URL?.trim() ?? "";
}

export function isQueueConfigured() {
  return Boolean(normalizeRedisUrl());
}

function getConnectionOptions() {
  const url = normalizeRedisUrl();
  if (!url) {
    throw new Error("REDIS_URL is not configured.");
  }
  return {
    url,
    maxRetriesPerRequest: null
  };
}

async function loadBullmq() {
  return import("bullmq");
}

export async function getBackgroundQueue() {
  if (!queueInstance) {
    const { Queue } = await loadBullmq();
    queueInstance = new Queue(TASKFLOW_QUEUE_NAME, {
      connection: getConnectionOptions(),
      defaultJobOptions: {
        removeOnComplete: 50,
        removeOnFail: 100
      }
    }) as QueueClient;
  }

  return queueInstance;
}

export async function enqueueBackgroundJob<TName extends QueueJobName>(
  name: TName,
  data: QueuePayloadMap[TName]
) {
  if (!isQueueConfigured()) {
    return null;
  }

  const queue = await getBackgroundQueue();
  return queue.add(name, data);
}

export async function createBackgroundWorker(
  processor: (name: QueueJobName, data: QueuePayloadMap[QueueJobName]) => Promise<void>
) {
  const { Worker } = await loadBullmq();
  return new Worker(
    TASKFLOW_QUEUE_NAME,
    async (job) => {
      await processor(job.name as QueueJobName, job.data as QueuePayloadMap[QueueJobName]);
    },
    {
      connection: getConnectionOptions(),
      concurrency: 4
    }
  );
}

export async function getQueueHealth() {
  if (!isQueueConfigured()) {
    return {
      configured: false,
      status: "disabled"
    };
  }

  try {
    const queue = await getBackgroundQueue();
    await queue.waitUntilReady();
    const counts = await queue.getJobCounts("waiting", "active", "completed", "failed", "delayed");
    return {
      configured: true,
      status: "ok",
      counts
    };
  } catch {
    return {
      configured: true,
      status: "unreachable"
    };
  }
}
