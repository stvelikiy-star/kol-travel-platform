const statuses = ["open","in_progress","resolved","closed"] as const;
export type SupportQueueStatus = typeof statuses[number];
export type SupportQueueFilter = {status?: SupportQueueStatus; ticketId?: string};
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function parseSupportQueueFilter(status:unknown,ticketId:unknown):SupportQueueFilter|null {
 if(status!==undefined&&status!==""&&!statuses.includes(status as SupportQueueStatus))return null;
 if(ticketId!==undefined&&ticketId!==""&&(typeof ticketId!=="string"||!uuid.test(ticketId)))return null;
 return {
  ...(status?{status:status as SupportQueueStatus}:{}),
  ...(ticketId?{ticketId:(ticketId as string).toLowerCase()}:{}),
 };
}
