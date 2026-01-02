import { refundQueue } from "./queues/refund.queue.js"



export const enqueueRefundJob = async order => {
    await refundQueue.add(
        "refund",
        { orderId: order._id.toString() },
        {
            attempts: 5,
            backoff: {
                type: "exponential",
                delay: 5000,
            },
        }
    );
};