import "dotenv/config";
import { createBackgroundWorker, isQueueConfigured, type QueueJobName } from "../src/lib/queue";
import {
  processAutomationTrigger,
  processDigestPreview,
  processReportExportJob,
  processScheduledReportRun
} from "../src/lib/repository";

async function main() {
  if (!isQueueConfigured()) {
    console.error("REDIS_URL is required to run the background worker.");
    process.exit(1);
  }

  const worker = await createBackgroundWorker(async (name, data) => {
    switch (name as QueueJobName) {
      case "automation-trigger": {
        const job = data as {
          orgId: string;
          triggerType: string;
          payload: Record<string, unknown>;
        };
        await processAutomationTrigger({
          orgId: job.orgId,
          triggerType: job.triggerType,
          payload: job.payload
        });
        return;
      }
      case "report-export": {
        const job = data as {
          exportId: string;
        };
        await processReportExportJob(job.exportId);
        return;
      }
      case "scheduled-report-run": {
        const job = data as {
          reportId: string;
        };
        await processScheduledReportRun(job.reportId);
        return;
      }
      case "digest-preview": {
        const job = data as {
          userId: string;
        };
        await processDigestPreview(job.userId);
        return;
      }
      default:
        throw new Error(`Unknown job: ${name}`);
    }
  });

  worker.on("completed", (job) => {
    console.log(`[worker] completed ${job.name}:${job.id}`);
  });

  worker.on("failed", (job, error) => {
    console.error(`[worker] failed ${job?.name}:${job?.id}`, error);
  });

  await worker.waitUntilReady();
  console.log("[worker] ready");
}

void main();
