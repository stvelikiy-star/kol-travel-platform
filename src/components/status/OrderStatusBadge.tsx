import type { OrderStatus } from "@/types";
import type { BadgeVariant } from "@/components/ui/Badge";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { displayOrderStatus } from "@/lib/i18n/status-labels";

export type ExtendedOrderStatus = OrderStatus | "age_check" | "age_check_failed";

type StatusConfig = {
  label: string;
  variant: BadgeVariant;
  description: string;
};

const orderStatusConfig: Record<ExtendedOrderStatus, StatusConfig> = {
  new: {
    label: "Новый",
    variant: "info",
    description: "Заказ создан и ожидает реакции партнёра."
  },
  accepted: {
    label: "Принят",
    variant: "success",
    description: "Партнёр принял заказ в работу."
  },
  preparing: {
    label: "Готовится",
    variant: "warning",
    description: "Еда готовится партнёром."
  },
  assembling: {
    label: "Собирается",
    variant: "warning",
    description: "Товары собираются магазином."
  },
  ready: {
    label: "Готов",
    variant: "success",
    description: "Заказ готов к выдаче или доставке."
  },
  delivering: {
    label: "В доставке",
    variant: "info",
    description: "Заказ передан в доставку."
  },
  completed: {
    label: "Завершён",
    variant: "success",
    description: "Заказ успешно завершён."
  },
  rejected: {
    label: "Отклонён",
    variant: "danger",
    description: "Партнёр отклонил заказ."
  },
  cancelled: {
    label: "Отменён",
    variant: "muted",
    description: "Заказ отменён отдельной операцией с проверкой прав."
  },
  age_check: {
    label: "Проверка 18+",
    variant: "warning",
    description: "Статус возрастной проверки; модуль отключён до выполнения юридических требований."
  },
  age_check_failed: {
    label: "18+ не пройден",
    variant: "danger",
    description: "Статус возрастной проверки; заказ нельзя завершить без подтверждения возраста."
  }
};

type OrderStatusBadgeProps = {
  status: string;
  className?: string;
};

export function OrderStatusBadge({ status, className }: OrderStatusBadgeProps) {
  const aliases:Record<string,ExtendedOrderStatus> = {
    new_order:"new", accepted_by_partner:"accepted", ready_for_pickup:"ready",
    courier_to_client:"delivering", picked_up:"delivering", delivered:"completed"
  };
  const normalized=Object.hasOwn(aliases,status)?aliases[status]:status;
  const config=Object.hasOwn(orderStatusConfig,normalized)
    ?orderStatusConfig[normalized as ExtendedOrderStatus]
    :{label:Object.hasOwn(Object.prototype,status)?"Неизвестный статус":displayOrderStatus(status),variant:"muted" as const};

  return (
    <StatusBadge
      className={className}
      label={config.label}
      variant={config.variant}
    />
  );
}

export { orderStatusConfig };
